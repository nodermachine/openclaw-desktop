import { ChildProcess, spawn } from 'child_process'
import { EventEmitter } from 'events'
import path from 'path'
import fs from 'fs'
import http from 'http'

export type GatewayStatus = 'stopped' | 'starting' | 'running' | 'error'

export interface GatewayInfo {
  status: GatewayStatus
  port: number
  pid: number | null
  error: string | null
  uptime: number | null
}

export class GatewayManager extends EventEmitter {
  private process: ChildProcess | null = null
  private _status: GatewayStatus = 'stopped'
  private _port: number = 18789
  private _error: string | null = null
  private _startTime: number | null = null
  private healthCheckTimer: ReturnType<typeof setInterval> | null = null

  get status(): GatewayStatus {
    return this._status
  }

  get port(): number {
    return this._port
  }

  getInfo(): GatewayInfo {
    return {
      status: this._status,
      port: this._port,
      pid: this.process?.pid ?? null,
      error: this._error,
      uptime: this._startTime ? Date.now() - this._startTime : null
    }
  }

  /**
   * Resolve the openclaw CLI binary path.
   * Checks: 1) bundled in app resources, 2) global npm install, 3) PATH
   */
  resolveOpenClawBin(): string {
    // 1. Check if openclaw is installed globally via npm
    const globalPaths = [
      // macOS / Linux global npm bin
      '/usr/local/bin/openclaw',
      // Homebrew on Apple Silicon
      '/opt/homebrew/bin/openclaw',
      // Common nvm paths
      path.join(
        process.env.HOME || process.env.USERPROFILE || '',
        '.nvm/versions/node',
        process.version,
        'bin/openclaw'
      )
    ]

    // Windows paths
    if (process.platform === 'win32') {
      const appData = process.env.APPDATA || ''
      globalPaths.push(
        path.join(appData, 'npm', 'openclaw.cmd'),
        path.join(appData, 'npm', 'openclaw')
      )
    }

    for (const p of globalPaths) {
      if (fs.existsSync(p)) {
        return p
      }
    }

    // 2. Fallback: assume openclaw is in PATH
    return 'openclaw'
  }

  async start(): Promise<void> {
    if (this._status === 'running' || this._status === 'starting') {
      return
    }

    this._status = 'starting'
    this._error = null
    this.emit('status-change', this._status)

    try {
      const bin = this.resolveOpenClawBin()
      console.log(`[GatewayManager] Starting openclaw gateway with binary: ${bin}`)

      this.process = spawn(bin, ['gateway'], {
        env: { ...process.env },
        stdio: ['ignore', 'pipe', 'pipe'],
        detached: false
      })

      this.process.stdout?.on('data', (data: Buffer) => {
        const output = data.toString()
        console.log(`[openclaw stdout] ${output}`)
        this.emit('log', { type: 'stdout', data: output })
      })

      this.process.stderr?.on('data', (data: Buffer) => {
        const output = data.toString()
        console.error(`[openclaw stderr] ${output}`)
        this.emit('log', { type: 'stderr', data: output })
      })

      this.process.on('error', (err) => {
        console.error('[GatewayManager] Process error:', err)
        this._status = 'error'
        this._error = err.message
        this.emit('status-change', this._status)
        this.emit('error', err)
      })

      this.process.on('exit', (code, signal) => {
        console.log(`[GatewayManager] Process exited: code=${code}, signal=${signal}`)
        this.process = null
        this._startTime = null
        this.stopHealthCheck()

        if (this._status !== 'stopped') {
          this._status = code === 0 ? 'stopped' : 'error'
          this._error = code !== 0 ? `Process exited with code ${code}` : null
          this.emit('status-change', this._status)
        }
      })

      // Wait for gateway to be ready by polling health endpoint
      await this.waitForReady()
      this._status = 'running'
      this._startTime = Date.now()
      this.emit('status-change', this._status)
      this.startHealthCheck()
    } catch (err) {
      this._status = 'error'
      this._error = err instanceof Error ? err.message : String(err)
      this.emit('status-change', this._status)
      throw err
    }
  }

  async stop(): Promise<void> {
    if (!this.process) {
      this._status = 'stopped'
      return
    }

    this._status = 'stopped'
    this.stopHealthCheck()
    this.emit('status-change', this._status)

    return new Promise((resolve) => {
      if (!this.process) {
        resolve()
        return
      }

      const timeout = setTimeout(() => {
        if (this.process) {
          this.process.kill('SIGKILL')
        }
        resolve()
      }, 5000)

      this.process.once('exit', () => {
        clearTimeout(timeout)
        this.process = null
        this._startTime = null
        resolve()
      })

      this.process.kill('SIGTERM')
    })
  }

  async restart(): Promise<void> {
    await this.stop()
    await this.start()
  }

  private waitForReady(timeoutMs: number = 30000): Promise<void> {
    return new Promise((resolve, reject) => {
      const start = Date.now()

      const check = (): void => {
        if (Date.now() - start > timeoutMs) {
          reject(new Error('Gateway startup timeout'))
          return
        }

        this.checkHealth()
          .then((ok) => {
            if (ok) {
              resolve()
            } else {
              setTimeout(check, 1000)
            }
          })
          .catch(() => {
            setTimeout(check, 1000)
          })
      }

      // Give the process a moment to start
      setTimeout(check, 2000)
    })
  }

  private checkHealth(): Promise<boolean> {
    return new Promise((resolve) => {
      const req = http.get(`http://127.0.0.1:${this._port}/`, (res) => {
        // Any response means the server is up
        resolve(res.statusCode !== undefined && res.statusCode < 500)
        res.resume()
      })

      req.on('error', () => resolve(false))
      req.setTimeout(3000, () => {
        req.destroy()
        resolve(false)
      })
    })
  }

  private startHealthCheck(): void {
    this.healthCheckTimer = setInterval(async () => {
      if (this._status !== 'running') return

      const ok = await this.checkHealth()
      if (!ok && this._status === 'running') {
        this._status = 'error'
        this._error = 'Gateway health check failed'
        this.emit('status-change', this._status)
      }
    }, 30000)
  }

  private stopHealthCheck(): void {
    if (this.healthCheckTimer) {
      clearInterval(this.healthCheckTimer)
      this.healthCheckTimer = null
    }
  }

  destroy(): void {
    this.stopHealthCheck()
    if (this.process) {
      this.process.kill('SIGKILL')
      this.process = null
    }
  }
}

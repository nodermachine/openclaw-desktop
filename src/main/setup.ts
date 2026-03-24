import { execFile } from 'child_process'
import { promisify } from 'util'
import fs from 'fs/promises'
import path from 'path'
import { ConfigManager } from './config'
import { GatewayManager } from './gateway'

const execFileAsync = promisify(execFile)

const SETUP_DONE_KEY = 'setupCompleted'

export interface SetupStatus {
  openclawInstalled: boolean
  configExists: boolean
  modelConfigured: boolean
  gatewayReady: boolean
}

export class SetupManager {
  private configManager: ConfigManager
  private gatewayManager: GatewayManager

  constructor(configManager: ConfigManager, gatewayManager: GatewayManager) {
    this.configManager = configManager
    this.gatewayManager = gatewayManager
  }

  /** Check overall setup status */
  async checkStatus(): Promise<SetupStatus> {
    const [openclawInstalled, configExists, modelConfigured] = await Promise.all([
      this.isOpenClawInstalled(),
      this.configManager.isInitialized(),
      this.isModelConfigured()
    ])

    return {
      openclawInstalled,
      configExists,
      modelConfigured,
      gatewayReady: this.gatewayManager.status === 'running'
    }
  }

  /** Check if the user needs to go through first-run setup */
  async needsSetup(): Promise<boolean> {
    // If user has explicitly completed or skipped setup, don't show again
    const config = await this.configManager.read()
    if (config[SETUP_DONE_KEY]) {
      return false
    }
    return true
  }

  /** Mark setup as completed (called on complete or skip) */
  async markSetupDone(): Promise<void> {
    await this.configManager.merge({ [SETUP_DONE_KEY]: true } as Record<string, unknown>)
  }

  /** Check if openclaw CLI is available */
  async isOpenClawInstalled(): Promise<boolean> {
    try {
      const bin = this.gatewayManager.resolveOpenClawBin()
      await execFileAsync(bin, ['--version'])
      return true
    } catch {
      return false
    }
  }

  /** Check if a model is configured */
  private async isModelConfigured(): Promise<boolean> {
    const { model } = await this.configManager.getModelConfig()
    return model !== null
  }

  /** Install openclaw globally via npm */
  async installOpenClaw(): Promise<void> {
    const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm'
    await execFileAsync(npm, ['install', '-g', 'openclaw@latest'], {
      timeout: 300000 // 5 min timeout
    })
  }

  /** Initialize default config if none exists */
  async initializeConfig(): Promise<void> {
    const exists = await this.configManager.isInitialized()
    if (exists) return

    // Create the openclaw home directory
    const home = this.configManager.getOpenClawHome()
    await fs.mkdir(home, { recursive: true })
    await fs.mkdir(path.join(home, 'workspace'), { recursive: true })

    // Write a minimal config
    await this.configManager.write({
      agents: {
        defaults: {
          workspace: path.join(home, 'workspace')
        }
      },
      gateway: {
        auth: {
          token: generateToken()
        }
      },
      session: {
        dmScope: 'per-channel-peer'
      }
    })
  }

  /** Full first-run setup: install openclaw + create config + start gateway */
  async runFullSetup(
    provider: string,
    model: string,
    apiKey: string
  ): Promise<void> {
    // 1. Check if openclaw is installed, install if not
    const installed = await this.isOpenClawInstalled()
    if (!installed) {
      await this.installOpenClaw()
    }

    // 2. Initialize config
    await this.initializeConfig()

    // 3. Set model
    await this.configManager.setModel(model, [], apiKey, provider)

    // 4. Load API key into env for the current process
    const { MODEL_PROVIDERS } = await import('./config')
    const providerInfo = MODEL_PROVIDERS.find((p) => p.id === provider)
    if (providerInfo && apiKey) {
      process.env[providerInfo.envKey] = apiKey
    }

    // 5. Start gateway
    await this.gatewayManager.start()

    // 6. Mark setup as done
    await this.markSetupDone()
  }
}

/** Generate a random token for gateway auth */
function generateToken(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  const length = 32
  const randomBytes = new Uint8Array(length)
  // Use Node crypto for randomness
  const crypto = require('crypto') as typeof import('crypto')
  crypto.getRandomValues(randomBytes)
  return Array.from(randomBytes)
    .map((b) => chars[b % chars.length])
    .join('')
}

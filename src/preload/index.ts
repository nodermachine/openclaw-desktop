import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

/** Type-safe API exposed to the renderer process */
const api = {
  // ── Gateway ──────────────────────────────────────────
  gateway: {
    start: (): Promise<{ success: boolean; error?: string }> =>
      ipcRenderer.invoke('gateway:start'),
    stop: (): Promise<{ success: boolean; error?: string }> =>
      ipcRenderer.invoke('gateway:stop'),
    restart: (): Promise<{ success: boolean; error?: string }> =>
      ipcRenderer.invoke('gateway:restart'),
    status: (): Promise<{
      status: string
      port: number
      pid: number | null
      error: string | null
      uptime: number | null
    }> => ipcRenderer.invoke('gateway:status'),
    token: (): Promise<string | null> => ipcRenderer.invoke('gateway:token'),
    onStatusChange: (callback: (status: string) => void): (() => void) => {
      const handler = (_event: unknown, status: string): void => callback(status)
      ipcRenderer.on('gateway:status-changed', handler)
      return () => ipcRenderer.removeListener('gateway:status-changed', handler)
    },
    onLog: (
      callback: (log: { type: 'stdout' | 'stderr'; data: string }) => void
    ): (() => void) => {
      const handler = (
        _event: unknown,
        log: { type: 'stdout' | 'stderr'; data: string }
      ): void => callback(log)
      ipcRenderer.on('gateway:log', handler)
      return () => ipcRenderer.removeListener('gateway:log', handler)
    }
  },

  // ── Config ───────────────────────────────────────────
  config: {
    read: (): Promise<Record<string, unknown>> => ipcRenderer.invoke('config:read'),
    readRaw: (): Promise<string> => ipcRenderer.invoke('config:readRaw'),
    writeRaw: (text: string): Promise<{ success: boolean; error?: string }> =>
      ipcRenderer.invoke('config:writeRaw', text),
    getConfigPath: (): Promise<string> => ipcRenderer.invoke('config:getConfigPath'),
    write: (config: Record<string, unknown>): Promise<{ success: boolean; error?: string }> =>
      ipcRenderer.invoke('config:write', config),
    getModel: (): Promise<{
      provider: string | null
      model: string | null
      fallbacks: string[]
    }> => ipcRenderer.invoke('config:getModel'),
    setModel: (params: {
      primary: string
      fallbacks?: string[]
      apiKey?: string
      provider?: string
    }): Promise<{ success: boolean; error?: string }> =>
      ipcRenderer.invoke('config:setModel', params),
    getProviders: (): Promise<
      Array<{
        id: string
        name: string
        models: Array<{ id: string; name: string }>
        envKey: string
      }>
    > => ipcRenderer.invoke('config:getProviders'),
    loadApiKey: (provider: string): Promise<string | null> =>
      ipcRenderer.invoke('config:loadApiKey', provider)
  },

  // ── Channels ─────────────────────────────────────────
  channels: {
    getAll: (): Promise<Record<string, unknown>> => ipcRenderer.invoke('config:getChannels'),
    set: (params: {
      channel: string
      config: Record<string, unknown>
    }): Promise<{ success: boolean; error?: string }> =>
      ipcRenderer.invoke('config:setChannel', params),
    remove: (channel: string): Promise<{ success: boolean; error?: string }> =>
      ipcRenderer.invoke('config:removeChannel', channel)
  },

  // ── Setup ────────────────────────────────────────────
  setup: {
    status: (): Promise<{
      openclawInstalled: boolean
      configExists: boolean
      modelConfigured: boolean
      gatewayReady: boolean
    }> => ipcRenderer.invoke('setup:status'),
    needsSetup: (): Promise<boolean> => ipcRenderer.invoke('setup:needsSetup'),
    install: (): Promise<{ success: boolean; error?: string }> =>
      ipcRenderer.invoke('setup:install'),
    run: (params: {
      provider: string
      model: string
      apiKey: string
    }): Promise<{ success: boolean; error?: string }> =>
      ipcRenderer.invoke('setup:run', params),
    markDone: (): Promise<{ success: boolean; error?: string }> =>
      ipcRenderer.invoke('setup:markDone')
  }
}

// Use `contextBridge` APIs to expose Electron APIs to
// renderer only if context isolation is enabled.
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore (define in dts)
  window.electron = electronAPI
  // @ts-ignore (define in dts)
  window.api = api
}

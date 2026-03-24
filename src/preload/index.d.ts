import { ElectronAPI } from '@electron-toolkit/preload'

interface GatewayAPI {
  start(): Promise<{ success: boolean; error?: string }>
  stop(): Promise<{ success: boolean; error?: string }>
  restart(): Promise<{ success: boolean; error?: string }>
  status(): Promise<{
    status: string
    port: number
    pid: number | null
    error: string | null
    uptime: number | null
  }>
  token(): Promise<string | null>
  onStatusChange(callback: (status: string) => void): () => void
  onLog(callback: (log: { type: 'stdout' | 'stderr'; data: string }) => void): () => void
}

interface ConfigAPI {
  read(): Promise<Record<string, unknown>>
  readRaw(): Promise<string>
  writeRaw(text: string): Promise<{ success: boolean; error?: string }>
  getConfigPath(): Promise<string>
  write(config: Record<string, unknown>): Promise<{ success: boolean; error?: string }>
  getModel(): Promise<{
    provider: string | null
    model: string | null
    fallbacks: string[]
  }>
  setModel(params: {
    primary: string
    fallbacks?: string[]
    apiKey?: string
    provider?: string
  }): Promise<{ success: boolean; error?: string }>
  getProviders(): Promise<
    Array<{
      id: string
      name: string
      models: Array<{ id: string; name: string }>
      envKey: string
    }>
  >
  loadApiKey(provider: string): Promise<string | null>
}

interface ChannelsAPI {
  getAll(): Promise<Record<string, unknown>>
  set(params: {
    channel: string
    config: Record<string, unknown>
  }): Promise<{ success: boolean; error?: string }>
  remove(channel: string): Promise<{ success: boolean; error?: string }>
}

interface SetupAPI {
  status(): Promise<{
    openclawInstalled: boolean
    configExists: boolean
    modelConfigured: boolean
    gatewayReady: boolean
  }>
  needsSetup(): Promise<boolean>
  install(): Promise<{ success: boolean; error?: string }>
  run(params: {
    provider: string
    model: string
    apiKey: string
  }): Promise<{ success: boolean; error?: string }>
  markDone(): Promise<{ success: boolean; error?: string }>
}

interface OpenClawAPI {
  gateway: GatewayAPI
  config: ConfigAPI
  channels: ChannelsAPI
  setup: SetupAPI
}

declare global {
  interface Window {
    electron: ElectronAPI
    api: OpenClawAPI
  }
}

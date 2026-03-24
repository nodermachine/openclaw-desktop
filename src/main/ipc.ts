import { ipcMain } from 'electron'
import { GatewayManager } from './gateway'
import { ConfigManager, MODEL_PROVIDERS } from './config'
import { SetupManager } from './setup'

/**
 * Register all IPC handlers for communication between
 * the main process and the renderer process.
 */
export function registerIpcHandlers(
  gatewayManager: GatewayManager,
  configManager: ConfigManager,
  setupManager: SetupManager
): void {
  // ── Gateway ──────────────────────────────────────────

  ipcMain.handle('gateway:start', async () => {
    try {
      await gatewayManager.start()
      return { success: true }
    } catch (err) {
      return { success: false, error: (err as Error).message }
    }
  })

  ipcMain.handle('gateway:stop', async () => {
    try {
      await gatewayManager.stop()
      return { success: true }
    } catch (err) {
      return { success: false, error: (err as Error).message }
    }
  })

  ipcMain.handle('gateway:restart', async () => {
    try {
      await gatewayManager.restart()
      return { success: true }
    } catch (err) {
      return { success: false, error: (err as Error).message }
    }
  })

  ipcMain.handle('gateway:status', () => {
    return gatewayManager.getInfo()
  })

  ipcMain.handle('gateway:token', async () => {
    return await configManager.getGatewayToken()
  })

  // ── Config ───────────────────────────────────────────

  ipcMain.handle('config:read', async () => {
    return await configManager.read()
  })

  ipcMain.handle('config:readRaw', async () => {
    return await configManager.readRaw()
  })

  ipcMain.handle('config:writeRaw', async (_event, text: string) => {
    try {
      await configManager.writeRaw(text)
      return { success: true }
    } catch (err) {
      return { success: false, error: (err as Error).message }
    }
  })

  ipcMain.handle('config:getConfigPath', () => {
    return configManager.getConfigPath()
  })

  ipcMain.handle('config:write', async (_event, config) => {
    try {
      await configManager.write(config)
      return { success: true }
    } catch (err) {
      return { success: false, error: (err as Error).message }
    }
  })

  ipcMain.handle('config:getModel', async () => {
    return await configManager.getModelConfig()
  })

  ipcMain.handle(
    'config:setModel',
    async (_event, { primary, fallbacks, apiKey, provider }) => {
      try {
        await configManager.setModel(primary, fallbacks, apiKey, provider)
        return { success: true }
      } catch (err) {
        return { success: false, error: (err as Error).message }
      }
    }
  )

  ipcMain.handle('config:getProviders', () => {
    return MODEL_PROVIDERS
  })

  ipcMain.handle('config:loadApiKey', async (_event, provider: string) => {
    return await configManager.loadApiKey(provider)
  })

  // ── Channels ─────────────────────────────────────────

  ipcMain.handle('config:getChannels', async () => {
    return await configManager.getChannels()
  })

  ipcMain.handle('config:setChannel', async (_event, { channel, config }) => {
    try {
      await configManager.setChannel(channel, config)
      return { success: true }
    } catch (err) {
      return { success: false, error: (err as Error).message }
    }
  })

  ipcMain.handle('config:removeChannel', async (_event, channel: string) => {
    try {
      await configManager.removeChannel(channel)
      return { success: true }
    } catch (err) {
      return { success: false, error: (err as Error).message }
    }
  })

  // ── Setup ────────────────────────────────────────────

  ipcMain.handle('setup:status', async () => {
    return await setupManager.checkStatus()
  })

  ipcMain.handle('setup:needsSetup', async () => {
    return await setupManager.needsSetup()
  })

  ipcMain.handle('setup:install', async () => {
    try {
      await setupManager.installOpenClaw()
      return { success: true }
    } catch (err) {
      return { success: false, error: (err as Error).message }
    }
  })

  ipcMain.handle('setup:run', async (_event, { provider, model, apiKey }) => {
    try {
      await setupManager.runFullSetup(provider, model, apiKey)
      return { success: true }
    } catch (err) {
      return { success: false, error: (err as Error).message }
    }
  })

  ipcMain.handle('setup:markDone', async () => {
    try {
      await setupManager.markSetupDone()
      return { success: true }
    } catch (err) {
      return { success: false, error: (err as Error).message }
    }
  })
}

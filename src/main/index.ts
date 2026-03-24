import { app, shell, BrowserWindow } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'
import { GatewayManager } from './gateway'
import { ConfigManager } from './config'
import { SetupManager } from './setup'
import { registerIpcHandlers } from './ipc'

// ── Singletons ────────────────────────────────────────
const gatewayManager = new GatewayManager()
const configManager = new ConfigManager()
const setupManager = new SetupManager(configManager, gatewayManager)

let mainWindow: BrowserWindow | null = null

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    show: false,
    autoHideMenuBar: true,
    titleBarStyle: 'hiddenInset',
    trafficLightPosition: { x: 16, y: 16 },
    ...(process.platform === 'linux' ? { icon } : {}),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false,
      webviewTag: true // Enable <webview> for embedding OpenClaw Control UI
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow?.show()
  })

  mainWindow.on('closed', () => {
    mainWindow = null
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  // HMR for renderer based on electron-vite cli.
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

// Forward gateway status changes to the renderer
gatewayManager.on('status-change', (status) => {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('gateway:status-changed', status)
  }
})

gatewayManager.on('log', (log) => {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('gateway:log', log)
  }
})

// ── App lifecycle ─────────────────────────────────────
app.whenReady().then(async () => {
  electronApp.setAppUserModelId('com.openclaw.bot')

  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  // Register IPC handlers
  registerIpcHandlers(gatewayManager, configManager, setupManager)

  // Create the main window
  createWindow()

  // Auto-start gateway if already configured
  const needsSetup = await setupManager.needsSetup()
  if (!needsSetup) {
    // Load saved API keys into env
    const { provider } = await configManager.getModelConfig()
    if (provider) {
      const apiKey = await configManager.loadApiKey(provider)
      if (apiKey) {
        const { MODEL_PROVIDERS } = await import('./config')
        const providerInfo = MODEL_PROVIDERS.find((p) => p.id === provider)
        if (providerInfo) {
          process.env[providerInfo.envKey] = apiKey
        }
      }
    }

    try {
      await gatewayManager.start()
    } catch (err) {
      console.error('Failed to auto-start gateway:', err)
    }
  }

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('before-quit', () => {
  gatewayManager.destroy()
})

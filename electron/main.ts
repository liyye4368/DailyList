import { app, BrowserWindow, Tray, Menu, ipcMain, nativeImage, Notification, dialog, screen } from 'electron'
import path from 'path'
import fs from 'fs'
import { checkReminders } from './reminder'
import { today, getTodosPath, getSettingsPath, loadTodos, saveTodos } from './shared'
import type { TodoItem, Settings, PetConfig } from '../src/types'

// Windows notification identity — must be set before app.ready
app.setAppUserModelId('com.dailylist.app')

// Single instance
const gotTheLock = app.requestSingleInstanceLock()
if (!gotTheLock) {
  app.quit()
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore()
      mainWindow.show()
      mainWindow.focus()
    }
  })
}

// State
let mainWindow: BrowserWindow | null = null
let petWindow: BrowserWindow | null = null
let tray: Tray | null = null
let isQuitting = false
let reminderPaused = false
let enableNotification = true
let reminderInterval: ReturnType<typeof setInterval> | null = null
let pauseTimeout: ReturnType<typeof setTimeout> | null = null

// Settings
const DEFAULT_SETTINGS: Settings = {
  nearDays: 7,
  enableNotification: true,
  pauseReminders: false,
  pauseUntil: null,
  darkMode: false,
  petConfig: { preset: 'blob', color: '#7dd3fc', blush: true, accessory: 'none' },
  petEnabled: true,
  petSize: 'M',
}

function loadSettings(): Settings {
  try {
    const p = getSettingsPath()
    if (fs.existsSync(p)) {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(fs.readFileSync(p, 'utf-8')) }
    }
  } catch { /* ignore */ }
  return { ...DEFAULT_SETTINGS }
}

function saveSettingsFile(settings: Settings): void {
  const p = getSettingsPath()
  fs.mkdirSync(path.dirname(p), { recursive: true })
  fs.writeFileSync(p, JSON.stringify(settings, null, 2), 'utf-8')
}

// Tray icon
function getTrayIcon(): Electron.NativeImage {
  const icoPath = app.isPackaged
    ? path.join(process.resourcesPath, 'resources', 'tray.ico')
    : path.join(app.getAppPath(), 'resources', 'tray.ico')
  if (fs.existsSync(icoPath)) {
    const img = nativeImage.createFromPath(icoPath)
    if (!img.isEmpty()) return img
  }
  const S = 16
  const buf = Buffer.alloc(S * S * 4)
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const dx = x - S / 2 + 0.5, dy = y - S / 2 + 0.5
      const o = (y * S + x) * 4
      if (Math.sqrt(dx * dx + dy * dy) <= 6) {
        buf[o] = 0xe0; buf[o + 1] = 0xa8; buf[o + 2] = 0x7d; buf[o + 3] = 0xff
      }
    }
  return nativeImage.createFromBuffer(buf, { width: S, height: S })
}

// Main window
function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 620, height: 850, minWidth: 420, minHeight: 600,
    title: 'DailyList',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true, nodeIntegration: false,
    },
  })
  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL)
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))
  }
  mainWindow.on('close', (e) => {
    if (!isQuitting) { e.preventDefault(); mainWindow?.hide() }
  })
}

// Pet window
function createPetWindow(): void {
  const settings = loadSettings()
  const isSmall = settings.petSize === 'S'
  const w = isSmall ? 220 : 290
  const h = isSmall ? 310 : 400
  petWindow = new BrowserWindow({
    width: w, height: h, minWidth: 200, minHeight: 260,
    frame: false, transparent: true, alwaysOnTop: true,
    skipTaskbar: true, resizable: true,
    title: 'DailyList Pet',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true, nodeIntegration: false,
    },
  })
  if (process.env.VITE_DEV_SERVER_URL) {
    petWindow.loadURL(process.env.VITE_DEV_SERVER_URL + '?pet=1')
  } else {
    petWindow.loadFile(path.join(__dirname, '../dist/index.html'), { hash: 'pet' })
  }
  // position bottom-right
  const primary = screen.getPrimaryDisplay().workAreaSize
  petWindow.setPosition(primary.width - w - 40, primary.height - h - 60)
  petWindow.setVisibleOnAllWorkspaces(true)
  petWindow.setAlwaysOnTop(true, 'floating')
}

function togglePetWindow(): void {
  if (petWindow?.isDestroyed()) { petWindow = null }
  if (petWindow) {
    petWindow.close(); petWindow = null
  } else {
    createPetWindow()
  }
}

// Tray menu
function buildTrayMenu(): Menu {
  return Menu.buildFromTemplate([
    { label: '显示主窗口', click: () => { mainWindow?.show(); mainWindow?.focus() } },
    { label: petWindow ? '隐藏宠物' : '显示宠物', click: () => togglePetWindow() },
    { label: reminderPaused ? '恢复提醒' : '暂停提醒', click: () => {
      reminderPaused = !reminderPaused
      tray?.setContextMenu(buildTrayMenu())
      mainWindow?.webContents.send('settings:updated', { pauseReminders: reminderPaused })
      petWindow?.webContents?.send('settings:updated', { pauseReminders: reminderPaused })
    }},
    { type: 'separator' },
    { label: '退出', click: () => { isQuitting = true; app.quit() } },
  ])
}

function createTray(): void {
  tray = new Tray(getTrayIcon())
  tray.setToolTip('DailyList')
  tray.setContextMenu(buildTrayMenu())
  tray.on('double-click', () => { mainWindow?.show(); mainWindow?.focus() })
}

// IPC
function registerIpc(): void {
  // todos
  ipcMain.handle('todos:load', () => loadTodos())
  ipcMain.handle('todos:save', (_e, todos: TodoItem[]) => {
    saveTodos(todos)
    mainWindow?.webContents.send('todos:updated', todos)
    petWindow?.webContents?.send('todos:updated', todos)
  })

  // settings
  ipcMain.handle('settings:load', () => {
    const s = loadSettings()
    reminderPaused = s.pauseReminders
    enableNotification = s.enableNotification
    return s
  })
  ipcMain.handle('settings:save', (_e, s: Settings) => {
    reminderPaused = s.pauseReminders
    enableNotification = s.enableNotification
    saveSettingsFile(s)
    tray?.setContextMenu(buildTrayMenu())
    petWindow?.webContents?.send('settings:updated', s)
  })

  // explicit pet config sync
  ipcMain.handle('pet:sync-config', (_e, config: PetConfig) => {
    const s = loadSettings()
    s.petConfig = config
    saveSettingsFile(s)
    petWindow?.webContents?.send('settings:updated', s)
  })

  // pause reminders
  ipcMain.handle('app:pause-reminders-for', (_e, minutes: number) => {
    reminderPaused = true
    if (pauseTimeout) clearTimeout(pauseTimeout)
    pauseTimeout = setTimeout(() => {
      reminderPaused = false
      pauseTimeout = null
      const s = loadSettings()
      s.pauseReminders = false
      s.pauseUntil = null
      saveSettingsFile(s)
      tray?.setContextMenu(buildTrayMenu())
      mainWindow?.webContents.send('settings:updated', { pauseReminders: false, pauseUntil: null })
      petWindow?.webContents?.send('settings:updated', { pauseReminders: false, pauseUntil: null })
    }, minutes * 60_000)
    const until = Date.now() + minutes * 60_000
    const s = loadSettings()
    s.pauseReminders = true
    s.pauseUntil = until
    saveSettingsFile(s)
    tray?.setContextMenu(buildTrayMenu())
    mainWindow?.webContents.send('settings:updated', { pauseReminders: true, pauseUntil: until })
    petWindow?.webContents?.send('settings:updated', { pauseReminders: true, pauseUntil: until })
  })

  // test notification
  ipcMain.handle('app:test-notification', () => {
    if (!Notification.isSupported()) return { ok: false, reason: 'not-supported' }
    const n = new Notification({ title: 'DailyList', body: '测试通知 — 一切正常！' })
    n.on('click', () => { mainWindow?.show(); mainWindow?.focus() })
    n.show()
    return { ok: true }
  })

  // auto-launch
  ipcMain.handle('app:get-auto-launch', () => app.getLoginItemSettings().openAtLogin)
  ipcMain.handle('app:set-auto-launch', (_e, enable: boolean) => {
    app.setLoginItemSettings({ openAtLogin: enable })
  })

  // export
  ipcMain.handle('app:export-todos', async () => {
    const result = await dialog.showSaveDialog(mainWindow!, {
      title: '导出任务',
      defaultPath: `daily-list-backup-${new Date().toISOString().split('T')[0]}.json`,
      filters: [{ name: 'JSON', extensions: ['json'] }],
    })
    if (result.canceled || !result.filePath) return { ok: false }
    try {
      const todos = loadTodos()
      fs.writeFileSync(result.filePath, JSON.stringify(todos, null, 2), 'utf-8')
      return { ok: true }
    } catch (e: any) { return { ok: false, error: e.message } }
  })

  // import
  ipcMain.handle('app:import-todos', async () => {
    const result = await dialog.showOpenDialog(mainWindow!, {
      title: '导入任务',
      filters: [{ name: 'JSON', extensions: ['json'] }],
      properties: ['openFile'],
    })
    if (result.canceled || result.filePaths.length === 0) return { ok: false }
    try {
      const raw = fs.readFileSync(result.filePaths[0], 'utf-8')
      const data = JSON.parse(raw)
      if (!Array.isArray(data)) throw new Error('Invalid format: expected JSON array')
      return { ok: true, data }
    } catch (e: any) { return { ok: false, error: e.message } }
  })

  // version
  ipcMain.handle('app:get-version', () => app.getVersion())

  // pet
  ipcMain.handle('pet:show', () => { createPetWindow() })
  ipcMain.handle('pet:hide', () => { petWindow?.close(); petWindow = null })
  ipcMain.handle('pet:toggle', () => togglePetWindow())
  ipcMain.handle('pet:open-main', () => { mainWindow?.show(); mainWindow?.focus() })
  ipcMain.handle('pet:add-todo', () => {
    mainWindow?.show(); mainWindow?.focus()
    mainWindow?.webContents.send('pet:add-todo')
  })
  ipcMain.handle('pet:resize', (_e, size: 'S' | 'M') => {
    if (petWindow?.isDestroyed()) { petWindow = null; return }
    if (!petWindow) return
    const [w, h] = size === 'S' ? [220, 310] : [290, 400]
    petWindow.setSize(w, h)
    petWindow.setMinimumSize(size === 'S' ? 200 : 220, size === 'S' ? 260 : 300)
  })
}

// Lifecycle
app.whenReady().then(() => {
  const settings = loadSettings()
  reminderPaused = settings.pauseReminders
  enableNotification = settings.enableNotification
  if (settings.pauseUntil && settings.pauseUntil > Date.now()) {
    const remaining = settings.pauseUntil - Date.now()
    reminderPaused = true
    pauseTimeout = setTimeout(() => {
      reminderPaused = false
      pauseTimeout = null
      const s = loadSettings()
      s.pauseReminders = false
      s.pauseUntil = null
      saveSettingsFile(s)
      tray?.setContextMenu(buildTrayMenu())
      mainWindow?.webContents.send('settings:updated', { pauseReminders: false, pauseUntil: null })
      petWindow?.webContents?.send('settings:updated', { pauseReminders: false, pauseUntil: null })
    }, remaining)
    console.log(`[DailyList] Resuming reminders in ${Math.round(remaining / 60000)} min`)
  } else if (settings.pauseUntil) {
    const s = loadSettings()
    s.pauseReminders = false
    s.pauseUntil = null
    saveSettingsFile(s)
    reminderPaused = false
  }
  console.log('[DailyList] Started, Notification supported:', Notification.isSupported())
  registerIpc()
  createWindow()
  createTray()
  if (settings.petEnabled) createPetWindow()
  reminderInterval = setInterval(() => {
    checkReminders(mainWindow, reminderPaused || !enableNotification)
  }, 30_000)
})

app.on('window-all-closed', () => {})
app.on('before-quit', () => {
  isQuitting = true
  if (reminderInterval) { clearInterval(reminderInterval); reminderInterval = null }
})
app.on('activate', () => { mainWindow?.show(); mainWindow?.focus() })

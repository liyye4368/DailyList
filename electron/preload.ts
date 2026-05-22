import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('electronAPI', {
  // todos
  loadTodos: () => ipcRenderer.invoke('todos:load'),
  saveTodos: (todos: unknown) => ipcRenderer.invoke('todos:save', todos),
  onTodosUpdated: (cb: (todos: unknown) => void) => {
    const handler = (_e: Electron.IpcRendererEvent, todos: unknown) => cb(todos)
    ipcRenderer.on('todos:updated', handler)
    return () => ipcRenderer.removeListener('todos:updated', handler)
  },

  // settings
  loadSettings: () => ipcRenderer.invoke('settings:load'),
  saveSettings: (settings: unknown) => ipcRenderer.invoke('settings:save', settings),
  onSettingsUpdated: (cb: (s: any) => void) => {
    const handler = (_e: Electron.IpcRendererEvent, s: any) => cb(s)
    ipcRenderer.on('settings:updated', handler)
    return () => ipcRenderer.removeListener('settings:updated', handler)
  },

  // app
  sendTestNotification: () => ipcRenderer.invoke('app:test-notification') as Promise<{ ok: boolean; reason?: string }>,
  pauseRemindersFor: (minutes: number) => ipcRenderer.invoke('app:pause-reminders-for', minutes),
  getAutoLaunch: () => ipcRenderer.invoke('app:get-auto-launch') as Promise<boolean>,
  setAutoLaunch: (enable: boolean) => ipcRenderer.invoke('app:set-auto-launch', enable),
  exportTodos: () => ipcRenderer.invoke('app:export-todos') as Promise<{ ok: boolean; error?: string }>,
  importTodos: () => ipcRenderer.invoke('app:import-todos') as Promise<{ ok: boolean; data?: unknown; error?: string }>,
  getVersion: () => ipcRenderer.invoke('app:get-version') as Promise<string>,

  // pet
  showPet: () => ipcRenderer.invoke('pet:show'),
  hidePet: () => ipcRenderer.invoke('pet:hide'),
  togglePet: () => ipcRenderer.invoke('pet:toggle'),
  openMainWindow: () => ipcRenderer.invoke('pet:open-main'),
  addTodoFromPet: () => ipcRenderer.invoke('pet:add-todo'),
  petResize: (size: 'S' | 'M') => ipcRenderer.invoke('pet:resize', size),
  syncPetConfig: (config: unknown) => ipcRenderer.invoke('pet:sync-config', config),
  onPetAddTodo: (cb: () => void) => {
    const handler = () => cb()
    ipcRenderer.on('pet:add-todo', handler)
    return () => ipcRenderer.removeListener('pet:add-todo', handler)
  },
})

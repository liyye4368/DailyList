/// <reference types="vite/client" />

import type { TodoItem, Settings, PetConfig } from './types'

declare global {
  interface Window {
    electronAPI?: {
      loadTodos: () => Promise<TodoItem[]>
      saveTodos: (todos: TodoItem[]) => Promise<void>
      onTodosUpdated: (callback: (todos: TodoItem[]) => void) => () => void
      loadSettings: () => Promise<Settings>
      saveSettings: (settings: Settings) => Promise<void>
      onSettingsUpdated: (callback: (s: Partial<Settings>) => void) => () => void
      sendTestNotification: () => Promise<{ ok: boolean; reason?: string }>
      pauseRemindersFor: (minutes: number) => Promise<void>
      getAutoLaunch: () => Promise<boolean>
      setAutoLaunch: (enable: boolean) => Promise<void>
      exportTodos: () => Promise<{ ok: boolean; error?: string }>
      importTodos: () => Promise<{ ok: boolean; data?: TodoItem[]; error?: string }>
      getVersion: () => Promise<string>
      showPet: () => Promise<void>
      hidePet: () => Promise<void>
      togglePet: () => Promise<void>
      openMainWindow: () => Promise<void>
      addTodoFromPet: () => Promise<void>
      petResize: (size: 'S' | 'M') => Promise<void>
      syncPetConfig: (config: PetConfig) => Promise<void>
      onPetAddTodo: (callback: () => void) => () => void
    }
  }
}

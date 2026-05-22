import { create } from 'zustand'
import type { Settings, PetConfig } from '../types'
import { DEFAULT_PET_CONFIG } from '../types'

const DEFAULT: Settings = {
  nearDays: 7,
  enableNotification: true,
  pauseReminders: false,
  pauseUntil: null,
  darkMode: false,
  petConfig: { ...DEFAULT_PET_CONFIG },
  petEnabled: true,
  petSize: 'M',
}

interface SettingsStore extends Settings {
  loadSettings: () => Promise<void>
  updateSettings: (patch: Partial<Settings>) => Promise<void>
}

async function saveSettings(s: Settings) {
  if (window.electronAPI) {
    await window.electronAPI.saveSettings(s)
  } else {
    localStorage.setItem('daily-list-settings', JSON.stringify(s))
  }
}

async function loadBackend(): Promise<Settings> {
  if (window.electronAPI) {
    return window.electronAPI.loadSettings()
  }
  const raw = localStorage.getItem('daily-list-settings')
  return raw ? { ...DEFAULT, ...JSON.parse(raw) } : { ...DEFAULT }
}

function applyTheme(dark: boolean) {
  document.documentElement.classList.toggle('dark', dark)
}

export const useSettingsStore = create<SettingsStore>((set, get) => ({
  ...DEFAULT,

  loadSettings: async () => {
    const s = await loadBackend()
    set(s)
    applyTheme(s.darkMode)
  },

  updateSettings: async (patch) => {
    set(patch)
    const merged = { ...get(), ...patch } as Settings
    await saveSettings(merged)
    if ('darkMode' in patch) applyTheme(patch.darkMode!)
  },
}))

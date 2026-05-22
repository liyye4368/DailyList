export interface TodoItem {
  id: string
  title: string
  note?: string
  date: string
  startTime?: string
  endDate?: string
  endTime?: string
  remindAt?: string | null
  reminded: boolean
  reminded24h: boolean
  completed: boolean
  completedAt?: string
  priority: number // 0=normal 1=high 2=urgent
  tags: string[]
  pinned: boolean
  sortOrder: number
  createdAt: string
}

export interface PetConfig {
  preset: 'blob' | 'cat' | 'chick'
  color: string
  blush: boolean
  accessory: 'none' | 'hat' | 'bow'
}

export const DEFAULT_PET_CONFIG: PetConfig = {
  preset: 'blob',
  color: '#7dd3fc',
  blush: true,
  accessory: 'none',
}

export interface Settings {
  nearDays: number
  enableNotification: boolean
  pauseReminders: boolean
  pauseUntil: number | null
  darkMode: boolean
  petConfig: PetConfig
  petEnabled: boolean
  petSize: 'S' | 'M'
}

export interface FilterState {
  keyword: string
  dateFrom: string | null
  dateTo: string | null
  priority: number | null
  status: 'all' | 'active' | 'completed'
  tag: string | null
}

import { app } from 'electron'
import path from 'path'
import fs from 'fs'
import type { TodoItem } from '../src/types'

export function getTodosPath(): string {
  return path.join(app.getPath('userData'), 'todos.json')
}

export function getSettingsPath(): string {
  return path.join(app.getPath('userData'), 'settings.json')
}

export function today(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function parseTime(timeStr: string): { h: number; m: number } | null {
  const [h, m] = timeStr.split(':').map(Number)
  if (isNaN(h) || isNaN(m)) return null
  return { h, m }
}

export function loadTodos(): TodoItem[] {
  try {
    const p = getTodosPath()
    if (fs.existsSync(p)) {
      const raw = JSON.parse(fs.readFileSync(p, 'utf-8'))
      if (!Array.isArray(raw)) return []
      let migrated = false
      const todayStr = today()
      const todos = raw.map((t: any) => {
        if (!t.date || t.date.trim() === '') { t.date = todayStr; migrated = true }
        if (t.sortOrder === undefined) { t.sortOrder = 0; migrated = true }
        if (t.priority === undefined) { t.priority = 0; migrated = true }
        if (t.reminded === undefined) { t.reminded = false; migrated = true }
        if (t.reminded24h === undefined) { t.reminded24h = false; migrated = true }
        if (!t.tags) { t.tags = []; migrated = true }
        if (t.pinned === undefined) { t.pinned = false; migrated = true }
        return t as TodoItem
      })
      if (migrated) {
        fs.writeFileSync(p, JSON.stringify(todos, null, 2), 'utf-8')
        console.log('[DailyList] Migrated old data')
      }
      return todos
    }
  } catch { /* ignore */ }
  return []
}

export function saveTodos(todos: TodoItem[]): void {
  const p = getTodosPath()
  fs.mkdirSync(path.dirname(p), { recursive: true })
  fs.writeFileSync(p, JSON.stringify(todos, null, 2), 'utf-8')
}

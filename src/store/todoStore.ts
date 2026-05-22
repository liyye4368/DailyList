import { create } from 'zustand'
import { nanoid } from 'nanoid'
import { format } from 'date-fns'
import type { TodoItem } from '../types'
import { today } from '../utils/date'

interface TodoStore {
  todos: TodoItem[]
  nextSortOrder: number
  loadTodos: () => Promise<void>
  persist: () => void
  addTodo: (title: string, date: string, remindAt: string | null, note: string | undefined, priority: number, startTime?: string, endDate?: string, endTime?: string, tags?: string[]) => void
  toggleTodo: (id: string) => void
  deleteTodo: (id: string) => void
  updateTodo: (id: string, patch: Partial<Pick<TodoItem, 'title' | 'note' | 'date' | 'startTime' | 'endDate' | 'endTime' | 'remindAt' | 'priority' | 'tags'>>) => void
  moveTodoDate: (id: string, newDate: string) => void
  importTodos: (todos: TodoItem[]) => void
  duplicateTodo: (id: string) => void
  togglePin: (id: string) => void
}


async function saveToBackend(todos: TodoItem[]) {
  if (window.electronAPI) {
    await window.electronAPI.saveTodos(todos)
  } else {
    localStorage.setItem('todos', JSON.stringify(todos))
  }
}

async function loadFromBackend(): Promise<TodoItem[]> {
  if (window.electronAPI) {
    return window.electronAPI.loadTodos()
  }
  const raw = localStorage.getItem('todos')
  if (!raw) return []
  const parsed = JSON.parse(raw)
  if (!Array.isArray(parsed)) return []
  let migrated = false
  const todayStr = today()
  const todos = parsed.map((t: any) => {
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
    localStorage.setItem('todos', JSON.stringify(todos))
  }
  return todos
}

export const useTodoStore = create<TodoStore>((set, get) => ({
  todos: [],
  nextSortOrder: 1,

  loadTodos: async () => {
    const todos = await loadFromBackend()
    const maxOrder = todos.reduce((max, t) => Math.max(max, t.sortOrder), 0)
    set({ todos, nextSortOrder: maxOrder + 1 })
  },

  persist: () => {
    saveToBackend(get().todos)
  },

  addTodo: (title, date, remindAt, note, priority, startTime, endDate, endTime, tags) => {
    const { nextSortOrder } = get()
    const safeDate = date && date.trim() !== '' ? date : today()
    const todo: TodoItem = {
      id: nanoid(),
      title,
      note: note || undefined,
      completed: false,
      remindAt: remindAt || undefined,
      reminded: false,
      reminded24h: false,
      date: safeDate,
      startTime: startTime || undefined,
      endDate: endDate || undefined,
      endTime: endTime || undefined,
      priority,
      tags: tags || [],
      pinned: false,
      sortOrder: nextSortOrder,
      createdAt: new Date().toISOString(),
    }
    set((s) => ({
      todos: [todo, ...s.todos],
      nextSortOrder: nextSortOrder + 1,
    }))
    get().persist()
  },

  toggleTodo: (id) => {
    set((s) => ({
      todos: s.todos.map((t) =>
        t.id === id
          ? {
              ...t,
              completed: !t.completed,
              completedAt: !t.completed ? new Date().toISOString() : undefined,
            }
          : t,
      ),
    }))
    get().persist()
  },

  deleteTodo: (id) => {
    set((s) => ({ todos: s.todos.filter((t) => t.id !== id) }))
    get().persist()
  },

  updateTodo: (id, patch) => {
    set((s) => ({
      todos: s.todos.map((t) =>
        t.id === id
          ? {
              ...t,
              ...patch,
              ...((patch.remindAt !== undefined && patch.remindAt !== t.remindAt) ||
                (patch.date !== undefined && patch.date !== t.date)
                ? { reminded: false }
                : {}),
              ...((patch.endDate !== undefined && patch.endDate !== t.endDate) ||
                (patch.endTime !== undefined && patch.endTime !== t.endTime)
                ? { reminded24h: false }
                : {}),
            }
          : t,
      ),
    }))
    get().persist()
  },

  moveTodoDate: (id, newDate) => {
    set((s) => ({
      todos: s.todos.map((t) =>
        t.id === id ? { ...t, date: newDate, reminded: false } : t,
      ),
    }))
    get().persist()
  },

  importTodos: (todos) => {
    set({ todos })
    get().persist()
  },

  duplicateTodo: (id) => {
    const { nextSortOrder } = get()
    const original = get().todos.find((t) => t.id === id)
    if (!original) return
    const copy: TodoItem = {
      ...original,
      id: nanoid(),
      title: `${original.title} (副本)`,
      completed: false,
      completedAt: undefined,
      reminded: false,
      reminded24h: false,
      pinned: false,
      sortOrder: nextSortOrder,
      createdAt: new Date().toISOString(),
    }
    set((s) => ({
      todos: [copy, ...s.todos],
      nextSortOrder: nextSortOrder + 1,
    }))
    get().persist()
  },

  togglePin: (id) => {
    set((s) => ({
      todos: s.todos.map((t) =>
        t.id === id ? { ...t, pinned: !t.pinned } : t,
      ),
    }))
    get().persist()
  },
}))

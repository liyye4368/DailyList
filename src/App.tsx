import { useEffect, useState } from 'react'
import Header from './components/Header'
import AddTodo from './components/AddTodo'
import TodoList from './components/TodoList'
import FilterBar, { DEFAULT_FILTER } from './components/FilterBar'
import Settings from './components/Settings'
import { useTodoStore } from './store/todoStore'
import { useSettingsStore } from './store/settingsStore'
import { today } from './utils/date'
import type { FilterState } from './types'

const TEMPLATES = [
  { title: '写周报', note: '总结本周工作', priority: 1 },
  { title: '开会', note: '', priority: 0 },
  { title: '回复邮件', note: '', priority: 0 },
  { title: '学习新技术', note: '', priority: 0 },
]

export default function App() {
  const loadTodos = useTodoStore((s) => s.loadTodos)
  const addTodo = useTodoStore((s) => s.addTodo)
  const isElectron = Boolean(window.electronAPI)
  const darkMode = useSettingsStore((s) => s.darkMode)
  const loadSettings = useSettingsStore((s) => s.loadSettings)
  const [filter, setFilter] = useState<FilterState>({ ...DEFAULT_FILTER })
  const [showTemplates, setShowTemplates] = useState(false)

  useEffect(() => {
    loadSettings()
    loadTodos()
  }, [loadSettings, loadTodos])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode)
  }, [darkMode])

  useEffect(() => {
    if (!window.electronAPI) return
    return window.electronAPI.onTodosUpdated(() => {
      loadTodos()
    })
  }, [loadTodos])

  const quickAdd = (title: string, note: string, priority: number) => {
    addTodo(title, today(), null, note || undefined, priority)
  }

  return (
    <div className="max-w-xl mx-auto p-4 select-none">
      {!isElectron && (
        <div className="mb-4 px-3 py-2 bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-800 rounded-xl text-xs text-amber-700 dark:text-amber-300 text-center">
          请运行 <code className="bg-amber-100 dark:bg-amber-800 px-1 rounded">npm run desktop:dev</code> 启动桌面应用
        </div>
      )}

      <h1 className="text-2xl font-bold text-center mb-0.5" style={{ color: '#5db8db' }}>
        DailyList
      </h1>
      <p className="text-center text-sm mb-1.5 italic tracking-wider font-medium" style={{ color: '#8899aa' }}>
        规律的生活 是 生活的规律
      </p>

      <Header />
      <AddTodo />

      {/* Quick templates */}
      <div className="mb-3">
        <button
          onClick={() => setShowTemplates(!showTemplates)}
          className="text-xs text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
        >
          {showTemplates ? '收起模板 ▾' : '快捷模板 ▸'}
        </button>
        {showTemplates && (
          <div className="flex gap-1.5 mt-1.5 flex-wrap">
            {TEMPLATES.map((t) => (
              <button
                key={t.title}
                onClick={() => quickAdd(t.title, t.note, t.priority)}
                className="px-2 py-1 text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-full hover:bg-blue-100 dark:hover:bg-blue-900 hover:text-blue-600 dark:hover:text-blue-300 transition-colors"
              >
                + {t.title}
              </button>
            ))}
          </div>
        )}
      </div>

      <FilterBar
        filter={filter}
        onChange={(patch) => setFilter((prev) => ({ ...prev, ...patch }))}
        onClear={() => setFilter({ ...DEFAULT_FILTER })}
      />
      <TodoList filter={filter} />
      <Settings />
    </div>
  )
}

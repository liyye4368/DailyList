import { useMemo, useState } from 'react'
import { format, addDays, isToday, isTomorrow, parseISO } from 'date-fns'
import { zhCN } from 'date-fns/locale'
import { useTodoStore } from '../store/todoStore'
import { useSettingsStore } from '../store/settingsStore'
import type { TodoItem, FilterState } from '../types'
import { today } from '../utils/date'
import TodoItemView from './TodoItem'

function formatDateLabel(dateStr: string): string {
  const date = parseISO(dateStr)
  const weekday = format(date, 'EEE', { locale: zhCN })
  if (isToday(date)) return `今天 · ${weekday}`
  if (isTomorrow(date)) return `明天 · ${weekday}`
  const dayAfterTomorrow = addDays(new Date(), 2)
  if (format(date, 'yyyy-MM-dd') === format(dayAfterTomorrow, 'yyyy-MM-dd')) return `后天 · ${weekday}`
  return `${format(date, 'M月d日')} · ${weekday}`
}

interface Props {
  filter: FilterState
}

export default function TodoList({ filter }: Props) {
  const todos = useTodoStore((s) => s.todos)
  const moveTodoDate = useTodoStore((s) => s.moveTodoDate)
  const toggleTodo = useTodoStore((s) => s.toggleTodo)
  const nearDays = useSettingsStore((s) => s.nearDays)
  const [showCompleted, setShowCompleted] = useState(true)

  const { pinned, overdue, groupedActive, groupedCompleted } = useMemo(() => {
    const todayStr = today()
    let filtered = [...todos]

    if (filter.keyword) {
      const kw = filter.keyword.toLowerCase()
      filtered = filtered.filter(
        (t) =>
          t.title.toLowerCase().includes(kw) ||
          (t.note && t.note.toLowerCase().includes(kw)) ||
          (t.tags && t.tags.some((tag) => tag.toLowerCase().includes(kw))),
      )
    }

    if (filter.tag) {
      filtered = filtered.filter((t) => t.tags && t.tags.includes(filter.tag!))
    }

    if (filter.dateFrom) filtered = filtered.filter((t) => t.date >= filter.dateFrom!)
    if (filter.dateTo) filtered = filtered.filter((t) => t.date <= filter.dateTo!)

    if (filter.priority !== null) filtered = filtered.filter((t) => t.priority === filter.priority)

    if (filter.status === 'active') filtered = filtered.filter((t) => !t.completed)
    else if (filter.status === 'completed') filtered = filtered.filter((t) => t.completed)

    const pinnedItems: TodoItem[] = []
    const overdueItems: TodoItem[] = []
    const upcoming: TodoItem[] = []

    for (const t of filtered) {
      if (t.pinned && !t.completed) {
        pinnedItems.push(t)
      } else if (!t.completed && t.date < todayStr) {
        overdueItems.push(t)
      } else {
        upcoming.push(t)
      }
    }

    const hasActiveFilter =
      !!filter.keyword ||
      !!filter.tag ||
      !!filter.dateFrom ||
      !!filter.dateTo ||
      filter.priority !== null ||
      filter.status !== 'active'

    let visible = upcoming
    if (!hasActiveFilter) {
      const nearEnd = new Date(todayStr + 'T00:00:00')
      nearEnd.setDate(nearEnd.getDate() + nearDays - 1)
      const nearEndStr = `${nearEnd.getFullYear()}-${String(nearEnd.getMonth() + 1).padStart(2, '0')}-${String(nearEnd.getDate()).padStart(2, '0')}`
      visible = upcoming.filter((t) => t.date >= todayStr && t.date <= nearEndStr)
    }

    const activeByDate = new Map<string, TodoItem[]>()
    const completedByDate = new Map<string, TodoItem[]>()
    for (const t of visible) {
      const map = t.completed ? completedByDate : activeByDate
      const arr = map.get(t.date) || []
      arr.push(t)
      map.set(t.date, arr)
    }

    const sortGroup = (items: TodoItem[]) =>
      items.sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1
        if (a.priority !== b.priority) return b.priority - a.priority
        return b.sortOrder - a.sortOrder
      })

    const groupedActive: [string, TodoItem[]][] = [...activeByDate.keys()].sort().map((d) => [d, sortGroup(activeByDate.get(d)!)])
    const groupedCompleted: [string, TodoItem[]][] = [...completedByDate.keys()].sort().map((d) => [d, sortGroup(completedByDate.get(d)!)])

    pinnedItems.sort((a, b) => {
      if (a.priority !== b.priority) return b.priority - a.priority
      return b.sortOrder - a.sortOrder
    })

    overdueItems.sort((a, b) => {
      if (a.date !== b.date) return a.date.localeCompare(b.date)
      if (a.priority !== b.priority) return b.priority - a.priority
      return b.sortOrder - a.sortOrder
    })

    return { pinned: pinnedItems, overdue: overdueItems, groupedActive, groupedCompleted }
  }, [todos, filter, nearDays])

  const totalVisible =
    pinned.length +
    overdue.length +
    groupedActive.reduce((s, [, items]) => s + items.length, 0) +
    groupedCompleted.reduce((s, [, items]) => s + items.length, 0)

  if (totalVisible === 0) {
    return (
      <p className="text-center text-gray-400 dark:text-gray-500 mt-10 text-sm">
        暂无任务，添加一个开始吧 ✨
      </p>
    )
  }

  const handleChangeDate = (id: string) => {
    const d = window.prompt('请输入新日期 (YYYY-MM-DD)：')
    if (d && /^\d{4}-\d{2}-\d{2}$/.test(d)) {
      moveTodoDate(id, d)
    }
  }

  return (
    <div className="space-y-4">
      {/* Pinned */}
      {pinned.length > 0 && (
        <div>
          <h3 className="text-xs font-medium text-blue-500 dark:text-blue-400 mb-2">
            📌 已置顶 ({pinned.length})
          </h3>
          <ul className="space-y-1.5">
            {pinned.map((todo) => (
              <TodoItemView key={todo.id} todo={todo} />
            ))}
          </ul>
        </div>
      )}

      {/* Overdue */}
      {overdue.length > 0 && (
        <div>
          <h3 className="text-xs font-medium text-red-500 dark:text-red-400 mb-2">
            ⚠ 已过期 ({overdue.length})
          </h3>
          <ul className="space-y-1.5">
            {overdue.map((todo) => (
              <li key={todo.id} className="bg-red-50 dark:bg-red-950/30 rounded-xl border border-red-100 dark:border-red-900/50 p-2.5">
                <div className="flex items-start gap-2">
                  <input type="checkbox" checked={todo.completed} onChange={() => toggleTodo(todo.id)} className="w-4 h-4 mt-0.5 accent-blue-500 rounded flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1 flex-wrap">
                      <span className="text-sm text-gray-700 dark:text-gray-200 font-medium">{todo.title}</span>
                      {todo.priority === 2 && <span className="text-[10px] px-1 py-0.5 rounded bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400">紧急</span>}
                      {todo.priority === 1 && <span className="text-[10px] px-1 py-0.5 rounded bg-yellow-100 dark:bg-yellow-900/40 text-yellow-700 dark:text-yellow-400">重要</span>}
                    </div>
                    <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                      <span className="text-[10px] text-red-400 dark:text-red-500">{formatDateLabel(todo.date)}</span>
                      {todo.note && <span className="text-[10px] text-gray-400 dark:text-gray-500 truncate">{todo.note}</span>}
                      {todo.remindAt && <span className="text-[10px] text-orange-400 dark:text-orange-500">{todo.remindAt}</span>}
                      {todo.endDate && <span className="text-[10px] text-red-400">截止 {todo.endDate}</span>}
                    </div>
                  </div>
                  <div className="flex gap-1 flex-shrink-0">
                    <button onClick={() => moveTodoDate(todo.id, today())} className="px-2 py-0.5 text-[10px] bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600">移到今天</button>
                    <button onClick={() => handleChangeDate(todo.id)} className="px-2 py-0.5 text-[10px] bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600">改期</button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Active groups */}
      {groupedActive.map(([date, items]) => (
        <div key={date}>
          <h3 className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">
            {formatDateLabel(date)} ({items.length})
          </h3>
          <ul className="space-y-1.5">
            {items.map((todo) => (
              <TodoItemView key={todo.id} todo={todo} />
            ))}
          </ul>
        </div>
      ))}

      {/* Completed */}
      {groupedCompleted.length > 0 && (
        <div>
          <button
            onClick={() => setShowCompleted(!showCompleted)}
            className="text-xs text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 flex items-center gap-1"
          >
            <span>{showCompleted ? '▾' : '▸'}</span>
            已完成 ({groupedCompleted.reduce((s, [, items]) => s + items.length, 0)})
          </button>
          {showCompleted && (
            <div className="mt-2 space-y-3 opacity-60">
              {groupedCompleted.map(([date, items]) => (
                <div key={date}>
                  <p className="text-[10px] text-gray-400 dark:text-gray-500 mb-1">{formatDateLabel(date)}</p>
                  <ul className="space-y-1">
                    {items.map((todo) => (
                      <TodoItemView key={todo.id} todo={todo} />
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

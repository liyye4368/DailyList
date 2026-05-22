import { useMemo } from 'react'
import { useTodoStore } from '../store/todoStore'
import { today } from '../utils/date'

function formatDateCN(d: Date): string {
  const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 ${weekdays[d.getDay()]}`
}

export default function Header() {
  const todos = useTodoStore((s) => s.todos)

  const { todayDone, todayTotal, todayPct, weekDone, weekTotal, weekPct, urgentCount } = useMemo(() => {
    const todayStr = today()
    const todayTodos = todos.filter((t) => t.date === todayStr)
    const done = todayTodos.filter((t) => t.completed).length
    const all = todayTodos.length

    // week stats (Mon-Sun)
    const d = new Date()
    const dayOfWeek = d.getDay()
    const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek
    const monday = new Date(d.getFullYear(), d.getMonth(), d.getDate() + mondayOffset)
    const mondayStr = `${monday.getFullYear()}-${String(monday.getMonth() + 1).padStart(2, '0')}-${String(monday.getDate()).padStart(2, '0')}`
    const weekTodos = todos.filter((t) => t.date >= mondayStr && t.date <= todayStr)
    const weekDone = weekTodos.filter((t) => t.completed).length

    // Urgent: tasks due within 24h (active only)
    const now = Date.now()
    const urgentCount = todos.filter((t) => {
      if (t.completed || !t.endDate) return false
      const parts = t.endDate.split('-').map(Number)
      if (parts.length !== 3) return false
      const h = t.endTime ? Number(t.endTime.split(':')[0]) : 23
      const m = t.endTime ? Number(t.endTime.split(':')[1]) : 59
      const deadline = new Date(parts[0], parts[1] - 1, parts[2], h, m, 0, 0).getTime()
      return now < deadline && deadline - now <= 24 * 3600000
    }).length

    return {
      todayDone: done,
      todayTotal: all,
      todayPct: all > 0 ? Math.round((done / all) * 100) : 0,
      weekDone,
      weekTotal: weekTodos.length,
      weekPct: weekTodos.length > 0 ? Math.round((weekDone / weekTodos.length) * 100) : 0,
      urgentCount,
    }
  }, [todos])

  return (
    <div className="mb-4">
      <h2 className="text-sm text-gray-500 dark:text-gray-400 text-center">
        {formatDateCN(new Date())}
      </h2>

      <div className="mt-2 flex gap-2 text-xs text-gray-400 dark:text-gray-500">
        {/* Today progress */}
        <div className="flex-1 bg-white dark:bg-gray-800 rounded-xl p-2.5 shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex justify-between mb-1">
            <span>今日</span>
            <span className="tabular-nums">
              {todayTotal > 0 ? `${todayDone}/${todayTotal}` : '--'}
            </span>
          </div>
          <div className="w-full h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-mint-300 rounded-full transition-all duration-300"
              style={{ width: `${todayPct}%` }}
            />
          </div>
        </div>

        {/* Week progress */}
        <div className="flex-1 bg-white dark:bg-gray-800 rounded-xl p-2.5 shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex justify-between mb-1">
            <span>本周</span>
            <span className="tabular-nums">
              {weekTotal > 0 ? `${weekDone}/${weekTotal}` : '--'}
            </span>
          </div>
          <div className="w-full h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-primary-400 rounded-full transition-all duration-300"
              style={{ width: `${weekPct}%` }}
            />
          </div>
        </div>

        {/* Urgent 24h */}
        <div className={`flex-shrink-0 rounded-xl p-2.5 shadow-sm border min-w-[72px] text-center ${urgentCount > 0 ? 'bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-900/50 text-red-500 dark:text-red-400' : 'bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700'}`}>
          <div className="text-[10px] mb-0.5">24h到期</div>
          <div className="text-sm font-semibold tabular-nums">{urgentCount}</div>
        </div>
      </div>
    </div>
  )
}

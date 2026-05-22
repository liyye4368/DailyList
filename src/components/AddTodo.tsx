import { useState } from 'react'
import { format, addDays } from 'date-fns'
import { useTodoStore } from '../store/todoStore'
import { today } from '../utils/date'

const PRIORITY_OPTIONS: { value: number; label: string }[] = [
  { value: 0, label: '普通' },
  { value: 1, label: '重要' },
  { value: 2, label: '紧急' },
]

const tomorrowStr = () => format(addDays(new Date(), 1), 'yyyy-MM-dd')
const nowTime = () => {
  const rounded = new Date(Math.ceil(Date.now() / 300000) * 300000)
  return format(rounded, 'HH:mm')
}

export default function AddTodo() {
  const [title, setTitle] = useState('')
  const [note, setNote] = useState('')
  const [dateMode, setDateMode] = useState<'today' | 'tomorrow' | 'custom'>('today')
  const [customDate, setCustomDate] = useState(today())
  const [startTime, setStartTime] = useState('')
  const [remindAt, setRemindAt] = useState(nowTime())
  const [endDate, setEndDate] = useState('')
  const [endTime, setEndTime] = useState('')
  const [priority, setPriority] = useState(0)
  const [tagInput, setTagInput] = useState('')
  const [tags, setTags] = useState<string[]>([])
  const [expanded, setExpanded] = useState(false)

  const addTodo = useTodoStore((s) => s.addTodo)

  const getDate = () => {
    if (dateMode === 'today') return today()
    if (dateMode === 'tomorrow') return tomorrowStr()
    return customDate
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) return
    addTodo(trimmed, getDate(), remindAt || null, note.trim() || undefined, priority, startTime || undefined, endDate || undefined, endTime || undefined, tags.length > 0 ? [...tags] : undefined)
    setTitle('')
    setNote('')
    setDateMode('today')
    setStartTime('')
    setRemindAt(nowTime())
    setEndDate('')
    setEndTime('')
    setPriority(0)
    setTags([])
    setTagInput('')
    setExpanded(false)
  }

  const addTag = () => {
    const t = tagInput.trim()
    if (t && !tags.includes(t)) {
      setTags([...tags, t])
    }
    setTagInput('')
  }

  return (
    <form onSubmit={handleSubmit} className="mb-4 space-y-2">
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="添加新任务..."
        className="w-full px-3 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400 text-sm placeholder:text-gray-400 dark:placeholder:text-gray-500"
      />

      {/* date mode + quick buttons */}
      <div className="flex gap-1.5 flex-wrap items-center">
        <div className="flex rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden text-xs">
          {(['today', 'tomorrow', 'custom'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setDateMode(m)}
              className={`px-3 py-1.5 transition-colors ${
                dateMode === m
                  ? 'bg-blue-500 text-white'
                  : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
              }`}
            >
              {m === 'today' ? '今天' : m === 'tomorrow' ? '明天' : '自定义'}
            </button>
          ))}
        </div>
        {dateMode === 'custom' && (
          <input
            type="date"
            value={customDate}
            onChange={(e) => setCustomDate(e.target.value)}
            className="px-2 py-1.5 border border-gray-200 dark:border-gray-700 rounded-lg text-xs bg-white dark:bg-gray-800"
          />
        )}

        {/* priority quick select */}
        <div className="flex rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden text-xs">
          {PRIORITY_OPTIONS.map((o) => (
            <button
              key={o.value}
              type="button"
              onClick={() => setPriority(o.value)}
              className={`px-2 py-1.5 transition-colors ${
                priority === o.value
                  ? 'bg-blue-500 text-white'
                  : 'bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          className="px-2 py-1.5 text-xs text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
        >
          {expanded ? '收起 ▾' : '更多 ▸'}
        </button>
      </div>

      {/* expanded fields */}
      {expanded && (
        <>
          <div className="flex gap-2 flex-wrap items-center text-xs">
            <span className="text-gray-400 dark:text-gray-500">开始</span>
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="px-2 py-1.5 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 w-28"
            />
            <span className="text-gray-400 dark:text-gray-500">提醒</span>
            <input
              type="time"
              value={remindAt}
              onChange={(e) => setRemindAt(e.target.value)}
              className="px-2 py-1.5 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 w-28"
            />
          </div>
          <div className="flex gap-2 flex-wrap items-center text-xs">
            <span className="text-gray-400 dark:text-gray-500">截止</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="px-2 py-1.5 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800"
            />
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="px-2 py-1.5 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 w-28"
            />
          </div>
          <div className="flex gap-1.5 items-center">
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag() } }}
              placeholder="添加标签..."
              className="flex-1 px-2 py-1.5 border border-gray-200 dark:border-gray-700 rounded-lg text-xs bg-white dark:bg-gray-800"
            />
            <button type="button" onClick={addTag} className="px-3 py-1.5 text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600">添加</button>
          </div>
          {tags.length > 0 && (
            <div className="flex gap-1 flex-wrap">
              {tags.map((t) => (
                <span key={t} className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 rounded-full">
                  {t}
                  <button type="button" onClick={() => setTags(tags.filter((x) => x !== t))} className="hover:text-red-500">&times;</button>
                </span>
              ))}
            </div>
          )}
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="备注（可选）"
            className="w-full px-3 py-1.5 border border-gray-200 dark:border-gray-700 rounded-lg text-xs bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400"
          />
        </>
      )}

      <button
        type="submit"
        className="w-full py-2 text-white text-sm rounded-xl hover:opacity-90 transition-colors font-medium"
        style={{ backgroundColor: '#7ec8e3' }}
      >
        添加任务
      </button>
    </form>
  )
}

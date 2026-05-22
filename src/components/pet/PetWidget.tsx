import { useEffect, useState, useMemo, useCallback } from 'react'
import { useTodoStore } from '../../store/todoStore'
import { useSettingsStore } from '../../store/settingsStore'
import { computeCountdown } from '../../utils/countdown'
import { today } from '../../utils/date'
import PetCanvas from './PetCanvas'
import type { PetState } from './PetCanvas'

const dr = (v: string) => ({ WebkitAppRegion: v } as React.CSSProperties)

export default function PetWidget() {
  const todos = useTodoStore((s) => s.todos)
  const loadTodos = useTodoStore((s) => s.loadTodos)
  const toggleTodo = useTodoStore((s) => s.toggleTodo)
  const loadSettings = useSettingsStore((s) => s.loadSettings)
  const updateSettings = useSettingsStore((s) => s.updateSettings)
  const petConfig = useSettingsStore((s) => s.petConfig)
  const petSize = useSettingsStore((s) => s.petSize)
  const darkMode = useSettingsStore((s) => s.darkMode)
  const pauseReminders = useSettingsStore((s) => s.pauseReminders)

  const [listExpanded, setListExpanded] = useState(true)
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null)
  const [petState, setPetState] = useState<PetState>('idle')

  useEffect(() => {
    loadSettings()
    loadTodos()
  }, [loadSettings, loadTodos])

  useEffect(() => {
    window.electronAPI?.petResize(petSize)
  }, [petSize])

  useEffect(() => {
    if (!window.electronAPI) return
    const unsub1 = window.electronAPI.onTodosUpdated(() => loadTodos())
    const unsub2 = window.electronAPI.onSettingsUpdated((s) => {
      useSettingsStore.setState(s)
      if (typeof s.darkMode === 'boolean') {
        document.documentElement.classList.toggle('dark', s.darkMode)
      }
    })
    return () => { unsub1(); unsub2() }
  }, [loadTodos])

  const todayTodos = useMemo(() => {
    const todayStr = today()
    return todos
      .filter((t) => t.date === todayStr)
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1
        if (a.priority !== b.priority) return b.priority - a.priority
        return b.sortOrder - a.sortOrder
      })
  }, [todos])

  const activeTodos = todayTodos.filter((t) => !t.completed)
  const completedTodos = todayTodos.filter((t) => t.completed)

  useEffect(() => {
    if (activeTodos.length === 0) {
      setPetState(completedTodos.length > 0 ? 'happy' : 'idle')
      return
    }
    const now = Date.now()
    const HOUR = 3600000
    const DAY = 24 * HOUR
    const todayStr = today()
    let worstLevel = 0
    for (const t of activeTodos) {
      if (t.date < todayStr) {
        const taskDate = new Date(t.date + 'T00:00:00').getTime()
        const daysOverdue = Math.floor((now - taskDate) / DAY)
        if (daysOverdue > 1) { worstLevel = 3; break }
        if (worstLevel < 2) worstLevel = 2
      }
      if (t.endDate) {
        const parts = t.endDate.split('-').map(Number)
        if (parts.length === 3) {
          const h = t.endTime ? Number(t.endTime.split(':')[0]) : 23
          const m = t.endTime ? Number(t.endTime.split(':')[1]) : 59
          const deadline = new Date(parts[0], parts[1] - 1, parts[2], h, m, 0, 0).getTime()
          const diff = deadline - now
          if (diff < -DAY) { worstLevel = 3; break }
          if (diff < HOUR && worstLevel < 2) worstLevel = 2
          if (diff < 4 * HOUR && worstLevel < 1) worstLevel = 1
        }
      }
    }
    const stateMap: PetState[] = ['idle', 'alert', 'anxious', 'angry']
    setPetState(stateMap[worstLevel])
  }, [activeTodos, completedTodos])

  const handleContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    setContextMenu({ x: e.clientX, y: e.clientY })
  }, [])

  const closeContextMenu = useCallback(() => setContextMenu(null), [])

  useEffect(() => {
    if (!contextMenu) return
    const handler = () => closeContextMenu()
    window.addEventListener('click', handler)
    return () => window.removeEventListener('click', handler)
  }, [contextMenu, closeContextMenu])

  const canvasSize = petSize === 'S' ? 80 : 115
  const maxVisible = petSize === 'S' ? 3 : 5
  const bgColor = darkMode ? 'rgba(35,35,48,0.94)' : 'rgba(255,255,255,0.94)'

  const statusText = () => {
    switch (petState) {
      case 'idle':
        if (activeTodos.length > 0) return `今天 ${activeTodos.length} 个任务`
        if (completedTodos.length > 0) return '全部完成！'
        return '今天暂无任务'
      case 'alert': return '注意：临近截止！'
      case 'anxious': return '紧急：即将截止！！'
      case 'angry': return '任务已超时！'
      case 'happy': return '全部完成！'
    }
  }

  const statusColor = () => {
    switch (petState) {
      case 'alert': return darkMode ? 'rgba(251,191,36,0.9)' : 'rgba(217,119,6,0.9)'
      case 'anxious': return darkMode ? 'rgba(248,113,113,0.9)' : 'rgba(220,38,38,0.9)'
      case 'angry': return darkMode ? 'rgba(239,68,68,0.95)' : 'rgba(185,28,28,0.9)'
      case 'happy': return darkMode ? 'rgba(52,211,153,0.8)' : 'rgba(16,185,129,0.8)'
      default: return darkMode ? 'rgba(156,163,175,0.7)' : 'rgba(107,114,128,0.7)'
    }
  }

  return (
    <div
      className={`h-screen w-screen flex flex-col items-center select-none overflow-hidden rounded-2xl ${darkMode ? 'dark' : ''}`}
      style={{
        backgroundColor: bgColor,
        backdropFilter: 'blur(14px)',
        WebkitBackdropFilter: 'blur(14px)',
        boxShadow: darkMode
          ? '0 0 30px rgba(0,0,0,0.5)'
          : '0 0 30px rgba(0,0,0,0.12)',
      }}
      onContextMenu={handleContextMenu}
    >
      {/* ── Drag handle: thin top strip for moving window ── */}
      <div className="w-full flex-shrink-0" style={{ height: '10px', ...dr('drag') }} />

      {/* Close button */}
      <button
        className="absolute top-2 right-3 w-5 h-5 rounded-full bg-gray-300/60 dark:bg-gray-600/60 text-gray-500 dark:text-gray-400 text-[10px] flex items-center justify-center hover:bg-red-400/80 hover:text-white transition-colors z-10"
        style={dr('no-drag')}
        onClick={() => window.electronAPI?.hidePet()}
        title="隐藏宠物"
      >
        ×
      </button>

      {/* ── Pet area: draggable for easy window move ── */}
      <div
        className="flex items-center justify-center flex-shrink-0 relative w-full"
        style={{ height: '42%', paddingTop: '4px', ...dr('drag') }}
        onDoubleClick={() => window.electronAPI?.openMainWindow()}
        title="双击打开主窗口"
      >
        <div
          className="absolute bottom-0 left-4 right-4"
          style={{ height: '2px', borderRadius: '1px', backgroundColor: darkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)' }}
        />
        <PetCanvas config={petConfig} state={petState} size={canvasSize} />
      </div>

      {/* ── Status text: draggable ── */}
      <p
        className="text-[10px] -mt-1 font-medium w-full text-center flex-shrink-0"
        style={{ color: statusColor(), ...dr('drag') }}
      >
        {statusText()}
      </p>

      {/* ── Task list: no-drag ── */}
      {listExpanded && (
        <div
          className="flex-1 w-full px-3 pb-2 overflow-hidden flex flex-col"
          style={{ height: '55%', ...dr('no-drag') }}
        >
          <div className="flex-1 overflow-y-auto space-y-1">
            {activeTodos.slice(0, maxVisible).map((t) => {
              const cd = computeCountdown(t.endDate, t.endTime, t.completed)
              return (
                <div
                  key={t.id}
                  className="flex items-center gap-2 px-2.5 py-2 rounded-xl bg-gray-100/70 dark:bg-gray-700/50 text-xs cursor-pointer hover:bg-gray-200/70 dark:hover:bg-gray-600/50 transition-colors"
                  onClick={() => toggleTodo(t.id)}
                >
                  <input
                    type="checkbox"
                    checked={t.completed}
                    onChange={() => toggleTodo(t.id)}
                    className="w-3.5 h-3.5 accent-blue-500 rounded flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className={`text-xs truncate ${t.priority === 2 ? 'text-red-600 dark:text-red-400 font-medium' : 'text-gray-700 dark:text-gray-200'}`}>
                        {t.title}
                      </span>
                      {t.priority === 2 && (
                        <span className="text-[9px] px-1 py-0.5 rounded bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 flex-shrink-0">!</span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      {t.remindAt && (
                        <span className="text-[9px] text-orange-400 dark:text-orange-500">🔔 {t.remindAt}</span>
                      )}
                      {cd && (
                        <span className={`text-[9px] px-1 py-0.5 rounded-full ${cd.urgent ? 'text-red-500 dark:text-red-400 bg-red-50 dark:bg-red-900/30 font-medium' : 'text-blue-400 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/30'}`}>
                          ⏱ {cd.text}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}

            {activeTodos.length > maxVisible && (
              <p className="text-center text-[10px] text-gray-400 dark:text-gray-500 py-1">
                +{activeTodos.length - maxVisible} 更多...
              </p>
            )}

            {completedTodos.length > 0 && activeTodos.length === 0 && (
              <div className="mt-2 pt-2 border-t border-gray-200/50 dark:border-gray-700/50">
                <p className="text-[10px] text-gray-400 dark:text-gray-500 mb-1">
                  已完成 ({completedTodos.length})
                </p>
                {completedTodos.slice(0, 3).map((t) => (
                  <div key={t.id} className="flex items-center gap-2 px-2 py-1 text-[10px] opacity-50">
                    <span className="line-through text-gray-400 dark:text-gray-500 truncate">{t.title}</span>
                  </div>
                ))}
              </div>
            )}

            {activeTodos.length === 0 && completedTodos.length === 0 && (
              <div className="flex-1 flex items-center justify-center">
                <p className="text-[11px] text-gray-400 dark:text-gray-500 text-center">
                  今天暂无任务
                  <br />
                  <button
                    className="mt-1 text-blue-400 hover:text-blue-500 underline"
                    onClick={() => window.electronAPI?.addTodoFromPet()}
                  >
                    + 添加任务
                  </button>
                </p>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5 flex-shrink-0 mt-1.5">
            {activeTodos.length > 0 && (
              <button
                className="flex-1 py-1.5 text-[10px] text-blue-500 dark:text-blue-400 border border-blue-200 dark:border-blue-800 rounded-xl hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
                onClick={() => window.electronAPI?.addTodoFromPet()}
              >
                + 添加任务
              </button>
            )}
            <button
              className="py-1.5 px-2 text-[10px] text-gray-400 dark:text-gray-500 border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors flex-shrink-0"
              onClick={() => setListExpanded(!listExpanded)}
              title={listExpanded ? '收起列表' : '展开列表'}
            >
              {listExpanded ? '收起' : '展开'}
            </button>
          </div>
        </div>
      )}

      {!listExpanded && (
        <button
          className="py-1 px-3 text-[10px] text-gray-400 dark:text-gray-500 border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors mb-2"
          style={dr('no-drag')}
          onClick={() => setListExpanded(true)}
        >
          展开列表
        </button>
      )}

      {/* ── Motto: draggable ── */}
      <p
        className="text-[11px] italic tracking-wider pb-1.5 flex-shrink-0 font-medium w-full text-center"
        style={{ color: darkMode ? 'rgba(180,190,200,0.5)' : 'rgba(80,95,110,0.45)', ...dr('drag') }}
      >
        规律的生活 是 生活的规律
      </p>

      {/* ── Context menu ── */}
      {contextMenu && (
        <div
          className="absolute z-50 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 py-1 min-w-[150px]"
          style={{ left: contextMenu.x, top: contextMenu.y, ...dr('no-drag') }}
          onClick={closeContextMenu}
        >
          <button
            className="w-full text-left px-3 py-1.5 text-xs text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
            onClick={() => { window.electronAPI?.addTodoFromPet(); closeContextMenu() }}
          >+ 添加任务</button>
          <button
            className="w-full text-left px-3 py-1.5 text-xs text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
            onClick={() => { window.electronAPI?.openMainWindow(); closeContextMenu() }}
          >打开主窗口</button>
          <button
            className="w-full text-left px-3 py-1.5 text-xs text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
            onClick={() => {
              const ns = petSize === 'S' ? 'M' : 'S'
              updateSettings({ petSize: ns })
              window.electronAPI?.petResize(ns)
              closeContextMenu()
            }}
          >切换大小 ({petSize === 'S' ? '小' : '中'})</button>
          <button
            className="w-full text-left px-3 py-1.5 text-xs text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
            onClick={() => {
              if (pauseReminders) {
                updateSettings({ pauseReminders: false })
              } else {
                window.electronAPI?.pauseRemindersFor?.(60)
              }
              closeContextMenu()
            }}
          >{pauseReminders ? '恢复提醒' : '暂停提醒 1h'}</button>
          {!pauseReminders && (
            <button
              className="w-full text-left px-3 py-1.5 text-xs text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
              onClick={() => {
                const now = new Date()
                const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 8, 0, 0, 0)
                const minutes = Math.max(1, Math.round((tomorrow.getTime() - now.getTime()) / 60000))
                window.electronAPI?.pauseRemindersFor?.(minutes)
                closeContextMenu()
              }}
            >暂停到明天</button>
          )}
          <hr className="my-1 border-gray-200 dark:border-gray-700" />
          <button
            className="w-full text-left px-3 py-1.5 text-xs text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
            onClick={() => { window.electronAPI?.petResize(petSize); closeContextMenu() }}
          >最小化悬浮窗</button>
          <button
            className="w-full text-left px-3 py-1.5 text-xs text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
            onClick={() => { window.electronAPI?.hidePet(); closeContextMenu() }}
          >隐藏宠物</button>
        </div>
      )}
    </div>
  )
}

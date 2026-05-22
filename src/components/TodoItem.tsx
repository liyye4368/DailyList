import { useState, useMemo } from 'react'
import { useTodoStore } from '../store/todoStore'
import { computeCountdown } from '../utils/countdown'
import type { TodoItem } from '../types'
import ConfirmModal from './ConfirmModal'

const PRIORITY_BORDER: Record<number, string> = {
  0: 'border-l-gray-300 dark:border-l-gray-600',
  1: 'border-l-yellow-400',
  2: 'border-l-red-400',
}

const PRIORITY_LABELS: Record<number, string> = {
  0: '',
  1: '重要',
  2: '紧急',
}

interface Props {
  todo: TodoItem
}

export default function TodoItemView({ todo }: Props) {
  const toggleTodo = useTodoStore((s) => s.toggleTodo)
  const deleteTodo = useTodoStore((s) => s.deleteTodo)
  const updateTodo = useTodoStore((s) => s.updateTodo)
  const duplicateTodo = useTodoStore((s) => s.duplicateTodo)
  const togglePin = useTodoStore((s) => s.togglePin)

  const [editing, setEditing] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [editTitle, setEditTitle] = useState(todo.title)
  const [editNote, setEditNote] = useState(todo.note || '')
  const [editDate, setEditDate] = useState(todo.date)
  const [editStartTime, setEditStartTime] = useState(todo.startTime || '')
  const [editRemindAt, setEditRemindAt] = useState(todo.remindAt || '')
  const [editEndDate, setEditEndDate] = useState(todo.endDate || '')
  const [editEndTime, setEditEndTime] = useState(todo.endTime || '')
  const [editPriority, setEditPriority] = useState(todo.priority)
  const [editTags, setEditTags] = useState(todo.tags?.join(', ') || '')

  const remaining = useMemo(() => computeCountdown(todo.endDate, todo.endTime, todo.completed), [todo.endDate, todo.endTime, todo.completed])

  const handleSave = () => {
    const trimmed = editTitle.trim()
    if (!trimmed) return
    const tags = editTags
      ? editTags.split(',').map((s) => s.trim()).filter(Boolean)
      : []
    updateTodo(todo.id, {
      title: trimmed,
      note: editNote || undefined,
      date: editDate,
      startTime: editStartTime || undefined,
      remindAt: editRemindAt || undefined,
      endDate: editEndDate || undefined,
      endTime: editEndTime || undefined,
      priority: editPriority,
      tags,
    })
    setEditing(false)
  }

  const handleCancel = () => {
    setEditTitle(todo.title)
    setEditNote(todo.note || '')
    setEditDate(todo.date)
    setEditStartTime(todo.startTime || '')
    setEditRemindAt(todo.remindAt || '')
    setEditEndDate(todo.endDate || '')
    setEditEndTime(todo.endTime || '')
    setEditPriority(todo.priority)
    setEditTags(todo.tags?.join(', ') || '')
    setEditing(false)
  }

  const handleDelete = () => {
    deleteTodo(todo.id)
    setShowDeleteConfirm(false)
  }

  const startEdit = () => {
    if (todo.completed) return
    setEditTitle(todo.title)
    setEditNote(todo.note || '')
    setEditDate(todo.date)
    setEditStartTime(todo.startTime || '')
    setEditRemindAt(todo.remindAt || '')
    setEditEndDate(todo.endDate || '')
    setEditEndTime(todo.endTime || '')
    setEditPriority(todo.priority)
    setEditTags(todo.tags?.join(', ') || '')
    setEditing(true)
  }

  const borderColor = PRIORITY_BORDER[todo.priority] ?? PRIORITY_BORDER[0]

  if (editing) {
    return (
      <li className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 border-l-4 p-3 space-y-2">
        <input
          type="text"
          value={editTitle}
          onChange={(e) => setEditTitle(e.target.value)}
          className="w-full px-2 py-1.5 border border-gray-200 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-800"
          autoFocus
        />
        <div className="flex gap-1.5 flex-wrap">
          <input type="date" value={editDate} onChange={(e) => setEditDate(e.target.value)} className="px-1.5 py-1 border border-gray-200 dark:border-gray-600 rounded-lg text-xs bg-white dark:bg-gray-800" />
          <input type="time" value={editStartTime} onChange={(e) => setEditStartTime(e.target.value)} className="px-1.5 py-1 border border-gray-200 dark:border-gray-600 rounded-lg text-xs w-28 bg-white dark:bg-gray-800" placeholder="开始" />
          <input type="time" value={editRemindAt} onChange={(e) => setEditRemindAt(e.target.value)} className="px-1.5 py-1 border border-gray-200 dark:border-gray-600 rounded-lg text-xs w-28 bg-white dark:bg-gray-800" placeholder="提醒" />
        </div>
        <div className="flex gap-1.5 flex-wrap items-center text-xs">
          <span className="text-gray-400 dark:text-gray-500">截止</span>
          <input type="date" value={editEndDate} onChange={(e) => setEditEndDate(e.target.value)} className="px-1.5 py-1 border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800" />
          <input type="time" value={editEndTime} onChange={(e) => setEditEndTime(e.target.value)} className="px-1.5 py-1 border border-gray-200 dark:border-gray-600 rounded-lg w-28 bg-white dark:bg-gray-800" />
        </div>
        <input type="text" value={editNote} onChange={(e) => setEditNote(e.target.value)} placeholder="备注" className="w-full px-2 py-1 border border-gray-200 dark:border-gray-600 rounded-lg text-xs bg-white dark:bg-gray-800 text-gray-500" />
        <div className="flex gap-1.5 items-center text-xs">
          <span className="text-gray-400 dark:text-gray-500">标签</span>
          <input type="text" value={editTags} onChange={(e) => setEditTags(e.target.value)} placeholder="逗号分隔" className="flex-1 px-2 py-1 border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800" />
        </div>
        <div className="flex gap-1.5 flex-wrap items-center">
          <select value={editPriority} onChange={(e) => setEditPriority(Number(e.target.value))} className="px-1.5 py-1 border border-gray-200 dark:border-gray-600 rounded-lg text-xs bg-white dark:bg-gray-800">
            <option value={0}>普通</option>
            <option value={1}>重要</option>
            <option value={2}>紧急</option>
          </select>
          <button onClick={handleSave} className="px-3 py-1 bg-green-500 text-white text-xs rounded-lg hover:bg-green-600">保存</button>
          <button onClick={handleCancel} className="px-3 py-1 bg-gray-300 dark:bg-gray-600 dark:text-gray-200 text-xs rounded-lg hover:bg-gray-400 dark:hover:bg-gray-500">取消</button>
        </div>
      </li>
    )
  }

  return (
    <>
      <li className={`bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 border-l-4 ${borderColor} p-3 flex items-start gap-2.5 ${todo.pinned ? 'ring-1 ring-blue-300 dark:ring-blue-600' : ''}`}>
        {/* Checkbox */}
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={() => toggleTodo(todo.id)}
          className="w-[18px] h-[18px] mt-0.5 text-blue-500 rounded flex-shrink-0 accent-blue-500"
        />

        {/* Content */}
        <div className="flex-1 min-w-0 cursor-pointer" onDoubleClick={startEdit}>
          <div className="flex items-center gap-1.5 flex-wrap">
            {todo.pinned && (
              <span className="text-[10px] text-blue-500">📌</span>
            )}
            <span className={`text-sm ${todo.completed ? 'line-through text-gray-400 dark:text-gray-500' : 'text-gray-700 dark:text-gray-200'}`}>
              {todo.title}
            </span>
            {PRIORITY_LABELS[todo.priority] && (
              <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                todo.priority === 2 ? 'bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400' : 'bg-yellow-100 dark:bg-yellow-900/40 text-yellow-700 dark:text-yellow-400'
              }`}>
                {PRIORITY_LABELS[todo.priority]}
              </span>
            )}
          </div>

          {/* Note */}
          {todo.note && (
            <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-0.5 truncate">{todo.note}</p>
          )}

          {/* Meta row */}
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            {todo.startTime && (
              <span className="text-[10px] text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-gray-700 px-1.5 py-0.5 rounded-full">
                {todo.startTime}
              </span>
            )}
            {todo.remindAt && (
              <span className="text-[10px] text-orange-500 dark:text-orange-400 bg-orange-50 dark:bg-orange-900/30 px-1.5 py-0.5 rounded-full">
                🔔 {todo.remindAt}
              </span>
            )}
            {/* Remaining time */}
            {remaining && (
              <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                remaining.urgent
                  ? 'text-red-500 dark:text-red-400 bg-red-50 dark:bg-red-900/30 font-medium'
                  : 'text-blue-500 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30'
              }`}>
                ⏱ {remaining.text}
              </span>
            )}
            {/* Tags */}
            {todo.tags?.map((t) => (
              <span key={t} className="text-[10px] bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 px-1.5 py-0.5 rounded-full">
                #{t}
              </span>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-0.5 flex-shrink-0">
          {!todo.completed && (
            <>
              <button onClick={startEdit} className="text-gray-300 dark:text-gray-600 hover:text-blue-500 dark:hover:text-blue-400 text-xs px-1" title="编辑">✎</button>
              <button onClick={() => duplicateTodo(todo.id)} className="text-gray-300 dark:text-gray-600 hover:text-green-500 dark:hover:text-green-400 text-xs px-1" title="复制">⧉</button>
              <button onClick={() => togglePin(todo.id)} className="text-gray-300 dark:text-gray-600 hover:text-blue-500 dark:hover:text-blue-400 text-xs px-1" title="置顶">📌</button>
            </>
          )}
          <button onClick={() => setShowDeleteConfirm(true)} className="text-gray-300 dark:text-gray-600 hover:text-red-500 dark:hover:text-red-400 text-sm px-1" title="删除">×</button>
        </div>
      </li>

      <ConfirmModal
        open={showDeleteConfirm}
        title="删除任务"
        message={`确定要删除「${todo.title}」吗？此操作无法撤销。`}
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteConfirm(false)}
      />
    </>
  )
}

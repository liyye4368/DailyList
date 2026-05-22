import { Notification, BrowserWindow } from 'electron'
import { today, loadTodos, saveTodos, parseTime } from './shared'

export function checkReminders(mainWindow: BrowserWindow | null, paused: boolean): void {
  if (paused || !Notification.isSupported()) return

  const now = new Date()
  const todayStr = today()
  const nowTime = now.getTime()
  const year = now.getFullYear()
  const month = now.getMonth()
  const date = now.getDate()

  const todos = loadTodos()
  let changed = false

  for (const todo of todos) {
    if (todo.completed) continue

    // Single-day reminder (treat empty/missing date as today)
    const taskDate = todo.date && todo.date.trim() !== '' ? todo.date : todayStr
    if (taskDate === todayStr && todo.remindAt && !todo.reminded) {
      const pt = parseTime(todo.remindAt)
      if (pt) {
        const remindMs = new Date(year, month, date, pt.h, pt.m, 0, 0).getTime()
        if (nowTime >= remindMs) {
          console.log(`[DailyList] Reminder: id=${todo.id} "${todo.title}"`)
          const n = new Notification({ title: 'DailyList', body: `🔔 ${todo.title}` })
          n.on('click', () => { if (mainWindow) { mainWindow.show(); mainWindow.focus() } })
          n.show()
          todo.reminded = true
          changed = true
        }
      }
    }

    // Cross-day 24h reminder
    if (todo.endDate && !todo.reminded24h) {
      const edParts = todo.endDate.split('-').map(Number)
      if (edParts.length === 3) {
        const edH = todo.endTime ? parseTime(todo.endTime)?.h ?? 23 : 23
        const edM = todo.endTime ? parseTime(todo.endTime)?.m ?? 59 : 59
        const deadlineMs = new Date(edParts[0], edParts[1] - 1, edParts[2], edH, edM, 0, 0).getTime()
        const diffMs = deadlineMs - nowTime
        if (diffMs > 0 && diffMs <= 24 * 60 * 60 * 1000) {
          const hoursLeft = Math.round(diffMs / 3600000)
          console.log(`[DailyList] 24h reminder: id=${todo.id} "${todo.title}" ${hoursLeft}h left`)
          const n = new Notification({
            title: 'DailyList — 截止提醒',
            body: `「${todo.title}」还有 ${hoursLeft} 小时截止`,
          })
          n.on('click', () => { if (mainWindow) { mainWindow.show(); mainWindow.focus() } })
          n.show()
          todo.reminded24h = true
          changed = true
        }
      }
    }
  }

  if (changed) {
    saveTodos(todos)
    mainWindow?.webContents.send('todos:updated', todos)
  }
}

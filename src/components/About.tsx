import { useEffect, useState } from 'react'
import { useSettingsStore } from '../store/settingsStore'

interface Props {
  open: boolean
  onClose: () => void
}

export default function About({ open, onClose }: Props) {
  const [version, setVersion] = useState('')
  const [userDataPath, setUserDataPath] = useState('')

  useEffect(() => {
    if (!open) return
    window.electronAPI?.getVersion().then(setVersion)
    // userData not exposed; skip path display
  }, [open])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30" onClick={onClose}>
      <div
        className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 mx-4 max-w-sm w-full text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-lg font-bold" style={{ color: '#5db8db' }}>
          DailyList
        </h2>
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
          桌面待办 · 桌面宠物 · 提醒
        </p>
        {version && (
          <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-2">
            v{version}
          </p>
        )}
        <button
          onClick={onClose}
          className="mt-4 px-6 py-2 text-sm text-gray-500 dark:text-gray-400 border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700"
        >
          关闭
        </button>
      </div>
    </div>
  )
}

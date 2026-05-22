import { useEffect, useState } from 'react'
import { useSettingsStore } from '../store/settingsStore'
import { useTodoStore } from '../store/todoStore'
import About from './About'
import PetWorkshop from './pet/PetWorkshop'

export default function Settings() {
  const {
    nearDays,
    enableNotification,
    pauseReminders,
    darkMode,
    petConfig,
    petEnabled,
    petSize,
    loadSettings,
    updateSettings,
  } = useSettingsStore()
  const loadTodos = useTodoStore((s) => s.loadTodos)
  const importTodos = useTodoStore((s) => s.importTodos)

  const [autoLaunch, setAutoLaunch] = useState(false)
  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState('')
  const [showAbout, setShowAbout] = useState(false)
  const [showPetWorkshop, setShowPetWorkshop] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [importing, setImporting] = useState(false)
  const [importResult, setImportResult] = useState('')

  useEffect(() => {
    loadSettings()
    window.electronAPI?.getAutoLaunch().then(setAutoLaunch)
  }, [loadSettings])

  useEffect(() => {
    if (!window.electronAPI) return
    return window.electronAPI.onSettingsUpdated((s) => {
      if (typeof s.pauseReminders === 'boolean') {
        useSettingsStore.setState({ pauseReminders: s.pauseReminders, pauseUntil: s.pauseUntil ?? undefined })
      }
    })
  }, [updateSettings])

  const handleTestNotification = async () => {
    setTesting(true)
    setTestResult('')
    const result = await window.electronAPI?.sendTestNotification()
    setTestResult(result?.ok ? '通知已发送 — 请查看右下角' : '通知失败 — 请在系统设置中允许通知')
    setTimeout(() => setTestResult(''), 3000)
    setTimeout(() => setTesting(false), 1500)
  }

  const handleExport = async () => {
    setExporting(true)
    const result = await window.electronAPI?.exportTodos()
    setExporting(false)
    setImportResult(result?.ok ? '导出成功' : `导出失败: ${result?.error || ''}`)
    setTimeout(() => setImportResult(''), 3000)
  }

  const handleImport = async () => {
    setImporting(true)
    setImportResult('')
    const result = await window.electronAPI?.importTodos()
    setImporting(false)
    if (result?.ok && result.data) {
      importTodos(result.data)
      setImportResult(`导入成功 — ${(result.data as any[]).length} 条数据`)
    } else {
      setImportResult(`导入失败: ${result?.error || ''}`)
    }
    setTimeout(() => setImportResult(''), 4000)
  }

  if (!window.electronAPI) return null

  const toggleRow = (label: string, checked: boolean, onToggle: () => void) => (
    <div className="flex items-center justify-between py-2">
      <span className="text-sm text-gray-700 dark:text-gray-300">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={onToggle}
        className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${checked ? 'bg-blue-500' : 'bg-gray-300 dark:bg-gray-600'}`}
      >
        <span className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-[18px]' : 'translate-x-[3px]'}`} />
      </button>
    </div>
  )

  return (
    <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
      <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-3">设置</h3>

      <div className="flex items-center justify-between py-2">
        <span className="text-sm text-gray-700 dark:text-gray-300">近期天数</span>
        <select
          value={nearDays}
          onChange={(e) => updateSettings({ nearDays: Number(e.target.value) })}
          className="px-2 py-1 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 rounded-lg text-xs"
        >
          <option value={3}>3 天</option>
          <option value={7}>7 天</option>
          <option value={14}>14 天</option>
        </select>
      </div>

      <div className="flex items-center justify-between py-2">
        <span className="text-sm text-gray-700 dark:text-gray-300">深色模式</span>
        <button
          type="button"
          role="switch"
          aria-checked={darkMode}
          onClick={() => updateSettings({ darkMode: !darkMode })}
          className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${darkMode ? 'bg-blue-500' : 'bg-gray-300 dark:bg-gray-600'}`}
        >
          <span className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow transition-transform ${darkMode ? 'translate-x-[18px]' : 'translate-x-[3px]'}`} />
        </button>
      </div>

      {toggleRow('启用通知', enableNotification, () => updateSettings({ enableNotification: !enableNotification }))}
      {toggleRow('暂停提醒', pauseReminders, () => updateSettings({ pauseReminders: !pauseReminders }))}
      {!pauseReminders && (
        <button
          onClick={() => window.electronAPI?.pauseRemindersFor?.(60)}
          className="w-full py-1.5 text-xs text-orange-500 dark:text-orange-400 border border-orange-200 dark:border-orange-800 rounded-lg hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-colors"
        >
          暂停 1 小时
        </button>
      )}

      <div className="flex items-center justify-between py-2">
        <span className="text-sm text-gray-700 dark:text-gray-300">开机自启</span>
        <button
          type="button"
          role="switch"
          aria-checked={autoLaunch}
          onClick={async () => {
            const next = !autoLaunch
            setAutoLaunch(next)
            await window.electronAPI?.setAutoLaunch(next)
          }}
          className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${autoLaunch ? 'bg-blue-500' : 'bg-gray-300 dark:bg-gray-600'}`}
        >
          <span className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow transition-transform ${autoLaunch ? 'translate-x-[18px]' : 'translate-x-[3px]'}`} />
        </button>
      </div>

      {toggleRow('显示桌面宠物', petEnabled, () => {
        updateSettings({ petEnabled: !petEnabled })
        if (!petEnabled) { window.electronAPI?.showPet() } else { window.electronAPI?.hidePet() }
      })}

      {petEnabled && (
        <div className="flex items-center justify-between py-2">
          <span className="text-sm text-gray-700 dark:text-gray-300">宠物大小</span>
          <div className="flex rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden text-xs">
            {(['S', 'M'] as const).map((s) => (
              <button
                key={s}
                onClick={() => updateSettings({ petSize: s })}
                className={`px-3 py-1 transition-colors ${
                  petSize === s
                    ? 'bg-blue-500 text-white'
                    : 'bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      <button
        onClick={() => setShowPetWorkshop(!showPetWorkshop)}
        className="w-full py-2 text-xs text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 text-left"
      >
        {showPetWorkshop ? '宠物工坊 ▾' : '宠物工坊 ▸'}
      </button>
      {showPetWorkshop && (
        <PetWorkshop
          config={petConfig}
          onChange={(c) => updateSettings({ petConfig: c })}
        />
      )}

      <button
        onClick={handleTestNotification}
        disabled={testing}
        className="mt-2 w-full py-2 text-sm text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800 rounded-xl hover:bg-blue-50 dark:hover:bg-blue-950/30 transition-colors disabled:opacity-50"
      >
        {testing ? '发送中...' : '测试通知'}
      </button>
      {testResult && (
        <p className={`mt-1 text-xs text-center ${testResult.includes('fail') ? 'text-red-500' : 'text-green-500 dark:text-green-400'}`}>
          {testResult}
        </p>
      )}

      <div className="flex gap-2 mt-2">
        <button onClick={handleExport} disabled={exporting} className="flex-1 py-1.5 text-xs text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50">
          {exporting ? '导出中...' : '导出 JSON'}
        </button>
        <button onClick={handleImport} disabled={importing} className="flex-1 py-1.5 text-xs text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50">
          {importing ? '导入中...' : '导入 JSON'}
        </button>
      </div>
      {importResult && (
        <p className={`mt-1 text-xs text-center ${importResult.includes('fail') ? 'text-red-500' : 'text-green-500 dark:text-green-400'}`}>
          {importResult}
        </p>
      )}

      <button onClick={() => setShowAbout(true)} className="mt-2 w-full py-1.5 text-xs text-gray-400 dark:text-gray-500 border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800">
        关于
      </button>

      <p className="mt-3 text-xs text-gray-400 dark:text-gray-500 leading-relaxed">
        没有收到通知？请检查 Windows 设置 → 系统 → 通知 → 确保允许 &quot;DailyList&quot; 发送通知。
      </p>

      <About open={showAbout} onClose={() => setShowAbout(false)} />
    </div>
  )
}

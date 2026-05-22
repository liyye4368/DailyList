import { useState, useEffect, useCallback } from 'react'
import type { PetConfig } from '../../types'
import { DEFAULT_PET_CONFIG } from '../../types'
import PetCanvas from './PetCanvas'
import type { PetState } from './PetCanvas'

interface Props {
  config: PetConfig
  onChange: (config: PetConfig) => void
}

const PRESETS: { value: PetConfig['preset']; label: string; emoji: string }[] = [
  { value: 'blob', label: 'Blob', emoji: '🫧' },
  { value: 'cat', label: 'Cat', emoji: '🐱' },
  { value: 'chick', label: 'Chick', emoji: '🐤' },
]

const COLORS = [
  '#7dd3fc', '#f9a8d4', '#a7f3d0', '#fde68a',
  '#c4b5fd', '#fca5a5', '#fdba74', '#e5e7eb',
  '#93c5fd', '#6ee7b7', '#f472b6', '#fbbf24',
]

const ACCESSORIES: { value: PetConfig['accessory']; label: string }[] = [
  { value: 'none', label: '无' },
  { value: 'hat', label: '🎩 帽子' },
  { value: 'bow', label: '🎀 蝴蝶结' },
]

const STATE_BTNS: { value: PetState; label: string }[] = [
  { value: 'idle', label: '待机' },
  { value: 'alert', label: '提醒' },
  { value: 'happy', label: '开心' },
  { value: 'anxious', label: '焦急' },
  { value: 'angry', label: '生气' },
]

function randomPet(): PetConfig {
  const presets: PetConfig['preset'][] = ['blob', 'cat', 'chick']
  const accessories: PetConfig['accessory'][] = ['none', 'hat', 'bow']
  return {
    preset: presets[Math.floor(Math.random() * presets.length)],
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    blush: Math.random() > 0.3,
    accessory: accessories[Math.floor(Math.random() * accessories.length)],
  }
}

export default function PetWorkshop({ config, onChange }: Props) {
  const [draft, setDraft] = useState<PetConfig>(config)
  const [previewState, setPreviewState] = useState<PetState>('idle')
  const [previewSize, setPreviewSize] = useState<'S' | 'M'>('M')
  const [saved, setSaved] = useState(false)
  const [dirty, setDirty] = useState(false)

  useEffect(() => {
    setDraft(config)
    setDirty(false)
  }, [config])

  const handleChange = useCallback((patch: Partial<PetConfig>) => {
    setDraft((prev) => ({ ...prev, ...patch }))
    setDirty(true)
  }, [])

  const handleSave = useCallback(() => {
    onChange(draft)
    window.electronAPI?.syncPetConfig(draft)
    setDirty(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 800)
  }, [draft, onChange])

  const handleCancel = useCallback(() => {
    setDraft(config)
    setDirty(false)
  }, [config])

  const handleRandomize = useCallback(() => {
    const r = randomPet()
    setDraft(r)
    setDirty(true)
  }, [])

  const handleReset = useCallback(() => {
    setDraft({ ...DEFAULT_PET_CONFIG })
    setDirty(true)
  }, [])

  const presetColor = COLORS.includes(draft.color) ? draft.color : null

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-medium text-gray-600 dark:text-gray-400">宠物工坊</h4>
        {saved && (
          <span className="text-[10px] text-green-500 dark:text-green-400 animate-pulse">已保存</span>
        )}
      </div>

      {/* Live preview */}
      <div className="flex flex-col items-center bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4 border border-dashed border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-2 mb-2">
          <button
            onClick={() => setPreviewSize('S')}
            className={`text-[10px] px-2 py-0.5 rounded-full ${previewSize === 'S' ? 'bg-blue-500 text-white' : 'bg-gray-200 dark:bg-gray-600 text-gray-500'}`}
          >S</button>
          <button
            onClick={() => setPreviewSize('M')}
            className={`text-[10px] px-2 py-0.5 rounded-full ${previewSize === 'M' ? 'bg-blue-500 text-white' : 'bg-gray-200 dark:bg-gray-600 text-gray-500'}`}
          >M</button>
        </div>
        <PetCanvas config={draft} state={previewState} size={previewSize === 'S' ? 75 : 120} />
        {/* State buttons */}
        <div className="flex gap-1 mt-3 flex-wrap justify-center">
          {STATE_BTNS.map((s) => (
            <button
              key={s.value}
              onClick={() => setPreviewState(s.value)}
              className={`px-2 py-0.5 text-[10px] rounded-full transition-colors ${
                previewState === s.value
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-200 dark:bg-gray-600 text-gray-500 dark:text-gray-400 hover:bg-gray-300 dark:hover:bg-gray-500'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Preset selector */}
      <div>
        <label className="text-xs text-gray-500 dark:text-gray-400 mb-1.5 block">预设形态</label>
        <div className="flex rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden text-xs">
          {PRESETS.map((p) => (
            <button
              key={p.value}
              onClick={() => handleChange({ preset: p.value })}
              className={`flex-1 py-2 transition-colors ${
                draft.preset === p.value
                  ? 'bg-blue-500 text-white'
                  : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
              }`}
            >
              {p.emoji} {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Color picker */}
      <div>
        <label className="text-xs text-gray-500 dark:text-gray-400 mb-1.5 block">主色</label>
        <div className="flex gap-1.5 flex-wrap">
          {COLORS.map((color) => (
            <button
              key={color}
              onClick={() => handleChange({ color })}
              className={`w-7 h-7 rounded-full border-2 transition-all ${
                draft.color === color
                  ? 'border-gray-800 dark:border-gray-200 scale-110 shadow-md'
                  : 'border-transparent hover:scale-105'
              }`}
              style={{ backgroundColor: color }}
            />
          ))}
          <div className="relative">
            <input
              type="color"
              value={draft.color}
              onChange={(e) => handleChange({ color: e.target.value })}
              className="w-7 h-7 rounded-full cursor-pointer border border-gray-300 dark:border-gray-600 opacity-0 absolute inset-0"
            />
            <div
              className={`w-7 h-7 rounded-full border-2 transition-all ${presetColor ? 'border-transparent' : 'border-gray-800 dark:border-gray-200 scale-110 shadow-md'}`}
              style={{ background: presetColor ? 'conic-gradient(red,yellow,lime,cyan,blue,magenta,red)' : draft.color }}
            />
          </div>
        </div>
      </div>

      {/* Blush toggle */}
      <div className="flex items-center justify-between">
        <span className="text-xs text-gray-600 dark:text-gray-300">腮红</span>
        <button
          type="button"
          role="switch"
          aria-checked={draft.blush}
          onClick={() => handleChange({ blush: !draft.blush })}
          className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
            draft.blush ? 'bg-blue-500' : 'bg-gray-300 dark:bg-gray-600'
          }`}
        >
          <span
            className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow transition-transform ${
              draft.blush ? 'translate-x-[18px]' : 'translate-x-[3px]'
            }`}
          />
        </button>
      </div>

      {/* Accessory */}
      <div>
        <label className="text-xs text-gray-500 dark:text-gray-400 mb-1.5 block">配饰</label>
        <div className="flex rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden text-xs">
          {ACCESSORIES.map((a) => (
            <button
              key={a.value}
              onClick={() => handleChange({ accessory: a.value })}
              className={`flex-1 py-1.5 transition-colors ${
                draft.accessory === a.value
                  ? 'bg-blue-500 text-white'
                  : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
              }`}
            >
              {a.label}
            </button>
          ))}
        </div>
      </div>

      {/* Randomize & Reset */}
      <div className="flex gap-2">
        <button
          onClick={handleRandomize}
          className="flex-1 py-1.5 text-xs text-purple-500 dark:text-purple-400 border border-purple-200 dark:border-purple-800 rounded-lg hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-colors"
        >
          🎲 随机
        </button>
        <button
          onClick={handleReset}
          className="flex-1 py-1.5 text-xs text-gray-400 dark:text-gray-500 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800"
        >
          默认
        </button>
      </div>

      {/* Save / Cancel */}
      {dirty && (
        <div className="flex gap-2">
          <button
            onClick={handleSave}
            className="flex-1 py-2 text-xs font-medium text-white bg-blue-500 rounded-lg hover:bg-blue-600 transition-colors"
          >
            保存修改
          </button>
          <button
            onClick={handleCancel}
            className="flex-1 py-2 text-xs text-gray-500 dark:text-gray-400 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          >
            取消
          </button>
        </div>
      )}
    </div>
  )
}

import type { FilterState } from '../types'

interface Props {
  filter: FilterState
  onChange: (patch: Partial<FilterState>) => void
  onClear: () => void
}

export const DEFAULT_FILTER: FilterState = {
  keyword: '',
  dateFrom: null,
  dateTo: null,
  priority: null,
  status: 'active',
  tag: null,
}

const PRIORITY_OPTIONS = [
  { value: null, label: '全部' },
  { value: 0, label: '普通' },
  { value: 1, label: '重要' },
  { value: 2, label: '紧急' },
]

const STATUS_OPTIONS = [
  { value: 'active' as const, label: '未完成' },
  { value: 'all' as const, label: '全部' },
  { value: 'completed' as const, label: '已完成' },
]

export default function FilterBar({ filter, onChange, onClear }: Props) {
  const hasFilter =
    !!filter.keyword ||
    !!filter.tag ||
    !!filter.dateFrom ||
    !!filter.dateTo ||
    filter.priority !== null ||
    filter.status !== 'active'

  return (
    <div className="mb-4 space-y-2">
      <div className="flex gap-1.5 flex-wrap items-center">
        <input
          type="text"
          value={filter.keyword}
          onChange={(e) => onChange({ keyword: e.target.value })}
          placeholder="搜索..."
          className="flex-1 min-w-[120px] px-3 py-1.5 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 rounded-lg text-xs text-gray-700 dark:text-gray-200 placeholder:text-gray-400"
        />

        <select
          value={filter.status}
          onChange={(e) => onChange({ status: e.target.value as FilterState['status'] })}
          className="px-2 py-1.5 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 rounded-lg text-xs"
        >
          {STATUS_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>

        <select
          value={filter.priority === null ? 'null' : String(filter.priority)}
          onChange={(e) => onChange({ priority: e.target.value === 'null' ? null : Number(e.target.value) })}
          className="px-2 py-1.5 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 rounded-lg text-xs"
        >
          {PRIORITY_OPTIONS.map((o) => (
            <option key={String(o.value)} value={o.value === null ? 'null' : String(o.value)}>
              {o.label}
            </option>
          ))}
        </select>

        {hasFilter && (
          <button
            onClick={onClear}
            className="px-2 py-1.5 text-xs text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 border border-gray-200 dark:border-gray-700 rounded-lg"
          >
            清除
          </button>
        )}
      </div>

      <div className="flex gap-1.5 items-center text-xs">
        <span className="text-gray-400 dark:text-gray-500">从</span>
        <input
          type="date"
          value={filter.dateFrom || ''}
          onChange={(e) => onChange({ dateFrom: e.target.value || null })}
          className="px-2 py-1 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 rounded-lg"
        />
        <span className="text-gray-400 dark:text-gray-500">至</span>
        <input
          type="date"
          value={filter.dateTo || ''}
          onChange={(e) => onChange({ dateTo: e.target.value || null })}
          className="px-2 py-1 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 rounded-lg"
        />
      </div>
    </div>
  )
}

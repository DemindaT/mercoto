import type { ComparePriority } from '../../data/comparisonMatrix'
import { COMPARE_PRIORITY_OPTIONS } from '../../data/comparisonMatrix'

type Props = {
  priority: ComparePriority
  onPriorityChange: (p: ComparePriority) => void
}

export function ComparisonFilters({ priority, onPriorityChange }: Props) {
  return (
    <div className="matrix-controls rounded-xl border border-brand-gray-200 bg-white p-4 shadow-sm sm:p-5">
      <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-brand-gray-500">
        Sort priority
      </label>
      <div
        className="flex flex-wrap gap-1 rounded-full bg-slate-100 p-1"
        role="tablist"
        aria-label="Comparison priority"
      >
        {COMPARE_PRIORITY_OPTIONS.map((opt) => {
          const active = priority === opt.id
          return (
            <button
              key={opt.id}
              type="button"
              role="tab"
              aria-selected={active}
              className={`relative min-w-0 flex-1 overflow-hidden rounded-full px-2.5 py-2.5 text-xs font-semibold transition-all duration-200 ease-out sm:px-3 sm:text-sm ${
                active
                  ? 'bg-brand-primary text-white shadow-md'
                  : 'text-brand-gray-600 hover:bg-white/60 hover:text-brand-black'
              }`}
              onClick={() => onPriorityChange(opt.id)}
            >
              {opt.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

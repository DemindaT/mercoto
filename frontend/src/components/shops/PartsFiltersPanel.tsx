import { useEffect, useRef } from 'react'
import {
  PART_CATEGORIES,
  PART_CONDITIONS,
  PARTS_PRICE_MAX,
  PARTS_PRICE_STEP,
  formatPartsPriceLabel,
  getPartLocationOptions,
  type PartsFiltersState,
  type PartsSortOption,
} from '../../lib/partsFilters'

type Props = {
  open: boolean
  filters: PartsFiltersState
  onChange: (filters: PartsFiltersState) => void
  onClose: () => void
  onClear: () => void
  layout?: 'dropdown' | 'sidebar'
}

const SORT_OPTIONS: { id: PartsSortOption; label: string }[] = [
  { id: 'relevance', label: 'Relevance' },
  { id: 'price_low', label: 'Price: Low to high' },
  { id: 'price_high', label: 'Price: High to low' },
  { id: 'name', label: 'Name A–Z' },
]

const LOCATIONS = getPartLocationOptions()

function toggle<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((x) => x !== value) : [...list, value]
}

export function PartsFiltersPanel({
  open,
  filters,
  onChange,
  onClose,
  onClear,
  layout = 'dropdown',
}: Props) {
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (layout !== 'dropdown' || !open) return
    const onPointerDown = (e: MouseEvent) => {
      if (panelRef.current?.contains(e.target as Node)) return
      const trigger = document.getElementById('parts-filters-trigger')
      if (trigger?.contains(e.target as Node)) return
      onClose()
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('mousedown', onPointerDown)
    window.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose, layout])

  if (layout === 'dropdown' && !open) return null

  const minPercent = (filters.priceMin / PARTS_PRICE_MAX) * 100
  const maxPercent = (filters.priceMax / PARTS_PRICE_MAX) * 100

  const panelClass =
    layout === 'sidebar'
      ? 'parts-filters-sidebar'
      : 'absolute left-0 top-full z-50 mt-2 w-[min(calc(100vw-2rem),22rem)] origin-top-left animate-fade-in rounded-2xl border border-brand-gray-200 bg-white p-4 shadow-xl sm:p-5'

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-label="Product filters"
      className={panelClass}
    >
      <section className="border-b border-brand-gray-100 pb-4">
        <h3 className="mb-3 text-sm font-bold text-brand-black">Sort by</h3>
        <div className="flex flex-col gap-1.5">
          {SORT_OPTIONS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              onClick={() => onChange({ ...filters, sort: id })}
              className={`rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors ${
                filters.sort === id
                  ? 'bg-brand-primary/10 text-brand-primary'
                  : 'text-brand-gray-700 hover:bg-brand-gray-50'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      <section className="border-b border-brand-gray-100 py-4">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-sm font-bold text-brand-black">Price range</h3>
        </div>
        <p className="mb-3 text-xs text-brand-gray-500">
          {formatPartsPriceLabel(filters.priceMin)} –{' '}
          {filters.priceMax >= PARTS_PRICE_MAX
            ? `${formatPartsPriceLabel(PARTS_PRICE_MAX)}+`
            : formatPartsPriceLabel(filters.priceMax)}
        </p>
        <label className="mb-2 block text-[11px] font-semibold uppercase tracking-wide text-brand-gray-500">
          Minimum
        </label>
        <div className="filter-price-slider relative mb-4 px-1">
          <div
            className="pointer-events-none absolute top-1/2 left-1 right-1 h-1.5 -translate-y-1/2 rounded-full bg-brand-gray-200"
            aria-hidden
          />
          <div
            className="pointer-events-none absolute top-1/2 left-1 h-1.5 -translate-y-1/2 rounded-full bg-brand-primary/40"
            style={{ width: `calc(${minPercent}% - 4px)` }}
            aria-hidden
          />
          <input
            type="range"
            min={0}
            max={PARTS_PRICE_MAX}
            step={PARTS_PRICE_STEP}
            value={filters.priceMin}
            className="relative z-[1] w-full"
            aria-label="Minimum price"
            onChange={(e) => {
              const priceMin = Math.min(Number(e.target.value), filters.priceMax)
              onChange({ ...filters, priceMin })
            }}
          />
        </div>
        <label className="mb-2 block text-[11px] font-semibold uppercase tracking-wide text-brand-gray-500">
          Maximum
        </label>
        <div className="filter-price-slider relative px-1">
          <div
            className="pointer-events-none absolute top-1/2 left-1 right-1 h-1.5 -translate-y-1/2 rounded-full bg-brand-gray-200"
            aria-hidden
          />
          <div
            className="pointer-events-none absolute top-1/2 left-1 h-1.5 -translate-y-1/2 rounded-full bg-brand-primary"
            style={{ width: `calc(${maxPercent}% - 4px)` }}
            aria-hidden
          />
          <input
            type="range"
            min={0}
            max={PARTS_PRICE_MAX}
            step={PARTS_PRICE_STEP}
            value={filters.priceMax}
            className="relative z-[1] w-full"
            aria-label="Maximum price"
            onChange={(e) => {
              const priceMax = Math.max(Number(e.target.value), filters.priceMin)
              onChange({ ...filters, priceMax })
            }}
          />
        </div>
      </section>

      <section className="border-b border-brand-gray-100 py-4">
        <h3 className="mb-3 text-sm font-bold text-brand-black">Category</h3>
        <div className="flex flex-wrap gap-1.5">
          {PART_CATEGORIES.map((cat) => {
            const active = filters.categories.includes(cat)
            return (
              <button
                key={cat}
                type="button"
                className={`rounded-full border px-3 py-1.5 text-[11px] font-medium transition-colors ${
                  active
                    ? 'border-brand-primary bg-brand-primary text-white'
                    : 'border-brand-gray-200 bg-white text-brand-gray-700 hover:border-brand-primary'
                }`}
                onClick={() =>
                  onChange({ ...filters, categories: toggle(filters.categories, cat) })
                }
              >
                {cat}
              </button>
            )
          })}
        </div>
      </section>

      <section className="border-b border-brand-gray-100 py-4">
        <h3 className="mb-3 text-sm font-bold text-brand-black">Condition</h3>
        <div className="flex flex-wrap gap-1.5">
          {PART_CONDITIONS.map((cond) => {
            const active = filters.conditions.includes(cond)
            return (
              <button
                key={cond}
                type="button"
                className={`rounded-full border px-3 py-1.5 text-[11px] font-medium transition-colors ${
                  active
                    ? 'border-brand-primary bg-brand-primary text-white'
                    : 'border-brand-gray-200 bg-white text-brand-gray-700 hover:border-brand-primary'
                }`}
                onClick={() =>
                  onChange({ ...filters, conditions: toggle(filters.conditions, cond) })
                }
              >
                {cond}
              </button>
            )
          })}
        </div>
      </section>

      <section className="border-b border-brand-gray-100 py-4">
        <h3 className="mb-3 text-sm font-bold text-brand-black">Area</h3>
        <div className="flex flex-wrap gap-1.5">
          {LOCATIONS.map((loc) => {
            const active = filters.locations.includes(loc)
            return (
              <button
                key={loc}
                type="button"
                className={`rounded-full border px-3 py-1.5 text-[11px] font-medium transition-colors ${
                  active
                    ? 'border-brand-primary bg-brand-primary text-white'
                    : 'border-brand-gray-200 bg-white text-brand-gray-700 hover:border-brand-primary'
                }`}
                onClick={() =>
                  onChange({ ...filters, locations: toggle(filters.locations, loc) })
                }
              >
                {loc}
              </button>
            )
          })}
        </div>
      </section>

      <section className="pt-4">
        <label className="flex cursor-pointer items-center gap-2.5">
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-brand-gray-300 text-brand-primary"
            checked={filters.inStockOnly}
            onChange={(e) => onChange({ ...filters, inStockOnly: e.target.checked })}
          />
          <span className="text-sm font-medium text-brand-black">In stock only</span>
        </label>
      </section>

      <div className="mt-4 flex justify-end border-t border-brand-gray-100 pt-3">
        <button
          type="button"
          className="text-xs font-semibold text-brand-gray-500 hover:text-brand-primary"
          onClick={onClear}
        >
          Clear all
        </button>
      </div>
    </div>
  )
}

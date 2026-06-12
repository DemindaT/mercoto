import { useEffect, useRef } from 'react'
import {
  PRICE_RANGE_MAX,
  SERVICE_FILTER_TYPES,
  type SearchFiltersState,
  type SortOption,
} from '../../lib/searchFilters'
import { formatPrice } from '../../data/catalog'
import { HeartIcon, LocationIcon, StarIcon } from '../icons'

type Props = {
  open: boolean
  filters: SearchFiltersState
  onChange: (filters: SearchFiltersState) => void
  onClose: () => void
  onClear: () => void
}

const SORT_OPTIONS: {
  id: SortOption
  label: string
  Icon: typeof HeartIcon
  filledWhenActive?: boolean
}[] = [
  { id: 'best_match', label: 'Best match', Icon: HeartIcon, filledWhenActive: true },
  { id: 'nearest', label: 'Nearest', Icon: LocationIcon },
  { id: 'top_rated', label: 'Top rated', Icon: StarIcon },
]

function maxPriceLabel(max: number): string {
  if (max >= PRICE_RANGE_MAX) return `${formatPrice(PRICE_RANGE_MAX)}+`
  return `${formatPrice(max)}+`
}

export function SearchFiltersPanel({ open, filters, onChange, onClose, onClear }: Props) {
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: MouseEvent) => {
      if (panelRef.current?.contains(e.target as Node)) return
      const trigger = document.getElementById('search-filters-trigger')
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
  }, [open, onClose])

  if (!open) return null

  const toggleService = (type: string) => {
    const next = filters.serviceTypes.includes(type)
      ? filters.serviceTypes.filter((t) => t !== type)
      : [...filters.serviceTypes, type]
    onChange({ ...filters, serviceTypes: next })
  }

  const pricePercent = (filters.priceMax / PRICE_RANGE_MAX) * 100

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-label="Filters"
      className="absolute left-0 top-full z-50 mt-2 w-[min(calc(100vw-2rem),30rem)] origin-top-left animate-fade-in rounded-2xl border border-brand-gray-200 bg-white p-4 shadow-xl sm:p-5"
    >
      <section className="border-b border-brand-gray-100 pb-4">
        <h3 className="mb-3 text-sm font-bold text-brand-black">Sort by</h3>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">
          {SORT_OPTIONS.map(({ id, label, Icon, filledWhenActive }) => {
            const active = filters.sort === id
            return (
              <button
                key={id}
                type="button"
                onClick={() => onChange({ ...filters, sort: id })}
                className={`flex flex-col items-center justify-center gap-1.5 rounded-full border px-1.5 py-3 transition-colors ${
                  active
                    ? 'border-brand-primary bg-brand-primary/5 text-brand-primary'
                    : 'border-brand-gray-200 bg-white text-brand-black hover:border-brand-gray-300'
                }`}
              >
                <Icon
                  className={`h-5 w-5 ${
                    active && filledWhenActive
                      ? 'fill-brand-primary text-brand-primary'
                      : active && id === 'top_rated'
                        ? 'text-amber-400'
                        : active
                          ? 'text-brand-primary'
                          : ''
                  }`}
                />
                <span className={`text-[11px] font-semibold leading-tight sm:text-xs ${active ? 'text-brand-primary' : ''}`}>
                  {label}
                </span>
              </button>
            )
          })}
        </div>
      </section>

      <section className="border-b border-brand-gray-100 py-4">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-bold text-brand-black">Max price</h3>
          <span className="text-sm text-brand-gray-500">{maxPriceLabel(filters.priceMax)}</span>
        </div>
        <div className="filter-price-slider relative px-1">
          <div
            className="pointer-events-none absolute top-1/2 left-1 right-1 h-1.5 -translate-y-1/2 rounded-full bg-brand-gray-200"
            aria-hidden
          />
          <div
            className="pointer-events-none absolute top-1/2 left-1 h-1.5 -translate-y-1/2 rounded-full bg-brand-primary"
            style={{ width: `calc(${pricePercent}% - 4px)` }}
            aria-hidden
          />
          <input
            type="range"
            min={5000}
            max={PRICE_RANGE_MAX}
            step={1000}
            value={filters.priceMax}
            className="relative z-[1] w-full"
            aria-label="Maximum price"
            onChange={(e) =>
              onChange({ ...filters, priceMax: Number(e.target.value), priceMin: 0 })
            }
          />
        </div>
      </section>

      <section className="pt-4">
        <h3 className="mb-3 text-sm font-bold text-brand-black">Service type</h3>
        <div className="flex flex-wrap gap-1.5">
          {SERVICE_FILTER_TYPES.map((type) => {
            const active = filters.serviceTypes.includes(type)
            return (
              <button
                key={type}
                type="button"
                className={`rounded-full border px-3 py-1.5 text-[11px] font-medium transition-colors ${
                  active
                    ? 'border-brand-primary bg-brand-primary text-white'
                    : 'border-brand-gray-200 bg-white text-brand-gray-700 hover:border-brand-primary hover:text-brand-primary'
                }`}
                onClick={() => toggleService(type)}
              >
                {type}
              </button>
            )
          })}
        </div>
      </section>

      <div className="mt-3 flex justify-end border-t border-brand-gray-100 pt-3">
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

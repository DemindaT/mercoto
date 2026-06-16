import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { api } from '../api/client'
import type { BusinessSummary } from '../api/client'
import { Header } from '../components/layout/Header'
import { SearchFiltersPanel } from '../components/search/SearchFiltersPanel'
import { SearchVenueCard } from '../components/search/SearchVenueCard'
import {
  applySearchFilters,
  countActiveFilters,
  DEFAULT_SEARCH_FILTERS,
  type SearchFiltersState,
} from '../lib/searchFilters'
import { searchBusinesses } from '../data/catalog'
import { LoadingScreen } from '../components/ui/LoadingScreen'

export function SearchPage() {
  const [params] = useSearchParams()
  const q = params.get('q') ?? ''
  const location = params.get('location') ?? ''
  const category = params.get('category') ?? ''

  const [results, setResults] = useState<BusinessSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [filters, setFilters] = useState<SearchFiltersState>(DEFAULT_SEARCH_FILTERS)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    ;(async () => {
      try {
        const list = await api.businesses.list({ q, location, category })
        if (!cancelled) setResults(list)
      } catch {
        if (!cancelled) setResults(searchBusinesses({ q, location, category }))
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [q, location, category])

  const filtered = useMemo(() => applySearchFilters(results, filters), [results, filters])
  const activeFilterCount = countActiveFilters(filters)

  return (
    <div className="liquid-page flex min-h-screen flex-col">
      <Header showSearch />

      <div className="mx-auto w-full max-w-[1600px] flex-1 px-3 pb-4 pt-3 sm:px-6 sm:pb-5 sm:pt-4">
        <div className="relative mb-3 inline-block sm:mb-5">
          <button
            id="search-filters-trigger"
            type="button"
            className={`relative rounded-full px-3 py-1 text-xs font-medium transition-colors sm:px-4 sm:py-1.5 sm:text-sm ${
              filtersOpen
                ? 'bg-brand-black text-white'
                : 'glass glass-elevated text-brand-gray-700 hover:text-brand-primary'
            }`}
            onClick={() => setFiltersOpen((v) => !v)}
            aria-expanded={filtersOpen}
            aria-haspopup="dialog"
          >
            Filters
            {activeFilterCount > 0 && (
              <span
                className={`ml-1.5 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[10px] font-bold ${
                  filtersOpen ? 'bg-white text-brand-black' : 'bg-brand-primary text-white'
                }`}
              >
                {activeFilterCount}
              </span>
            )}
          </button>

          <SearchFiltersPanel
            open={filtersOpen}
            filters={filters}
            onChange={setFilters}
            onClose={() => setFiltersOpen(false)}
            onClear={() => setFilters(DEFAULT_SEARCH_FILTERS)}
          />
        </div>

        {loading ? (
          <LoadingScreen variant="consumer" inline fullScreen={false} />
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <p className="text-lg font-semibold text-brand-black">No venues found</p>
            <p className="mt-2 text-sm text-brand-gray-500">
              Try adjusting filters or search in a different area.
            </p>
            <button
              type="button"
              className="btn-primary mt-4"
              onClick={() => setFiltersOpen(true)}
            >
              Adjust filters
            </button>
          </div>
        ) : (
          <>
            <p className="mb-2 text-xs text-brand-gray-500 sm:mb-4 sm:text-sm">
              {filtered.length} venue{filtered.length !== 1 ? 's' : ''} near you
            </p>
            <div className="search-page-grid grid grid-cols-2 gap-2.5 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
              {filtered.map((b) => (
                <SearchVenueCard key={b.id} business={b} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

import { useMemo, useState } from 'react'
import { SPARE_PART_LISTINGS } from '../data/spareparts'
import { SearchIcon } from '../components/icons'
import { PageLayout } from '../components/layout/PageLayout'
import { BackLink } from '../components/ui/BackLink'
import { PartListingCard } from '../components/shops/PartListingCard'
import { PartsFiltersPanel } from '../components/shops/PartsFiltersPanel'
import {
  DEFAULT_PARTS_FILTERS,
  applyPartsFilters,
  countActivePartsFilters,
  type PartsFiltersState,
} from '../lib/partsFilters'

export function ShopsPage() {
  const [queryDraft, setQueryDraft] = useState('')
  const [appliedQuery, setAppliedQuery] = useState('')
  const [filters, setFilters] = useState<PartsFiltersState>(DEFAULT_PARTS_FILTERS)
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)

  const filtered = useMemo(
    () => applyPartsFilters(SPARE_PART_LISTINGS, filters, appliedQuery),
    [filters, appliedQuery],
  )

  const activeFilterCount = countActivePartsFilters(filters)

  const runSearch = () => {
    setAppliedQuery(queryDraft.trim())
    setMobileFiltersOpen(false)
  }

  const clearFilters = () => {
    setFilters(DEFAULT_PARTS_FILTERS)
  }

  return (
    <PageLayout>
      <div className="shops-page">
      <div className="border-b border-brand-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-3 pb-4 pt-4 sm:px-6 lg:px-8">
          <BackLink to="/" label="Home" />
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-brand-black sm:text-3xl">
            Find parts
          </h1>
          <p className="mt-1 text-sm text-brand-gray-500">
            {SPARE_PART_LISTINGS.length} items listed · tap an item for location & directions
          </p>

          <form
            className="shops-search-bar mt-4 max-w-2xl"
            onSubmit={(e) => {
              e.preventDefault()
              runSearch()
            }}
          >
            <SearchIcon
              className="shops-search-bar__icon pointer-events-none h-4 w-4 text-brand-gray-400"
              aria-hidden
            />
            <input
              type="search"
              placeholder="Search by part name, category, or area…"
              value={queryDraft}
              onChange={(e) => setQueryDraft(e.target.value)}
              className="shops-search-bar__input min-w-0 flex-1 border-none bg-transparent text-sm outline-none focus:ring-0"
            />
            <button type="submit" className="shops-search-bar__submit shrink-0">
              Search
            </button>
          </form>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-3 py-4 sm:px-6 sm:py-6 lg:px-8">
        <div className="shops-page__layout">
          <aside className="shops-page__filters hidden lg:block">
            <p className="mb-3 text-sm font-bold text-brand-black">Filters</p>
            <PartsFiltersPanel
              open
              layout="sidebar"
              filters={filters}
              onChange={setFilters}
              onClose={() => {}}
              onClear={clearFilters}
            />
          </aside>

          <div className="shops-page__main min-w-0">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-brand-gray-600">
                <span className="font-semibold text-brand-black">{filtered.length}</span> items
                {appliedQuery ? (
                  <>
                    {' '}
                    for &ldquo;<span className="font-medium">{appliedQuery}</span>&rdquo;
                  </>
                ) : null}
              </p>

              <button
                type="button"
                className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors lg:hidden ${
                  mobileFiltersOpen
                    ? 'bg-brand-black text-white'
                    : 'border border-brand-gray-200 bg-white hover:border-brand-primary'
                }`}
                onClick={() => setMobileFiltersOpen((v) => !v)}
                aria-expanded={mobileFiltersOpen}
              >
                Filters
                {activeFilterCount > 0 && (
                  <span
                    className={`ml-1.5 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[10px] font-bold ${
                      mobileFiltersOpen ? 'bg-white text-brand-black' : 'bg-brand-primary text-white'
                    }`}
                  >
                    {activeFilterCount}
                  </span>
                )}
              </button>
            </div>

            {mobileFiltersOpen && (
              <div className="mb-4 lg:hidden">
                <PartsFiltersPanel
                  open
                  layout="sidebar"
                  filters={filters}
                  onChange={setFilters}
                  onClose={() => setMobileFiltersOpen(false)}
                  onClear={clearFilters}
                />
              </div>
            )}

            {filtered.length === 0 ? (
              <div className="empty-state rounded-2xl border border-brand-gray-200 bg-white py-16">
                <p className="text-lg font-semibold text-brand-black">No items match</p>
                <p className="mt-2 text-sm text-brand-gray-500">
                  Try another search or adjust your filters.
                </p>
                <button
                  type="button"
                  className="btn-secondary mt-4"
                  onClick={() => {
                    setQueryDraft('')
                    setAppliedQuery('')
                    clearFilters()
                  }}
                >
                  Reset search & filters
                </button>
              </div>
            ) : (
              <div className="shops-page__grid">
                {filtered.map((part) => (
                  <PartListingCard key={part.id} part={part} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      </div>
    </PageLayout>
  )
}

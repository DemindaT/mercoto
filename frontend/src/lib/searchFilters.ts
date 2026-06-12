import type { BusinessSummary } from '../api/client'
import { getServicesForBusiness } from '../data/catalog'
export type SortOption = 'best_match' | 'nearest' | 'top_rated'

export const SERVICE_FILTER_TYPES = [
  'General Service',
  'Detailing & Wash',
  'Repairs',
  'Engine Tuning',
  'Modifications',
  'Tyres & Wheels',
  'Painting',
] as const

export type SearchFiltersState = {
  sort: SortOption
  priceMin: number
  priceMax: number
  serviceTypes: string[]
}

export const DEFAULT_SEARCH_FILTERS: SearchFiltersState = {
  sort: 'best_match',
  priceMin: 0,
  priceMax: 150000,
  serviceTypes: [],
}

export const PRICE_RANGE_MAX = 150000

export function getBusinessMinPrice(businessId: string): number {
  const prices = getServicesForBusiness(businessId).map((s) => s.price)
  return prices.length ? Math.min(...prices) : 0
}

function distanceScore(id: string): number {
  return (parseInt(id, 10) * 2.3 + 1.5) % 14
}

export function applySearchFilters(
  businesses: BusinessSummary[],
  filters: SearchFiltersState,
): BusinessSummary[] {
  let list = [...businesses]

  list = list.filter((b) => {
    const minPrice = getBusinessMinPrice(b.id)
    if (minPrice > filters.priceMax) return false
    if (filters.priceMin > 0 && minPrice < filters.priceMin) return false

    if (filters.serviceTypes.length > 0) {
      const cats = getServicesForBusiness(b.id).map((s) => s.category)
      if (!filters.serviceTypes.some((t) => cats.includes(t))) return false
    }
    return true
  })

  switch (filters.sort) {
    case 'top_rated':
      list.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount)
      break
    case 'nearest':
      list.sort((a, b) => {
        const da = distanceScore(a.id)
        const db = distanceScore(b.id)
        return da - db
      })
      break
    case 'best_match':
    default:
      list.sort((a, b) => b.rating * 100 + b.reviewCount - (a.rating * 100 + a.reviewCount))
      break
  }

  return list
}

export function countActiveFilters(filters: SearchFiltersState): number {
  let n = 0
  if (filters.sort !== 'best_match') n++
  if (filters.priceMin > 0 || filters.priceMax < PRICE_RANGE_MAX) n++
  if (filters.serviceTypes.length > 0) n += filters.serviceTypes.length
  return n
}

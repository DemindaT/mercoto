import type { SparePartListing } from '../data/spareparts'
import { SPARE_PART_SHOPS, getShopById } from '../data/spareparts'

export type PartsSortOption = 'relevance' | 'price_low' | 'price_high' | 'name'

export type PartsFiltersState = {
  sort: PartsSortOption
  priceMin: number
  priceMax: number
  categories: string[]
  conditions: Array<SparePartListing['condition']>
  inStockOnly: boolean
  locations: string[]
}

export const PARTS_PRICE_MAX = 200_000
export const PARTS_PRICE_STEP = 500

export const PART_CATEGORIES = [
  'Filters',
  'Brakes',
  'Engine',
  'Tyres',
  'Wheels',
  'Performance',
  'Lighting',
  'Accessories',
] as const

export const PART_CONDITIONS: Array<SparePartListing['condition']> = [
  'New',
  'Used',
  'Refurbished',
]

export const DEFAULT_PARTS_FILTERS: PartsFiltersState = {
  sort: 'relevance',
  priceMin: 0,
  priceMax: PARTS_PRICE_MAX,
  categories: [],
  conditions: [],
  inStockOnly: false,
  locations: [],
}

export function getPartLocationOptions(): string[] {
  return [...new Set(SPARE_PART_SHOPS.map((s) => s.location))].sort()
}

export function applyPartsFilters(
  listings: SparePartListing[],
  filters: PartsFiltersState,
  query: string,
): SparePartListing[] {
  const q = query.trim().toLowerCase()
  let list = listings.filter((p) => {
    const shop = getShopById(p.shopId)
    const location = shop?.location ?? ''

    if (q) {
      const hay = `${p.name} ${p.category} ${p.shopName} ${location} ${p.fits ?? ''}`.toLowerCase()
      if (!hay.includes(q)) return false
    }

    if (p.price < filters.priceMin || p.price > filters.priceMax) return false
    if (filters.categories.length > 0 && !filters.categories.includes(p.category)) return false
    if (filters.conditions.length > 0 && !filters.conditions.includes(p.condition)) return false
    if (filters.inStockOnly && !p.inStock) return false
    if (filters.locations.length > 0 && (!shop || !filters.locations.includes(shop.location))) {
      return false
    }

    return true
  })

  switch (filters.sort) {
    case 'price_low':
      list = [...list].sort((a, b) => a.price - b.price)
      break
    case 'price_high':
      list = [...list].sort((a, b) => b.price - a.price)
      break
    case 'name':
      list = [...list].sort((a, b) => a.name.localeCompare(b.name))
      break
    case 'relevance':
    default:
      break
  }

  return list
}

export function countActivePartsFilters(filters: PartsFiltersState): number {
  let n = 0
  if (filters.sort !== 'relevance') n++
  if (filters.priceMin > 0 || filters.priceMax < PARTS_PRICE_MAX) n++
  if (filters.categories.length > 0) n++
  if (filters.conditions.length > 0) n++
  if (filters.inStockOnly) n++
  if (filters.locations.length > 0) n++
  return n
}

export function formatPartsPriceLabel(lkr: number): string {
  return `LKR ${lkr.toLocaleString('en-LK')}`
}

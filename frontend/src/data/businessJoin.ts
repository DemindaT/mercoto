import { RECOMMENDED_BUSINESSES } from './home'

export const BUSINESS_JOIN_STEP_COUNT = 2
export const JOIN_REQUEST_MESSAGE_MAX = 100

export type JoinableBusiness = {
  id: string
  name: string
  location: string
  imageUrl: string
  rating: number
  reviewCount: number
}

export const JOINABLE_BUSINESSES: JoinableBusiness[] = RECOMMENDED_BUSINESSES.map((b) => ({
  id: b.id,
  name: b.name,
  location: b.location,
  imageUrl: b.imageUrl,
  rating: b.rating,
  reviewCount: b.reviewCount,
}))

export function searchJoinableBusinesses(query: string): JoinableBusiness[] {
  const q = query.trim().toLowerCase()
  if (!q) return JOINABLE_BUSINESSES
  return JOINABLE_BUSINESSES.filter(
    (b) =>
      b.name.toLowerCase().includes(q) ||
      b.location.toLowerCase().includes(q),
  )
}

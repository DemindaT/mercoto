import { getAccessToken, setStoredBusinesses } from './authSession'

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:5294/api'

type OwnedBusiness = { id: string; name: string; role: string }

let ownedCache: { businesses: OwnedBusiness[]; fetchedAt: number } | null = null
const CACHE_MS = 30_000

const BUSINESS_SCOPED_PATH =
  /^\/business\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})(?:\/|$)/i

export function invalidateOwnedBusinessCache(): void {
  ownedCache = null
}

export async function fetchOwnedBusinesses(force = false): Promise<OwnedBusiness[]> {
  if (!force && ownedCache && Date.now() - ownedCache.fetchedAt < CACHE_MS) {
    return ownedCache.businesses
  }

  const token = getAccessToken()
  if (!token) {
    throw requestError('Not authenticated', 401)
  }

  const res = await fetch(`${API_BASE}/business/my`, {
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
    },
  })

  if (!res.ok) {
    let detail = `API ${res.status}: /business/my`
    try {
      const body = (await res.json()) as { message?: string; Message?: string }
      detail = body.message ?? body.Message ?? detail
    } catch {
      /* ignore */
    }
    throw requestError(detail, res.status)
  }

  const businesses = (await res.json()) as OwnedBusiness[]
  ownedCache = { businesses, fetchedAt: Date.now() }
  setStoredBusinesses(businesses.map((b) => ({ id: b.id, name: b.name, role: b.role })))
  return businesses
}

export async function assertBusinessMembership(businessId: string): Promise<void> {
  const owned = await fetchOwnedBusinesses()
  if (!owned.some((b) => b.id === businessId)) {
    throw requestError('You do not have access to this business.', 403)
  }
}

function requestError(message: string, status: number): Error & { status: number } {
  const err = new Error(message) as Error & { status: number }
  err.status = status
  return err
}

export function extractBusinessIdFromPath(path: string): string | null {
  const match = path.match(BUSINESS_SCOPED_PATH)
  return match?.[1] ?? null
}

export function redirectToBusinessStores(): void {
  if (typeof window === 'undefined') return
  if (!window.location.pathname.startsWith('/business/dashboard')) return
  window.location.replace('/business/dashboard/stores')
}

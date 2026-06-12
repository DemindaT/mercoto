import { businessSignInPath } from './businessAuthRedirect'

/** Build login URL that returns the user to `path` after sign-in. */
export function loginPathWithRedirect(path: string): string {
  const pathname = path.split('?')[0] ?? path
  if (pathname === '/for-business') {
    return businessSignInPath()
  }
  return `/login?redirect=${encodeURIComponent(path)}`
}

export function bookPath(businessId: string, serviceIdOrIds?: string | string[]): string {
  if (Array.isArray(serviceIdOrIds) && serviceIdOrIds.length > 0) {
    return `/book/${businessId}?services=${serviceIdOrIds.join(',')}`
  }
  if (typeof serviceIdOrIds === 'string' && serviceIdOrIds) {
    return `/book/${businessId}?service=${serviceIdOrIds}`
  }
  return `/book/${businessId}`
}

export function quotePath(businessId?: string): string {
  if (businessId) return `/quote/new?business=${encodeURIComponent(businessId)}`
  return '/quote/new'
}

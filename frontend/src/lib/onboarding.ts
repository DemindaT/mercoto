/** Paths where a vehicle in the glovebox is required after sign-up. */
export function requiresVehicleOnboarding(redirectPath: string): boolean {
  const path = (redirectPath.split('?')[0] ?? '').toLowerCase()
  if (path.startsWith('/sell-parts')) return false
  if (path.startsWith('/for-business')) return false
  if (path.startsWith('/business/dashboard')) return false
  if (path.startsWith('/dashboard/my-listings') || path === '/my-listings') return false
  if (path.startsWith('/book/')) return true
  if (path.startsWith('/compare')) return true
  if (path.startsWith('/quote')) return true
  return false
}

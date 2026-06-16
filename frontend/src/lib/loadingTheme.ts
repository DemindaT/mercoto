/** Routes that use the dark business workspace theme (loader + page chrome). */
const BUSINESS_THEME_PREFIXES = ['/business/dashboard', '/for-business', '/garage']

export type LoadingVariant = 'consumer' | 'business'

export function isBusinessThemePath(pathname: string): boolean {
  return BUSINESS_THEME_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  )
}

export function getLoadingVariant(pathname: string): LoadingVariant {
  return isBusinessThemePath(pathname) ? 'business' : 'consumer'
}

export function applyDocumentTheme(pathname: string): void {
  if (typeof document === 'undefined') return
  document.documentElement.dataset.theme = isBusinessThemePath(pathname)
    ? 'business'
    : 'consumer'
}

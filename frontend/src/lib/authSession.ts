const ACCESS_TOKEN_KEY = 'mercoto_access_token'
const REFRESH_TOKEN_KEY = 'mercoto_refresh_token'
const ACCESS_TOKEN_EXPIRES_AT_KEY = 'mercoto_access_token_expires_at_utc'
const REFRESH_TOKEN_EXPIRES_AT_KEY = 'mercoto_refresh_token_expires_at_utc'
const BUSINESSES_KEY = 'mercoto_business_accounts'
const SETUP_REQUIRED_KEY = 'mercoto_business_setup_required'
const AUTH_SESSION_CLEARED_EVENT = 'mercoto-auth-session-cleared'

export type StoredBusinessAccount = {
  id: string
  name: string
  role: string
}

export function getAccessToken(): string | null {
  return localStorage.getItem(ACCESS_TOKEN_KEY)
}

export function getRefreshToken(): string | null {
  return localStorage.getItem(REFRESH_TOKEN_KEY)
}

export function getAccessTokenExpiresAtUtc(): string | null {
  return localStorage.getItem(ACCESS_TOKEN_EXPIRES_AT_KEY)
}

export function getRefreshTokenExpiresAtUtc(): string | null {
  return localStorage.getItem(REFRESH_TOKEN_EXPIRES_AT_KEY)
}

export function setAuthTokens(
  accessToken: string,
  refreshToken: string,
  accessTokenExpiresAtUtc?: string,
  refreshTokenExpiresAtUtc?: string,
): void {
  localStorage.setItem(ACCESS_TOKEN_KEY, accessToken)
  localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken)
  if (accessTokenExpiresAtUtc) {
    localStorage.setItem(ACCESS_TOKEN_EXPIRES_AT_KEY, accessTokenExpiresAtUtc)
  }
  if (refreshTokenExpiresAtUtc) {
    localStorage.setItem(REFRESH_TOKEN_EXPIRES_AT_KEY, refreshTokenExpiresAtUtc)
  }
}

export function clearAuthTokens(): void {
  localStorage.removeItem(ACCESS_TOKEN_KEY)
  localStorage.removeItem(REFRESH_TOKEN_KEY)
  localStorage.removeItem(ACCESS_TOKEN_EXPIRES_AT_KEY)
  localStorage.removeItem(REFRESH_TOKEN_EXPIRES_AT_KEY)
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(AUTH_SESSION_CLEARED_EVENT))
  }
}

export function isTokenExpired(expiresAtUtc: string | null): boolean {
  if (!expiresAtUtc) return false
  const expiresAtMs = new Date(expiresAtUtc).getTime()
  if (!Number.isFinite(expiresAtMs)) return false
  return Date.now() >= expiresAtMs
}

export function onAuthSessionCleared(listener: () => void): () => void {
  if (typeof window === 'undefined') return () => undefined
  window.addEventListener(AUTH_SESSION_CLEARED_EVENT, listener)
  return () => window.removeEventListener(AUTH_SESSION_CLEARED_EVENT, listener)
}

export function getStoredBusinesses(): StoredBusinessAccount[] {
  try {
    const raw = localStorage.getItem(BUSINESSES_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as StoredBusinessAccount[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function setStoredBusinesses(businesses: StoredBusinessAccount[]): void {
  localStorage.setItem(BUSINESSES_KEY, JSON.stringify(businesses))
}

export function clearStoredBusinesses(): void {
  localStorage.removeItem(BUSINESSES_KEY)
  localStorage.removeItem(SETUP_REQUIRED_KEY)
}

/** Persisted from the auth response: true while the account has no real store yet. */
export function setBusinessSetupRequired(required: boolean): void {
  localStorage.setItem(SETUP_REQUIRED_KEY, required ? '1' : '0')
}

export function isBusinessSetupRequired(): boolean {
  return localStorage.getItem(SETUP_REQUIRED_KEY) === '1'
}

import type { AuthResponse } from '../api/client'
import { BUSINESS_DASHBOARD_PATH } from '../data/business'
import { FOR_BUSINESS_CHOOSE_PATH, FOR_BUSINESS_SETUP_PATH } from './businessAccount'
import {
  getStoredBusinesses,
  isBusinessSetupRequired,
  type StoredBusinessAccount,
} from './authSession'

type AuthRedirectInput = Pick<AuthResponse, 'requiresBusinessSetup' | 'businesses'>

export function isBusinessAuthRedirect(redirect: string): boolean {
  const path = redirect.split('?')[0] ?? ''
  return path.startsWith('/for-business') || path.startsWith('/business/dashboard')
}

/** Login URL for the business landing "Sign in" action. */
export function businessSignInPath(): string {
  return `/login?redirect=${encodeURIComponent(BUSINESS_DASHBOARD_PATH)}`
}

/** Partner onboarding entry from "Get started" on the business home page. */
export function businessGetStartedPath(): string {
  return '/for-business/signup'
}

export function resolvePostAuthRedirect(
  redirect: string,
  auth: AuthRedirectInput,
): string {
  const hasStore = auth.businesses.length > 0 && !auth.requiresBusinessSetup

  if (isBusinessAuthRedirect(redirect)) {
    // Existing account with a store goes straight to the dashboard;
    // everyone else picks "create new shop" or "join existing store" first.
    return hasStore ? BUSINESS_DASHBOARD_PATH : FOR_BUSINESS_CHOOSE_PATH
  }

  if (hasStore && redirect.startsWith(FOR_BUSINESS_SETUP_PATH)) {
    return BUSINESS_DASHBOARD_PATH
  }

  return redirect
}

/** Resolve redirect when session is restored without a fresh auth payload. */
export function resolvePostAuthRedirectFromSession(redirect: string): string {
  const businesses: StoredBusinessAccount[] = getStoredBusinesses()
  return resolvePostAuthRedirect(redirect, {
    businesses,
    requiresBusinessSetup: businesses.length === 0 || isBusinessSetupRequired(),
  })
}

import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { fetchOwnedBusinesses } from '../lib/businessAccess'
import { BUSINESS_DASHBOARD_PATH } from '../data/business'

type GuardState = {
  checking: boolean
  allowed: boolean
}

/**
 * Ensures the current user is a member of the business referenced in the URL.
 * Redirects to the stores list when access is denied.
 */
export function useBusinessTenantGuard(businessId: string | undefined): GuardState {
  const navigate = useNavigate()
  const [state, setState] = useState<GuardState>({ checking: true, allowed: false })

  useEffect(() => {
    if (!businessId) {
      setState({ checking: false, allowed: false })
      return
    }

    let cancelled = false

    const verify = async () => {
      setState({ checking: true, allowed: false })

      try {
        const owned = await fetchOwnedBusinesses(true)
        const allowed = owned.some((b) => b.id === businessId)
        if (cancelled) return

        if (!allowed) {
          navigate(`${BUSINESS_DASHBOARD_PATH}/stores`, { replace: true })
          setState({ checking: false, allowed: false })
          return
        }

        setState({ checking: false, allowed: true })
      } catch {
        if (!cancelled) {
          navigate(`${BUSINESS_DASHBOARD_PATH}/stores`, { replace: true })
          setState({ checking: false, allowed: false })
        }
      }
    }

    void verify()
    return () => {
      cancelled = true
    }
  }, [businessId, navigate])

  return state
}

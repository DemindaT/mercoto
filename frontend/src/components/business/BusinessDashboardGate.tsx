import { useEffect, useState } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import { useBusinessSetup } from '../../context/BusinessSetupContext'
import { fetchOwnedBusinesses } from '../../lib/businessAccess'
import { getStoredBusinesses, isBusinessSetupRequired } from '../../lib/authSession'
import { FOR_BUSINESS_CHOOSE_PATH } from '../../lib/businessAccount'
import { useRequireAuth } from '../../hooks/useRequireAuth'
import { LoadingScreen } from '../ui/LoadingScreen'

export function BusinessDashboardGate() {
  const navigate = useNavigate()
  const { ready } = useRequireAuth('/business/dashboard')
  const { setupComplete } = useBusinessSetup()
  const [membershipReady, setMembershipReady] = useState(false)
  const hasConfiguredStore = getStoredBusinesses().length > 0 && !isBusinessSetupRequired()
  const canAccessDashboard = setupComplete || hasConfiguredStore

  useEffect(() => {
    if (!ready) return

    let cancelled = false
    void fetchOwnedBusinesses(true)
      .then(() => {
        if (!cancelled) setMembershipReady(true)
      })
      .catch(() => {
        if (!cancelled) setMembershipReady(true)
      })

    return () => {
      cancelled = true
    }
  }, [ready])

  useEffect(() => {
    if (ready && membershipReady && !canAccessDashboard) {
      navigate(FOR_BUSINESS_CHOOSE_PATH, { replace: true })
    }
  }, [ready, membershipReady, canAccessDashboard, navigate])

  if (!ready || !membershipReady || !canAccessDashboard) {
    return <LoadingScreen variant="business" />
  }

  return <Outlet />
}

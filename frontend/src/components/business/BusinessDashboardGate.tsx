import { useEffect } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import { useBusinessSetup } from '../../context/BusinessSetupContext'
import { getStoredBusinesses, isBusinessSetupRequired } from '../../lib/authSession'
import { FOR_BUSINESS_CHOOSE_PATH } from '../../lib/businessAccount'
import { useRequireAuth } from '../../hooks/useRequireAuth'

export function BusinessDashboardGate() {
  const navigate = useNavigate()
  const { ready } = useRequireAuth('/business/dashboard')
  const { setupComplete } = useBusinessSetup()
  const hasConfiguredStore = getStoredBusinesses().length > 0 && !isBusinessSetupRequired()
  const canAccessDashboard = setupComplete || hasConfiguredStore

  useEffect(() => {
    if (ready && !canAccessDashboard) {
      navigate(FOR_BUSINESS_CHOOSE_PATH, { replace: true })
    }
  }, [ready, canAccessDashboard, navigate])

  if (!ready || !canAccessDashboard) {
    return (
      <div className="business-theme flex min-h-screen items-center justify-center bg-[var(--biz-bg)] text-sm text-[var(--biz-muted)]">
        Loading…
      </div>
    )
  }

  return <Outlet />
}

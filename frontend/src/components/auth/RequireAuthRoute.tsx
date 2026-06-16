import { Outlet, useLocation } from 'react-router-dom'
import { useRequireAuth } from '../../hooks/useRequireAuth'
import { getLoadingVariant } from '../../lib/loadingTheme'
import { LoadingScreen } from '../ui/LoadingScreen'

export function RequireAuthRoute() {
  const { pathname } = useLocation()
  const { ready } = useRequireAuth()

  if (!ready) {
    return <LoadingScreen variant={getLoadingVariant(pathname)} />
  }

  return <Outlet />
}

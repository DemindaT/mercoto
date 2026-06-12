import { Outlet } from 'react-router-dom'
import { useRequireAuth } from '../../hooks/useRequireAuth'

export function RequireAuthRoute() {
  const { ready } = useRequireAuth()

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-brand-gray-500">
        Loading…
      </div>
    )
  }

  return <Outlet />
}

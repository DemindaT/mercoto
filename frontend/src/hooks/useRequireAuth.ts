import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { loginPathWithRedirect } from '../lib/auth'

/**
 * Redirects unauthenticated users to login. Returns `ready` when the user may see protected content.
 */
export function useRequireAuth(redirectPath?: string) {
  const { isAuthenticated, authHydrated } = useApp()
  const navigate = useNavigate()
  const location = useLocation()
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!authHydrated) {
      setReady(false)
      return
    }
    if (isAuthenticated) {
      setReady(true)
      return
    }
    setReady(false)
    const target = redirectPath ?? `${location.pathname}${location.search}`
    navigate(loginPathWithRedirect(target), { replace: true })
  }, [isAuthenticated, authHydrated, navigate, redirectPath, location.pathname, location.search])

  return { ready: ready && isAuthenticated && authHydrated, isAuthenticated }
}

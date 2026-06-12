import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { loginPathWithRedirect } from '../lib/auth'

/** Redirect to login before posting or managing sell-parts listings. */
export function useSellPartsAuth() {
  const { isAuthenticated } = useApp()
  const navigate = useNavigate()

  const requireAuth = useCallback(
    (redirectPath: string, action: () => void) => {
      if (!isAuthenticated) {
        navigate(loginPathWithRedirect(redirectPath), { replace: false })
        return false
      }
      action()
      return true
    },
    [isAuthenticated, navigate],
  )

  return { isAuthenticated, requireAuth }
}

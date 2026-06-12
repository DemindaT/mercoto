import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { bookPath, loginPathWithRedirect } from '../lib/auth'

/** Navigate to booking when logged in; otherwise send to login with return URL. */
export function useBookNavigation() {
  const navigate = useNavigate()
  const { isAuthenticated } = useApp()

  return useCallback(
    (businessId: string, serviceId?: string) => {
      const path = bookPath(businessId, serviceId)
      if (!isAuthenticated) {
        navigate(loginPathWithRedirect(path))
        return
      }
      navigate(path)
    },
    [isAuthenticated, navigate],
  )
}

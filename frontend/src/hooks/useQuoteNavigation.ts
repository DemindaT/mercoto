import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { loginPathWithRedirect, quotePath } from '../lib/auth'

/** Navigate to quotation request; login first if needed. */
export function useQuoteNavigation() {
  const navigate = useNavigate()
  const { isAuthenticated } = useApp()

  return useCallback(
    (businessId?: string) => {
      const path = quotePath(businessId)
      if (!isAuthenticated) {
        navigate(loginPathWithRedirect(path))
        return
      }
      navigate(path)
    },
    [isAuthenticated, navigate],
  )
}

import { useEffect, useState } from 'react'
import { api } from '../api/client'
import { getStoredBusinesses, setStoredBusinesses } from '../lib/authSession'

/** Resolves the authenticated user's primary business id for cloud media uploads. */
export function useOwnedBusinessId(): string | undefined {
  const [businessId, setBusinessId] = useState<string | undefined>(() => {
    return getStoredBusinesses()[0]?.id
  })

  useEffect(() => {
    let cancelled = false
    const stored = getStoredBusinesses()[0]?.id
    if (stored) {
      setBusinessId(stored)
      return
    }

    void (async () => {
      try {
        const owned = await api.business.my()
        if (cancelled || owned.length === 0) return
        setStoredBusinesses(
          owned.map((item) => ({
            id: item.id,
            name: item.name,
            role: item.role,
          })),
        )
        setBusinessId(owned[0]!.id)
      } catch {
        /* not signed in or no business yet */
      }
    })()

    return () => {
      cancelled = true
    }
  }, [])

  return businessId
}

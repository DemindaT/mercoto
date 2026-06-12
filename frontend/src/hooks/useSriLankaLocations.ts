import { useEffect, useState } from 'react'
import {
  SRI_LANKA_LOCATIONS_STATIC,
  fetchSriLankaLocations,
  type SriLankaLocationMap,
} from '../data/sriLankaLocations'

export function useSriLankaLocations() {
  const [map, setMap] = useState<SriLankaLocationMap>(SRI_LANKA_LOCATIONS_STATIC)
  const [loading, setLoading] = useState(true)
  const [source, setSource] = useState<'static' | 'web'>('static')

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      const data = await fetchSriLankaLocations()
      if (!cancelled) {
        setMap(data)
        setSource(
          JSON.stringify(data) !== JSON.stringify(SRI_LANKA_LOCATIONS_STATIC) ? 'web' : 'static',
        )
        setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  return { map, loading, source }
}

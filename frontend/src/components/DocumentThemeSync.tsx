import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { applyDocumentTheme } from '../lib/loadingTheme'

/** Keeps `html[data-theme]` in sync with the active route (boot splash + body background). */
export function DocumentThemeSync() {
  const { pathname } = useLocation()

  useEffect(() => {
    applyDocumentTheme(pathname)
  }, [pathname])

  return null
}

import { useEffect, useRef, useState } from 'react'
import { GoogleLogin, type CredentialResponse } from '@react-oauth/google'

type Props = {
  onSuccess: (idToken: string) => void | Promise<void>
  onError?: (message: string) => void
  disabled?: boolean
  /** Stretch the Google button to match full-width CTAs (e.g. on for-business signup). */
  fullWidth?: boolean
}

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID ?? ''
/** Google Identity Services caps rendered button width at 400px. */
const GOOGLE_BUTTON_MAX_WIDTH = 400

export function GoogleSignInButton({ onSuccess, onError, disabled, fullWidth = false }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const [buttonWidth, setButtonWidth] = useState(fullWidth ? GOOGLE_BUTTON_MAX_WIDTH : 360)

  useEffect(() => {
    if (!fullWidth || !wrapRef.current) return

    const el = wrapRef.current
    const updateWidth = () => {
      const next = Math.floor(el.getBoundingClientRect().width)
      if (next > 0) {
        setButtonWidth(Math.min(next, GOOGLE_BUTTON_MAX_WIDTH))
      }
    }

    updateWidth()
    const observer = new ResizeObserver(updateWidth)
    observer.observe(el)
    return () => observer.disconnect()
  }, [fullWidth])
  if (!GOOGLE_CLIENT_ID) {
    return (
      <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
        Google sign-in is not configured. Set <code>VITE_GOOGLE_CLIENT_ID</code> in{' '}
        <code>frontend/.env.development</code> and add the same client ID to{' '}
        <code>backend/appsettings.Development.json</code> under <code>GoogleAuth:ClientId</code>.
      </div>
    )
  }

  const handleSuccess = async (response: CredentialResponse) => {
    if (!response.credential) {
      onError?.('Google did not return a sign-in token.')
      return
    }

    try {
      await onSuccess(response.credential)
    } catch (err) {
      console.error('[GoogleSignIn] Failed to complete sign-in handoff:', err)
      const message =
        err instanceof Error ? err.message : 'Google sign-in failed. Please try again.'
      onError?.(message)
    }
  }

  return (
    <div
      ref={wrapRef}
      className={`google-signin-wrap ${fullWidth ? 'google-signin-wrap--cta' : ''} ${disabled ? 'pointer-events-none opacity-60' : ''}`}
      aria-disabled={disabled}
    >
      <GoogleLogin
        onSuccess={handleSuccess}
        onError={() => onError?.('Google sign-in was cancelled or failed.')}
        text="continue_with"
        shape="pill"
        size="large"
        width={String(buttonWidth)}
        useOneTap={false}
        containerProps={
          fullWidth
            ? {
                className: 'google-signin-wrap__inner',
                style: { width: '100%', height: 40 },
              }
            : undefined
        }
      />
    </div>
  )
}

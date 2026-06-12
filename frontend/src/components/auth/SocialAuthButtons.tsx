import { GoogleSignInButton } from './GoogleSignInButton'

type Props = {
  onGoogleSuccess: (idToken: string) => void | Promise<void>
  onGoogleError?: (message: string) => void
  disabled?: boolean
}

export function SocialAuthButtons({ onGoogleSuccess, onGoogleError, disabled }: Props) {
  return (
    <div className="grid gap-3">
      <GoogleSignInButton
        onSuccess={onGoogleSuccess}
        onError={onGoogleError}
        disabled={disabled}
      />
    </div>
  )
}

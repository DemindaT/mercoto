import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { GoogleSignInButton } from '../components/auth/GoogleSignInButton'
import { Logo } from '../components/icons'
import { useApp } from '../context/AppContext'
import {
  resolvePostAuthRedirect,
  resolvePostAuthRedirectFromSession,
} from '../lib/businessAuthRedirect'
import { requiresVehicleOnboarding } from '../lib/onboarding'

const AUTH_IMAGE =
  'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1400&q=80'

type Step = 'landing' | 'phone' | 'otp'

export function OtpLoginPage() {
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [step, setStep] = useState<Step>('landing')
  const [error, setError] = useState('')
  const [socialPending, setSocialPending] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const {
    sendOtp,
    verifyOtp,
    loginWithGoogle,
    vehicles,
    onboardingComplete,
    user,
    isAuthenticated,
    authHydrated,
  } = useApp()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const redirect = params.get('redirect') ?? '/dashboard'

  useEffect(() => {
    if (authHydrated && isAuthenticated) {
      navigate(resolvePostAuthRedirectFromSession(redirect), { replace: true })
    }
  }, [authHydrated, isAuthenticated, navigate, redirect])

  const afterAuth = (target = redirect) => {
    const needsVehicle =
      requiresVehicleOnboarding(target) && !onboardingComplete && vehicles.length === 0
    if (needsVehicle) {
      navigate(`/onboarding?redirect=${encodeURIComponent(target)}`)
      return
    }
    navigate(target)
  }

  const handleGoogleSuccess = async (idToken: string) => {
    setError('')
    setGoogleLoading(true)
    try {
      const auth = await loginWithGoogle(idToken)
      afterAuth(resolvePostAuthRedirect(redirect, auth))
    } catch (err) {
      console.error('[OtpLoginPage] Google sign-in failed:', err)
      setError(err instanceof Error ? err.message : 'Google sign-in failed.')
    } finally {
      setGoogleLoading(false)
    }
  }

  const handleSendOtp = (e: FormEvent) => {
    e.preventDefault()
    setError('')
    if (!phone.trim()) {
      setError('Please enter your mobile number for service updates.')
      return
    }
    sendOtp(phone)
    setStep('otp')
  }

  const handleVerify = (e: FormEvent) => {
    e.preventDefault()
    setError('')
    if (otp.length !== 6) {
      setError('Enter the 6-digit SMS code.')
      return
    }
    if (!verifyOtp(phone, otp)) {
      setError(
        socialPending
          ? 'Invalid code. Demo: use any 6 digits.'
          : 'Please continue with Google sign-in before OTP verification.',
      )
      return
    }
    afterAuth()
  }

  const title =
    step === 'landing'
      ? 'Login / Register'
      : step === 'phone'
        ? 'Verify your mobile'
        : 'Enter 6-digit code'

  const subtitle =
    step === 'landing'
      ? 'Continue with Google, then verify your phone. Or sign in with SMS OTP.'
      : step === 'phone'
        ? 'Even with social login, we need your mobile number for appointment SMS and service updates.'
        : `Code sent to ${phone}. Demo: enter any 6 digits.`

  return (
    <div className="liquid-page flex min-h-screen">
      <div className="flex w-full flex-col lg:w-[52%]">
        <div className="flex items-center justify-between px-6 py-4 sm:px-10">
          <Link to="/">
            <Logo />
          </Link>
          <Link to="/" className="text-sm text-brand-gray-500 hover:text-brand-primary">
            Back to home
          </Link>
        </div>

        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 pb-10 sm:px-10">
          <h1 className="text-2xl font-bold tracking-tight text-brand-black sm:text-3xl">{title}</h1>
          <p className="mt-2 text-sm text-brand-gray-500">{subtitle}</p>

          {step === 'landing' && (
            <div className="mt-8 space-y-3">
              <GoogleSignInButton
                onSuccess={handleGoogleSuccess}
                onError={setError}
                disabled={googleLoading}
              />
            </div>
          )}

          {step === 'phone' && (
            <form className="mt-8 space-y-4" onSubmit={handleSendOtp}>
              {socialPending && user && (
                <div className="rounded-lg border border-brand-primary/20 bg-brand-primary/5 p-3 text-sm">
                  <p className="font-medium text-brand-black">
                    {user.firstName} {user.lastName}
                  </p>
                  <p className="text-brand-gray-600">{user.email}</p>
                </div>
              )}
              <div>
                <label className="mb-1 block text-xs font-medium text-brand-gray-600" htmlFor="phone">
                  Mobile number
                </label>
                <input
                  id="phone"
                  type="tel"
                  className="input-field"
                  placeholder="+94 77 123 4567"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              {error && <p className="text-sm text-error">{error}</p>}
              <button type="submit" className="btn-primary w-full py-3">
                Send 6-digit OTP
              </button>
              <button
                type="button"
                className="w-full text-sm text-brand-gray-500 hover:text-brand-primary"
                onClick={() => {
                  setStep('landing')
                  setSocialPending(false)
                }}
              >
                Back
              </button>
            </form>
          )}

          {step === 'otp' && (
            <form className="mt-8 space-y-4" onSubmit={handleVerify}>
              <div>
                <label className="mb-1 block text-xs font-medium text-brand-gray-600" htmlFor="otp">
                  One-time password
                </label>
                <input
                  id="otp"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  className="input-field text-center text-lg tracking-[0.3em]"
                  placeholder="••••••"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                />
              </div>
              {error && <p className="text-sm text-error">{error}</p>}
              <button type="submit" className="btn-primary w-full py-3">
                Verify & continue
              </button>
              <button
                type="button"
                className="w-full text-sm text-brand-gray-500 hover:text-brand-primary"
                onClick={() => setStep('phone')}
              >
                Change number
              </button>
            </form>
          )}

          <p className="mt-6 text-center text-sm text-brand-gray-600">
            <Link
              to={
                redirect !== '/dashboard'
                  ? `/login/email?redirect=${encodeURIComponent(redirect)}`
                  : '/login/email'
              }
              className="font-semibold text-brand-primary hover:underline"
            >
              Email login
            </Link>
            {' · '}
            <Link to="/signup" className="font-semibold text-brand-primary hover:underline">
              Sign up
            </Link>
          </p>
        </div>
      </div>

      <div className="relative hidden overflow-hidden lg:block lg:w-[48%]">
        <img alt="" className="absolute inset-0 h-full w-full object-cover" src={AUTH_IMAGE} />
        <div className="absolute inset-0 bg-gradient-to-br from-brand-primary/75 to-brand-primary/30" />
        <div className="relative flex h-full flex-col justify-end p-12 text-white">
          <p className="text-xs font-semibold uppercase tracking-widest text-white/70">Mercoto</p>
          <h2 className="mt-2 max-w-md text-2xl font-bold leading-snug">
            Social login, verified phone, and your digital glovebox — built for the full workshop
            journey.
          </h2>
        </div>
      </div>
    </div>
  )
}

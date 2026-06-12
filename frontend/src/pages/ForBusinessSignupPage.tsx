import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { GoogleSignInButton } from '../components/auth/GoogleSignInButton'
import { BusinessLandingNav } from '../components/for-business/BusinessLandingNav'
import { Footer } from '../components/layout/Footer'
import { useApp } from '../context/AppContext'
import { useBusinessSetup } from '../context/BusinessSetupContext'
import {
  resolvePostAuthRedirect,
  resolvePostAuthRedirectFromSession,
} from '../lib/businessAuthRedirect'
import {
  FOR_BUSINESS_CHOOSE_PATH,
  FOR_BUSINESS_SETUP_PATH,
} from '../lib/businessAccount'

type Step = 'landing' | 'phone' | 'otp'

export function ForBusinessSignupPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const postAuthPath = params.get('redirect') ?? FOR_BUSINESS_SETUP_PATH
  const { loginWithGoogle, sendOtp, verifyOtp, user, authHydrated, isAuthenticated } = useApp()
  const { resetSetupProgress } = useBusinessSetup()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [step, setStep] = useState<Step>('landing')
  const [socialPending, setSocialPending] = useState(false)
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [pendingTarget, setPendingTarget] = useState<string>(FOR_BUSINESS_CHOOSE_PATH)
  const [startFreshSetupFlow, setStartFreshSetupFlow] = useState(false)
  const emailPath = `/login/email?redirect=${encodeURIComponent(postAuthPath)}`

  useEffect(() => {
    if (authHydrated && isAuthenticated) {
      navigate(resolvePostAuthRedirectFromSession(postAuthPath), { replace: true })
    }
  }, [authHydrated, isAuthenticated, navigate, postAuthPath])

  const handleGoogleSuccess = async (idToken: string) => {
    setError('')
    setLoading(true)
    try {
      const auth = await loginWithGoogle(idToken)
      const target = resolvePostAuthRedirect(postAuthPath, auth)
      setPendingTarget(target)
      setStartFreshSetupFlow(target === FOR_BUSINESS_CHOOSE_PATH)
      setSocialPending(true)
      setStep('phone')
    } catch (err) {
      console.error('[ForBusinessSignupPage] Google sign-in failed:', err)
      setError(err instanceof Error ? err.message : 'Google sign-in failed.')
    } finally {
      setLoading(false)
    }
  }

  const handleSendOtp = (e: FormEvent) => {
    e.preventDefault()
    setError('')
    if (!phone.trim()) {
      setError('Please enter your mobile number for business updates.')
      return
    }
    sendOtp(phone)
    setStep('otp')
  }

  const handleVerifyOtp = (e: FormEvent) => {
    e.preventDefault()
    setError('')
    if (otp.length !== 6) {
      setError('Enter the 6-digit OTP code.')
      return
    }
    if (!verifyOtp(phone, otp)) {
      setError('Invalid code. Demo mode accepts any 6-digit code.')
      return
    }
    if (startFreshSetupFlow) {
      // Prevent old local setup state from jumping straight to the final success page.
      resetSetupProgress()
    }
    navigate(pendingTarget, { replace: true })
  }

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <BusinessLandingNav />
      <main className="relative flex flex-1 flex-col justify-center overflow-hidden px-4 py-20 sm:px-6">
        <div
          className="pointer-events-none absolute left-1/2 top-1/4 h-80 w-80 -translate-x-1/2 rounded-full bg-violet-200/40 blur-3xl"
          aria-hidden
        />
        <div className="relative mx-auto w-full max-w-lg text-center">
          <p className="text-sm font-semibold uppercase tracking-wide text-violet-600">
            Partner onboarding
          </p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
            Create your business on Mercoto
          </h1>
          <p className="mt-4 text-slate-500">
            Sign in with Google to set up your garage profile, services, and opening hours.
          </p>

          {step === 'landing' && (
            <div className="mx-auto mt-10 w-full max-w-[400px] space-y-3">
              <GoogleSignInButton
                onSuccess={handleGoogleSuccess}
                onError={setError}
                disabled={loading}
                fullWidth
              />
              {error && <p className="text-sm text-red-600">{error}</p>}
              <Link
                to={emailPath}
                className="inline-flex h-10 w-full items-center justify-center rounded-full border border-slate-200 px-8 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
              >
                Continue with email
              </Link>
              <Link
                to="/for-business"
                className="inline-flex w-full justify-center rounded-full px-8 py-3 text-sm font-semibold text-slate-500 transition-colors hover:text-slate-700"
              >
                Back to For business
              </Link>
            </div>
          )}

          {step === 'phone' && (
            <form className="mx-auto mt-8 w-full max-w-md space-y-4 text-left" onSubmit={handleSendOtp}>
              {socialPending && user && (
                <div className="rounded-lg border border-violet-200 bg-violet-50 p-3 text-sm">
                  <p className="font-medium text-slate-900">{user.name}</p>
                  <p className="text-slate-600">{user.email}</p>
                </div>
              )}
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600" htmlFor="business-phone">
                  Mobile number
                </label>
                <input
                  id="business-phone"
                  type="tel"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-100"
                  placeholder="+94 77 123 4567"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              {error && <p className="text-sm text-red-600">{error}</p>}
              <button
                type="submit"
                className="inline-flex w-full justify-center rounded-full bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-violet-500"
              >
                Send 6-digit OTP
              </button>
            </form>
          )}

          {step === 'otp' && (
            <form className="mx-auto mt-8 w-full max-w-md space-y-4 text-left" onSubmit={handleVerifyOtp}>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600" htmlFor="business-otp">
                  One-time password
                </label>
                <input
                  id="business-otp"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-center text-lg tracking-[0.3em] focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-100"
                  placeholder="••••••"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                />
              </div>
              {error && <p className="text-sm text-red-600">{error}</p>}
              <button
                type="submit"
                className="inline-flex w-full justify-center rounded-full bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-violet-500"
              >
                Verify and continue
              </button>
            </form>
          )}
        </div>
      </main>
      <Footer />
    </div>
  )
}

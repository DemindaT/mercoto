import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import type { AuthResponse } from '../api/client'
import { loginPathWithRedirect } from '../lib/auth'
import { SocialAuthButtons } from '../components/auth/SocialAuthButtons'
import { Logo } from '../components/icons'
import { VehicleForm, emptyVehicle, isVehicleValid } from '../components/vehicles/VehicleForm'
import { useApp } from '../context/AppContext'
import { useLicensePlateVerify } from '../hooks/useLicensePlateVerify'
import type { Vehicle } from '../data/vehicles'
import {
  resolvePostAuthRedirect,
  resolvePostAuthRedirectFromSession,
} from '../lib/businessAuthRedirect'

const AUTH_IMAGE =
  'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1400&q=80'

type AuthMode = 'login' | 'signup'
type SignupStep = 0 | 1 | 2

type Props = {
  initialMode?: AuthMode
}

export function LoginPage({ initialMode = 'login' }: Props) {
  const mode = initialMode
  const [signupStep, setSignupStep] = useState<SignupStep>(0)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [phone, setPhone] = useState('')
  const [pendingVehicles, setPendingVehicles] = useState<Omit<Vehicle, 'id'>[]>([])
  const [vehicleDraft, setVehicleDraft] = useState(emptyVehicle())
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [googleLoading, setGoogleLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [resetMode, setResetMode] = useState<'request' | 'confirm' | null>(null)
  const [resetEmail, setResetEmail] = useState('')
  const [resetToken, setResetToken] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const {
    login,
    register,
    loginWithGoogle,
    lookupEmail,
    requestPasswordReset,
    resetPassword,
    updatePhone,
    addVehicle,
    checkPlate,
    requestOwnershipTransfer,
    isAuthenticated,
    authHydrated,
  } = useApp()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const redirect = params.get('redirect') ?? '/dashboard'
  const signupHref = redirect !== '/' ? `/signup?redirect=${encodeURIComponent(redirect)}` : '/signup'
  const loginHref = redirect !== '/' ? loginPathWithRedirect(redirect) : '/login'

  const finishWithAuth = (auth: Pick<AuthResponse, 'requiresBusinessSetup' | 'businesses'>) => {
    navigate(resolvePostAuthRedirect(redirect, auth))
  }

  useEffect(() => {
    if (authHydrated && isAuthenticated) {
      navigate(resolvePostAuthRedirectFromSession(redirect), { replace: true })
    }
  }, [authHydrated, isAuthenticated, navigate, redirect])

  const handleGoogleSuccess = async (idToken: string) => {
    setError('')
    setInfo('')
    setGoogleLoading(true)
    try {
      const auth = await loginWithGoogle(idToken)
      finishWithAuth(auth)
    } catch (err) {
      console.error('[LoginPage] Google sign-in failed:', err)
      const message =
        err instanceof Error ? err.message : 'Google sign-in failed. Please try again.'
      setError(message)
    } finally {
      setGoogleLoading(false)
    }
  }

  const completeSignup = () => {
    void (async () => {
      setError('')
      setInfo('')
      setSubmitting(true)
      try {
        if (!name.trim() || !email.trim() || !password.trim()) {
          setError('Please complete name, email, and password.')
          return
        }
        const auth = await register(name, email, password, phone)
        if (!auth) {
          setError('Please complete required fields.')
          return
        }
        updatePhone(phone)
        pendingVehicles.forEach((v) => addVehicle(v))
        finishWithAuth(auth)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Sign up failed.')
      } finally {
        setSubmitting(false)
      }
    })()
  }

  const addPendingVehicle = () => {
    if (!isVehicleValid(vehicleDraft)) {
      setError('Complete VIN, plate, make, model, year, and fuel/transmission.')
      return
    }
    if (vehicleDraft.registration.trim().length >= 4 && !plateReady) {
      if (plateStatus === 'exists' && !transferRequested) {
        setError('Request access for this plate or use a different plate.')
        return
      }
      if (plateStatus === 'checking') {
        setError('Please wait for license plate verification.')
        return
      }
    }
    setPendingVehicles((prev) => [...prev, { ...vehicleDraft }])
    setVehicleDraft(emptyVehicle())
    setError('')
  }

  const handleLoginSubmit = (e: FormEvent) => {
    e.preventDefault()
    void (async () => {
      setError('')
      setInfo('')
      setSubmitting(true)
      try {
        const auth = await login(email, password, phone)
        if (!auth) {
          setError('Please enter your email and password.')
          return
        }
        finishWithAuth(auth)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Login failed.')
      } finally {
        setSubmitting(false)
      }
    })()
  }

  const handleSignupAccount = (e: FormEvent) => {
    e.preventDefault()
    void (async () => {
      setError('')
      setInfo('')
      if (!name.trim() || !email.trim()) {
        setError('Enter your name and email.')
        return
      }
      try {
        const lookup = await lookupEmail(email)
        if (lookup.exists) {
          if (lookup.provider === 'google') {
            setError('This email already uses Google sign-in. Continue with Google.')
            return
          }
          setError('An account already exists for this email. Please log in.')
          return
        }
        setSignupStep(1)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Could not verify email.')
      }
    })()
  }

  const handleRequestReset = (e: FormEvent) => {
    e.preventDefault()
    void (async () => {
      setError('')
      setInfo('')
      const targetEmail = (resetEmail || email).trim()
      if (!targetEmail) {
        setError('Enter your email address first.')
        return
      }
      setSubmitting(true)
      try {
        const response = await requestPasswordReset(targetEmail)
        setInfo(response.message)
        setResetEmail(targetEmail)
        setResetMode('confirm')
        if (response.resetToken) {
          setResetToken(response.resetToken)
          setInfo(
            `${response.message} Dev token auto-filled below for local testing.`,
          )
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Could not request password reset.')
      } finally {
        setSubmitting(false)
      }
    })()
  }

  const handleConfirmReset = (e: FormEvent) => {
    e.preventDefault()
    void (async () => {
      setError('')
      setInfo('')
      if (!resetEmail.trim() || !resetToken.trim()) {
        setError('Enter your email and reset token.')
        return
      }
      if (newPassword.length < 8) {
        setError('Password must be at least 8 characters.')
        return
      }
      if (newPassword !== confirmPassword) {
        setError('New passwords do not match.')
        return
      }
      setSubmitting(true)
      try {
        const response = await resetPassword(resetEmail, resetToken, newPassword)
        setInfo(response.message)
        setResetMode(null)
        setResetToken('')
        setNewPassword('')
        setConfirmPassword('')
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Could not reset password.')
      } finally {
        setSubmitting(false)
      }
    })()
  }

  const handleSignupPhone = (e: FormEvent) => {
    e.preventDefault()
    if (!phone.trim()) {
      setError('Phone number is required.')
      return
    }
    setError('')
    setSignupStep(2)
  }

  const signupStepLabels = ['Account', 'Phone', 'Vehicle (optional)']

  const {
    plateStatus,
    transferRequested,
    setTransferRequested,
    plateReady,
  } = useLicensePlateVerify(vehicleDraft.registration, checkPlate)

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
          <h1 className="text-2xl font-bold tracking-tight text-brand-black sm:text-3xl">
            {mode === 'login' ? 'Welcome back' : 'Create your account'}
          </h1>
          <p className="mt-2 text-sm text-brand-gray-500">
            {mode === 'login'
              ? redirect.startsWith('/book')
                ? 'Sign in to continue your booking — we’ll bring you right back.'
                : 'Log in to book services and manage your vehicles.'
              : 'A few quick steps to personalize your experience.'}
          </p>

          {mode === 'signup' && (
            <div className="mt-6 flex gap-2">
              {signupStepLabels.map((label, i) => (
                <div
                  key={label}
                  className={`flex-1 rounded-full py-1 text-center text-[10px] font-semibold sm:text-xs ${
                    signupStep === i
                      ? 'bg-brand-primary text-white'
                      : signupStep > i
                        ? 'bg-brand-primary/15 text-brand-primary'
                        : 'bg-brand-gray-100 text-brand-gray-500'
                  }`}
                >
                  {label}
                </div>
              ))}
            </div>
          )}

          {mode === 'login' && (
            <>
              <div className="mt-6">
                <SocialAuthButtons
                  onGoogleSuccess={handleGoogleSuccess}
                  onGoogleError={setError}
                  disabled={googleLoading}
                />
              </div>
              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-brand-gray-200" />
                </div>
                <div className="relative flex justify-center text-xs text-brand-gray-500">
                  <span className="bg-white px-3">or with email</span>
                </div>
              </div>
              <form className="space-y-4" onSubmit={handleLoginSubmit}>
                <div>
                  <label className="mb-1 block text-xs font-medium text-brand-gray-600" htmlFor="email">
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    className="w-full rounded-lg border border-brand-gray-200 bg-white px-3 py-2.5 text-sm focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-brand-gray-600" htmlFor="phone-login">
                    Phone number
                  </label>
                  <input
                    id="phone-login"
                    type="tel"
                    className="w-full rounded-lg border border-brand-gray-200 bg-white px-3 py-2.5 text-sm focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15"
                    placeholder="+94 77 123 4567"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-brand-gray-600" htmlFor="password">
                    Password
                  </label>
                  <input
                    id="password"
                    type="password"
                    className="w-full rounded-lg border border-brand-gray-200 bg-white px-3 py-2.5 text-sm focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
                <button
                  type="button"
                  className="text-xs font-semibold text-brand-primary hover:underline"
                  onClick={() => {
                    setResetEmail(email)
                    setResetMode((value) => (value ? null : 'request'))
                    setError('')
                    setInfo('')
                  }}
                >
                  Forgot password?
                </button>
                {error && <p className="text-sm text-error">{error}</p>}
                {info && <p className="text-sm text-brand-primary">{info}</p>}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-full bg-brand-primary py-3 text-sm font-semibold text-white hover:bg-brand-accent"
                >
                  {submitting ? 'Signing in…' : 'Log in'}
                </button>
              </form>
              {resetMode === 'request' && (
                <form
                  className="mt-4 space-y-3 rounded-xl border border-brand-gray-200 bg-brand-gray-50 p-4"
                  onSubmit={handleRequestReset}
                >
                  <p className="text-xs font-semibold uppercase tracking-wide text-brand-gray-500">
                    Reset password
                  </p>
                  <input
                    type="email"
                    className="w-full rounded-lg border border-brand-gray-200 bg-white px-3 py-2.5 text-sm focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15"
                    placeholder="you@example.com"
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-full border border-brand-primary px-4 py-2.5 text-sm font-semibold text-brand-primary"
                  >
                    Send reset link
                  </button>
                </form>
              )}
              {resetMode === 'confirm' && (
                <form
                  className="mt-4 space-y-3 rounded-xl border border-brand-gray-200 bg-brand-gray-50 p-4"
                  onSubmit={handleConfirmReset}
                >
                  <p className="text-xs font-semibold uppercase tracking-wide text-brand-gray-500">
                    Confirm password reset
                  </p>
                  <input
                    type="email"
                    className="w-full rounded-lg border border-brand-gray-200 bg-white px-3 py-2.5 text-sm focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15"
                    placeholder="Email"
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                  />
                  <input
                    type="text"
                    className="w-full rounded-lg border border-brand-gray-200 bg-white px-3 py-2.5 text-sm focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15"
                    placeholder="Reset token"
                    value={resetToken}
                    onChange={(e) => setResetToken(e.target.value)}
                  />
                  <input
                    type="password"
                    className="w-full rounded-lg border border-brand-gray-200 bg-white px-3 py-2.5 text-sm focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15"
                    placeholder="New password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                  <input
                    type="password"
                    className="w-full rounded-lg border border-brand-gray-200 bg-white px-3 py-2.5 text-sm focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15"
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-full border border-brand-primary px-4 py-2.5 text-sm font-semibold text-brand-primary"
                  >
                    Reset password
                  </button>
                </form>
              )}
            </>
          )}

          {mode === 'signup' && signupStep === 0 && (
            <>
              <div className="mt-6">
                <SocialAuthButtons
                  onGoogleSuccess={handleGoogleSuccess}
                  onGoogleError={setError}
                  disabled={googleLoading}
                />
              </div>
              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-brand-gray-200" />
                </div>
                <div className="relative flex justify-center text-xs text-brand-gray-500">
                  <span className="bg-white px-3">or sign up with email</span>
                </div>
              </div>
              <form className="space-y-4" onSubmit={handleSignupAccount}>
                <div>
                  <label className="mb-1 block text-xs font-medium text-brand-gray-600" htmlFor="name">
                    Full name
                  </label>
                  <input
                    id="name"
                    type="text"
                    className="w-full rounded-lg border border-brand-gray-200 bg-white px-3 py-2.5 text-sm focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-brand-gray-600" htmlFor="email-su">
                    Email
                  </label>
                  <input
                    id="email-su"
                    type="email"
                    className="w-full rounded-lg border border-brand-gray-200 bg-white px-3 py-2.5 text-sm focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-brand-gray-600" htmlFor="pw-su">
                    Password
                  </label>
                  <input
                    id="pw-su"
                    type="password"
                    className="w-full rounded-lg border border-brand-gray-200 bg-white px-3 py-2.5 text-sm focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
                {error && <p className="text-sm text-error">{error}</p>}
                {info && <p className="text-sm text-brand-primary">{info}</p>}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-full bg-brand-primary py-3 text-sm font-semibold text-white"
                >
                  {submitting ? 'Checking…' : 'Continue'}
                </button>
              </form>
            </>
          )}

          {mode === 'signup' && signupStep === 1 && (
            <form className="mt-8 space-y-4" onSubmit={handleSignupPhone}>
              <p className="text-sm text-brand-gray-500">
                We&apos;ll use this for booking confirmations and reminders.
              </p>
              <div>
                <label className="mb-1 block text-xs font-medium text-brand-gray-600" htmlFor="phone-su">
                  Phone number
                </label>
                <input
                  id="phone-su"
                  type="tel"
                  required
                  className="w-full rounded-lg border border-brand-gray-200 bg-white px-3 py-2.5 text-sm focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15"
                  placeholder="+94 77 123 4567"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              {error && <p className="text-sm text-error">{error}</p>}
              {info && <p className="text-sm text-brand-primary">{info}</p>}
              <div className="flex gap-2">
                <button
                  type="button"
                  className="rounded-full border border-brand-gray-200 px-5 py-2.5 text-sm"
                  onClick={() => setSignupStep(0)}
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 rounded-full bg-brand-primary py-2.5 text-sm font-semibold text-white"
                >
                  Continue
                </button>
              </div>
            </form>
          )}

          {mode === 'signup' && signupStep === 2 && (
            <div className="mt-8 space-y-4">
              <p className="text-sm text-brand-gray-500">
                Adding a vehicle is optional — skip if you&apos;re here to sell parts. License
                plates are verified automatically when you type.
              </p>
              {pendingVehicles.map((v, i) => (
                <div
                  key={i}
                  className="rounded-lg border border-brand-gray-200 bg-white px-3 py-2 text-sm"
                >
                  {v.brand} {v.model} · {v.registration}
                </div>
              ))}
              <div className="rounded-xl border border-brand-gray-200 bg-white p-4">
                <VehicleForm
                  value={vehicleDraft}
                  onChange={setVehicleDraft}
                  compact
                  plateStatus={plateStatus}
                  transferRequested={transferRequested}
                  onRequestTransfer={() => {
                    requestOwnershipTransfer(vehicleDraft.registration)
                    setTransferRequested(true)
                  }}
                />
                <button
                  type="button"
                  className="mt-3 w-full rounded-full border border-brand-primary py-2 text-sm font-medium text-brand-primary"
                  onClick={addPendingVehicle}
                >
                  + Add this vehicle
                </button>
              </div>
              {error && <p className="text-sm text-error">{error}</p>}
              {info && <p className="text-sm text-brand-primary">{info}</p>}
              <div className="flex gap-2">
                <button
                  type="button"
                  className="rounded-full border border-brand-gray-200 px-5 py-2.5 text-sm"
                  onClick={() => setSignupStep(1)}
                >
                  Back
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  className="flex-1 rounded-full bg-brand-primary py-2.5 text-sm font-semibold text-white"
                  onClick={completeSignup}
                >
                  {submitting
                    ? 'Creating account…'
                    : pendingVehicles.length > 0
                      ? 'Finish sign up'
                      : 'Skip — no vehicle'}
                </button>
              </div>
            </div>
          )}

          <p className="mt-6 text-center text-sm text-brand-gray-600">
            {mode === 'login' ? (
              <>
                Don&apos;t have an account?{' '}
                <Link to={signupHref} className="font-semibold text-brand-primary">
                  Sign up
                </Link>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <Link to={loginHref} className="font-semibold text-brand-primary">
                  Log in
                </Link>
              </>
            )}
          </p>
        </div>
      </div>

      <div className="relative hidden overflow-hidden lg:block lg:w-[48%]">
        <img
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          src={AUTH_IMAGE}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-brand-primary/75 to-brand-primary/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-black/60 to-transparent" />
        <div className="relative flex h-full flex-col justify-end p-12 text-white">
          <p className="text-xs font-semibold uppercase tracking-widest text-white/70">Mercoto</p>
          <h2 className="mt-2 max-w-md text-2xl font-bold leading-snug">
            Your garage bookings and parts shops, simplified.
          </h2>
        </div>
      </div>
    </div>
  )
}

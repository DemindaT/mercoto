import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import {
  DEMO_ACTIVITY_BOOKINGS,
  type AppointmentStatus,
  type Booking,
  type BookingServiceLine,
  type BookingSupplement,
  type BookingTrackerEvent,
  type ServicePhase,
  type UserProfile,
} from '../data/catalog'
import type { TriageSession } from '../data/garageTriage'
import { syncBookingFromServiceLines } from '../lib/bookingServices'
import type { Vehicle } from '../data/vehicles'
import { PROFILE_AVATAR } from '../data/home'
import {
  DEMO_CHAT_THREADS,
  DEMO_SUPPLEMENT,
  DEMO_TRACKER_EVENTS,
  type CartItem,
  type ChatMessage,
  type ChatThread,
  type QuoteRequest,
  plateExists,
} from '../data/flows'
import { normalizeChatThreads, pickGarageReply, syncThreadMeta } from '../lib/chat'
import { bookingToHistoryEntry, type ServiceHistoryEntry } from '../data/serviceHistory'
import { api, type AuthResponse, type EmailLookupResponse } from '../api/client'
import { invalidateOwnedBusinessCache } from '../lib/businessAccess'
import {
  clearAuthTokens,
  clearStoredBusinesses,
  getAccessToken,
  getRefreshTokenExpiresAtUtc,
  getRefreshToken,
  isTokenExpired,
  onAuthSessionCleared,
  setAuthTokens,
  setBusinessSetupRequired,
  setStoredBusinesses,
} from '../lib/authSession'
import { mapAuthUserToProfile } from '../lib/mapAuthUser'
import { readJson, writeJson } from '../lib/storage'

const FAVORITES_KEY = 'mercoto_favorites'
const BOOKINGS_KEY = 'mercoto_bookings'
const USER_KEY = 'mercoto_user'
const VEHICLES_KEY = 'mercoto_vehicles'
const ONBOARDING_KEY = 'mercoto_onboarding_done'
const CART_KEY = 'mercoto_cart'
const QUOTES_KEY = 'mercoto_quotes'
const CHATS_KEY = 'mercoto_chats'

const DEMO_USER: UserProfile = {
  id: 'demo-1',
  name: 'Alex Morgan',
  email: 'alex@example.com',
  phone: '+94 77 123 4567',
  avatarUrl: PROFILE_AVATAR,
}

interface AppContextValue {
  user: UserProfile | null
  isAuthenticated: boolean
  /** False until stored tokens have been checked on startup (or a fresh login completes). */
  authHydrated: boolean
  onboardingComplete: boolean
  vehicles: Vehicle[]
  login: (email: string, password: string, phone?: string) => Promise<AuthResponse | null>
  register: (name: string, email: string, password: string, phone?: string) => Promise<AuthResponse | null>
  loginWithGoogle: (idToken: string) => Promise<AuthResponse>
  lookupEmail: (email: string) => Promise<EmailLookupResponse>
  requestPasswordReset: (email: string) => Promise<{ message: string; resetToken?: string }>
  resetPassword: (
    email: string,
    resetToken: string,
    newPassword: string,
  ) => Promise<{ message: string }>
  sendOtp: (phone: string) => void
  verifyOtp: (phone: string, code: string) => boolean
  updatePhone: (phone: string) => void
  updateProfile: (patch: Partial<UserProfile>) => void
  completeOnboarding: () => void
  checkPlate: (registration: string) => 'available' | 'exists'
  requestOwnershipTransfer: (registration: string) => void
  requestSharedAccess: (registration: string) => void
  addVehicle: (v: Omit<Vehicle, 'id'>) => Vehicle
  updateVehicle: (id: string, v: Partial<Vehicle>) => void
  removeVehicle: (id: string) => void
  setVehicles: (list: Vehicle[]) => void
  logout: () => void
  favoriteIds: Set<string>
  isFavorite: (businessId: string) => boolean
  toggleFavorite: (businessId: string) => void
  bookings: Booking[]
  addBooking: (booking: Omit<Booking, 'id' | 'createdAt' | 'status'>) => Booking
  confirmJobCard: (id: string) => void
  cancelBooking: (id: string) => void
  updateAppointmentStatus: (id: string, status: AppointmentStatus | 'cancel') => void
  updateBookingServiceLines: (id: string, lines: BookingServiceLine[]) => void
  rescheduleBooking: (id: string, date: string, time: string) => void
  assignBookingStaff: (id: string, staffId: string, staffName: string) => void
  getBooking: (id: string) => Booking | undefined
  startServiceDemo: (id: string) => void
  advanceServicePhase: (id: string) => void
  markReadyForQc: (id: string) => void
  lockBookingInvoice: (
    id: string,
    payload: {
      lineItems: { id: string; description: string; quantity: number; unitPrice: number }[]
      subtotal: number
      tax: number
      grandTotal: number
    },
  ) => void
  respondSupplement: (bookingId: string, approved: boolean) => void
  markInvoicePaid: (id: string) => void
  submitRating: (id: string, stars: number, review: string) => void
  cart: CartItem[]
  addToCart: (item: Omit<CartItem, 'id' | 'qty'> & { qty?: number }) => void
  updateCartQty: (id: string, qty: number) => void
  removeFromCart: (id: string) => void
  clearCart: () => void
  quotes: QuoteRequest[]
  addQuote: (q: Omit<QuoteRequest, 'id' | 'createdAt' | 'status'>) => QuoteRequest
  simulateQuoteBid: (id: string) => void
  submitDigitalQuote: (
    id: string,
    payload: {
      lineItems: { id: string; description: string; quantity: number; unitPrice: number }[]
      subtotal: number
      tax: number
      grandTotal: number
      invoiceNotes?: string
    },
  ) => void
  acceptQuote: (id: string) => void
  completeQuoteBooking: (id: string, date: string, time: string) => string | null
  getServiceHistory: () => import('../data/serviceHistory').ServiceHistoryEntry[]
  chatThreads: ChatThread[]
  sendChatMessage: (threadId: string, text: string) => void
  markChatThreadRead: (threadId: string) => void
  /** Socket-style customer alert for pending supplement */
  supplementAlert: { bookingId: string; triggeredAt: string } | null
  clearSupplementAlert: () => void
  pushSupplementToCustomer: (bookingId: string, supplement?: BookingSupplement) => void
  pushTrackerEvent: (bookingId: string, event: Omit<BookingTrackerEvent, 'id' | 'at'>) => void
  completeGarageCheckIn: (bookingId: string, triage: TriageSession) => void
  lastTriage?: TriageSession | null
}

const AppContext = createContext<AppContextValue | null>(null)

const PHASE_ORDER: ServicePhase[] = [
  'scheduled',
  'checked_in',
  'in_progress',
  'quality_control',
  'ready',
  'completed',
]

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(() => readJson(USER_KEY, null))
  const [onboardingComplete, setOnboardingComplete] = useState(() =>
    readJson(ONBOARDING_KEY, false),
  )
  const [vehicles, setVehiclesState] = useState<Vehicle[]>(() => readJson(VEHICLES_KEY, []))
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(
    () => new Set(readJson<string[]>(FAVORITES_KEY, [])),
  )
  const [bookings, setBookings] = useState<Booking[]>(() => {
    const stored = readJson<Booking[]>(BOOKINGS_KEY, [])
    return stored.length > 0 ? stored : DEMO_ACTIVITY_BOOKINGS
  })
  const [cart, setCart] = useState<CartItem[]>(() => readJson(CART_KEY, []))
  const [quotes, setQuotes] = useState<QuoteRequest[]>(() =>
    // Drop previously seeded demo quote requests from persisted state.
    readJson<QuoteRequest[]>(QUOTES_KEY, []).filter((q) => !q.id.startsWith('qr-demo-')),
  )
  const [chatThreads, setChatThreads] = useState<ChatThread[]>(() =>
    normalizeChatThreads(readJson<ChatThread[]>(CHATS_KEY, DEMO_CHAT_THREADS)),
  )
  const [supplementAlert, setSupplementAlert] = useState<{
    bookingId: string
    triggeredAt: string
  } | null>(null)
  const [lastTriage, setLastTriage] = useState<TriageSession | null>(null)
  const [authHydrated, setAuthHydrated] = useState(false)
  const authOperationRef = useRef(0)

  useEffect(() => {
    let cancelled = false
    const restoreOp = ++authOperationRef.current

    ;(async () => {
      const accessToken = getAccessToken()
      const refreshToken = getRefreshToken()
      if (!accessToken && !refreshToken) {
        if (!cancelled) {
          setUser(null)
          setAuthHydrated(true)
        }
        return
      }

      if (isTokenExpired(getRefreshTokenExpiresAtUtc())) {
        clearAuthTokens()
        clearStoredBusinesses()
        if (!cancelled) {
          setUser(null)
          setAuthHydrated(true)
        }
        return
      }

      try {
        const session = await api.auth.me()
        if (cancelled || authOperationRef.current !== restoreOp) return
        setUser(mapAuthUserToProfile(session.user))
        setStoredBusinesses(session.businesses)
        setAuthHydrated(true)
        return
      } catch (err) {
        console.error('[AppContext] Session restore via /auth/me failed:', err)
      }

      if (cancelled || authOperationRef.current !== restoreOp) return

      if (!refreshToken) {
        clearAuthTokens()
        clearStoredBusinesses()
        setUser(null)
        setAuthHydrated(true)
        return
      }

      try {
        const refreshed = await api.auth.refresh(refreshToken)
        if (cancelled || authOperationRef.current !== restoreOp) return
        setAuthTokens(
          refreshed.accessToken,
          refreshed.refreshToken,
          refreshed.accessTokenExpiresAtUtc,
          refreshed.refreshTokenExpiresAtUtc,
        )
        setStoredBusinesses(refreshed.businesses)
        setUser(mapAuthUserToProfile(refreshed.user))
      } catch (err) {
        console.error('[AppContext] Session restore via /auth/refresh failed:', err)
        if (!cancelled && authOperationRef.current === restoreOp) {
          clearAuthTokens()
          clearStoredBusinesses()
          setUser(null)
        }
      } finally {
        if (!cancelled && authOperationRef.current === restoreOp) {
          setAuthHydrated(true)
        }
      }
    })()

    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    return onAuthSessionCleared(() => {
      invalidateOwnedBusinessCache()
      setUser(null)
      clearStoredBusinesses()
    })
  }, [])

  useEffect(() => {
    writeJson(FAVORITES_KEY, [...favoriteIds])
  }, [favoriteIds])
  useEffect(() => {
    writeJson(BOOKINGS_KEY, bookings)
  }, [bookings])
  useEffect(() => {
    if (user) writeJson(USER_KEY, user)
    else localStorage.removeItem(USER_KEY)
  }, [user])
  useEffect(() => {
    writeJson(VEHICLES_KEY, vehicles)
  }, [vehicles])
  useEffect(() => {
    writeJson(ONBOARDING_KEY, onboardingComplete)
  }, [onboardingComplete])
  useEffect(() => {
    writeJson(CART_KEY, cart)
  }, [cart])
  useEffect(() => {
    writeJson(QUOTES_KEY, quotes)
  }, [quotes])
  useEffect(() => {
    writeJson(CHATS_KEY, chatThreads)
  }, [chatThreads])

  const applyAuthResponse = useCallback((response: AuthResponse) => {
    invalidateOwnedBusinessCache()
    setAuthTokens(
      response.accessToken,
      response.refreshToken,
      response.accessTokenExpiresAtUtc,
      response.refreshTokenExpiresAtUtc,
    )
    setStoredBusinesses(response.businesses)
    setBusinessSetupRequired(response.requiresBusinessSetup)
    setUser(mapAuthUserToProfile(response.user))
    setAuthHydrated(true)
  }, [])

  const login = useCallback(
    async (email: string, password: string, phone?: string) => {
      if (!email.trim() || !password.trim()) return null
      const response = await api.auth.loginEmail(email.trim(), password)
      applyAuthResponse(response)
      if (phone?.trim()) {
        setUser((current) => (current ? { ...current, phone: phone.trim() } : current))
      }
      return response
    },
    [applyAuthResponse],
  )

  const register = useCallback(
    async (name: string, email: string, password: string, phone?: string) => {
      if (!name.trim() || !email.trim() || !password.trim()) return null
      const response = await api.auth.registerEmail(name.trim(), email.trim(), password)
      applyAuthResponse(response)
      if (phone?.trim()) {
        setUser((current) => (current ? { ...current, phone: phone.trim() } : current))
      }
      return response
    },
    [applyAuthResponse],
  )

  const loginWithGoogle = useCallback(async (idToken: string) => {
    const loginOp = ++authOperationRef.current

    try {
      const response = await api.auth.google(idToken)
      if (authOperationRef.current !== loginOp) {
        throw new Error('A newer sign-in attempt superseded this one.')
      }
      if (!response.accessToken?.trim() || !response.refreshToken?.trim()) {
        throw new Error('Sign-in succeeded but the server did not return valid tokens.')
      }

      applyAuthResponse(response)
      return response
    } catch (err) {
      console.error('[AppContext] loginWithGoogle failed:', err)
      throw err
    }
  }, [applyAuthResponse])

  const lookupEmail = useCallback(async (email: string) => {
    return api.auth.lookupEmail(email.trim())
  }, [])

  const requestPasswordReset = useCallback(async (email: string) => {
    return api.auth.forgotPassword(email.trim())
  }, [])

  const resetPassword = useCallback(
    async (email: string, resetToken: string, newPassword: string) => {
      return api.auth.resetPassword(email.trim(), resetToken.trim(), newPassword)
    },
    [],
  )

  const sendOtp = useCallback((_phone: string) => {
    /* Demo: OTP always "sent" */
  }, [])

  const verifyOtp = useCallback((phone: string, code: string) => {
    if (!getAccessToken()) return false
    if (!phone.trim() || code.length !== 6) return false
    setUser((u) => ({
      ...(u ?? DEMO_USER),
      phone: phone.trim(),
      phoneVerified: true,
      name:
        u?.firstName && u?.lastName
          ? `${u.firstName} ${u.lastName}`
          : (u?.name ?? DEMO_USER.name),
      email: u?.email ?? DEMO_USER.email,
      authProvider: u?.authProvider ?? 'phone',
    }))
    return true
  }, [])

  const updatePhone = useCallback((phone: string) => {
    setUser((u) => (u ? { ...u, phone: phone.trim() } : u))
  }, [])

  const updateProfile = useCallback((patch: Partial<UserProfile>) => {
    setUser((u) => {
      if (!u) return u
      const next: UserProfile = { ...u, ...patch }
      if (patch.firstName !== undefined || patch.lastName !== undefined) {
        const first = (patch.firstName ?? u.firstName ?? '').trim()
        const last = (patch.lastName ?? u.lastName ?? '').trim()
        next.firstName = first || undefined
        next.lastName = last || undefined
        const combined = `${first} ${last}`.trim()
        if (combined) next.name = combined
      }
      if (patch.addresses) {
        next.addresses = { ...u.addresses, ...patch.addresses }
      }
      return next
    })
  }, [])

  const completeOnboarding = useCallback(() => {
    setOnboardingComplete(true)
  }, [])

  const checkPlate = useCallback((registration: string) => {
    return plateExists(registration) ? 'exists' : 'available'
  }, [])

  const requestOwnershipTransfer = useCallback((_registration: string) => {
    /* Demo: ownership transfer request queued */
  }, [])

  const requestSharedAccess = requestOwnershipTransfer

  const addVehicle = useCallback((v: Omit<Vehicle, 'id'>) => {
    const vehicle: Vehicle = { ...v, id: `v-${Date.now()}` }
    setVehiclesState((prev) => [...prev, vehicle])
    return vehicle
  }, [])

  const updateVehicle = useCallback((id: string, patch: Partial<Vehicle>) => {
    setVehiclesState((prev) => prev.map((v) => (v.id === id ? { ...v, ...patch } : v)))
  }, [])

  const removeVehicle = useCallback((id: string) => {
    setVehiclesState((prev) => prev.filter((v) => v.id !== id))
  }, [])

  const setVehicles = useCallback((list: Vehicle[]) => {
    setVehiclesState(list)
  }, [])

  const logout = useCallback(() => {
    const refreshToken = getRefreshToken()
    if (refreshToken) {
      void api.auth.logout(refreshToken).catch(() => undefined)
    }
    clearAuthTokens()
    clearStoredBusinesses()
    setUser(null)
    setVehiclesState([])
    setOnboardingComplete(false)
    localStorage.removeItem(USER_KEY)
  }, [])

  useEffect(() => {
    if (!authHydrated || !user) return
    const refreshExpiry = getRefreshTokenExpiresAtUtc()
    if (!refreshExpiry) return

    const expiresAt = new Date(refreshExpiry).getTime()
    if (!Number.isFinite(expiresAt)) return

    const msUntilExpiry = expiresAt - Date.now()
    if (msUntilExpiry <= 0) {
      logout()
      return
    }

    const timeoutId = window.setTimeout(() => {
      logout()
    }, msUntilExpiry)

    return () => window.clearTimeout(timeoutId)
  }, [authHydrated, user, logout])

  const isFavorite = useCallback((id: string) => favoriteIds.has(id), [favoriteIds])

  const toggleFavorite = useCallback((id: string) => {
    setFavoriteIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }, [])

  const addBooking = useCallback((data: Omit<Booking, 'id' | 'createdAt' | 'status'>) => {
    const booking: Booking = {
      ...data,
      id: `bk-${Date.now()}`,
      status: 'upcoming',
      servicePhase: 'scheduled',
      jobCardStatus: 'draft',
      createdAt: new Date().toISOString(),
    }
    setBookings((prev) => [booking, ...prev])
    return booking
  }, [])

  const confirmJobCard = useCallback((id: string) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, jobCardStatus: 'confirmed' as const } : b)),
    )
  }, [])

  const cancelBooking = useCallback((id: string) => {
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status: 'cancelled' as const } : b)))
  }, [])

  const updateAppointmentStatus = useCallback(
    (id: string, status: AppointmentStatus | 'cancel') => {
      if (status === 'cancel') {
        setBookings((prev) =>
          prev.map((b) =>
            b.id === id
              ? { ...b, status: 'cancelled' as const, appointmentStatus: undefined }
              : b,
          ),
        )
        return
      }
      setBookings((prev) =>
        prev.map((b) => {
          if (b.id !== id) return b
          const base = { ...b, appointmentStatus: status }
          switch (status) {
            case 'booked':
              return {
                ...base,
                status: 'upcoming' as const,
                servicePhase: 'scheduled' as ServicePhase,
                jobCardStatus: 'draft' as const,
              }
            case 'confirmed':
              return {
                ...base,
                status: 'upcoming' as const,
                servicePhase: 'scheduled' as ServicePhase,
                jobCardStatus: 'confirmed' as const,
              }
            case 'arrived':
              return {
                ...base,
                status: 'in_progress' as const,
                servicePhase: 'checked_in' as ServicePhase,
              }
            case 'started':
              return {
                ...base,
                status: 'in_progress' as const,
                servicePhase: 'in_progress' as ServicePhase,
              }
            case 'no_show':
              return { ...base, status: 'upcoming' as const, servicePhase: 'scheduled' as ServicePhase }
            default:
              return base
          }
        }),
      )
    },
    [],
  )

  const updateBookingServiceLines = useCallback((id: string, lines: BookingServiceLine[]) => {
    if (lines.length === 0) return
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? syncBookingFromServiceLines(b, lines) : b)),
    )
  }, [])

  const rescheduleBooking = useCallback((id: string, date: string, time: string) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, date, time, status: 'upcoming' as const } : b)),
    )
  }, [])

  const assignBookingStaff = useCallback((id: string, staffId: string, staffName: string) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, staffId, staffName } : b)),
    )
  }, [])

  const getBooking = useCallback((id: string) => bookings.find((b) => b.id === id), [bookings])

  const startServiceDemo = useCallback((id: string) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === id
          ? {
              ...b,
              status: 'in_progress' as const,
              servicePhase: 'checked_in' as ServicePhase,
              trackerEvents: DEMO_TRACKER_EVENTS,
            }
          : b,
      ),
    )
  }, [])

  const clearSupplementAlert = useCallback(() => setSupplementAlert(null), [])

  const pushSupplementToCustomer = useCallback(
    (bookingId: string, supplement: BookingSupplement = DEMO_SUPPLEMENT) => {
      setBookings((prev) =>
        prev.map((b) =>
          b.id === bookingId
            ? {
                ...b,
                status: 'in_progress' as const,
                supplement: { ...supplement, status: 'pending' as const },
              }
            : b,
        ),
      )
      setSupplementAlert({ bookingId, triggeredAt: new Date().toISOString() })
    },
    [],
  )

  const pushTrackerEvent = useCallback(
    (bookingId: string, event: Omit<BookingTrackerEvent, 'id' | 'at'>) => {
      const entry: BookingTrackerEvent = {
        ...event,
        id: `te-${Date.now()}`,
        at: new Date().toISOString(),
      }
      setBookings((prev) =>
        prev.map((b) =>
          b.id === bookingId
            ? { ...b, trackerEvents: [...(b.trackerEvents ?? []), entry] }
            : b,
        ),
      )
    },
    [],
  )

  const completeGarageCheckIn = useCallback((bookingId: string, triage: TriageSession) => {
    setLastTriage(triage)
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              status: 'in_progress' as const,
              servicePhase: 'checked_in' as ServicePhase,
              vehicleLabel: `${triage.make} ${triage.model} · ${triage.licensePlate}`,
              trackerEvents: [
                {
                  id: `te-in-${Date.now()}`,
                  at: new Date().toISOString(),
                  title: 'Checked in',
                  detail: `Odometer ${triage.odometer.toLocaleString()} km · Fuel ${triage.fuelPercent}% · ${triage.damageMarks.length} damage mark(s) logged.`,
                },
              ],
            }
          : b,
      ),
    )
  }, [])

  const advanceServicePhase = useCallback((id: string) => {
    setBookings((prev) =>
      prev.map((b) => {
        if (b.id !== id || !b.servicePhase) return b
        const idx = PHASE_ORDER.indexOf(b.servicePhase)
        const next = PHASE_ORDER[Math.min(idx + 1, PHASE_ORDER.length - 1)]
        const done = next === 'completed'
        return {
          ...b,
          servicePhase: next,
          status: done ? ('completed' as const) : b.status,
        }
      }),
    )
  }, [])

  const markReadyForQc = useCallback((id: string) => {
    setBookings((prev) =>
      prev.map((b) => {
        if (b.id !== id) return b
        const base = b.price
        const spread = Math.round(base * 0.12)
        return {
          ...b,
          servicePhase: 'quality_control' as ServicePhase,
          status: 'in_progress' as const,
          estimateMin: b.estimateMin ?? Math.max(0, base - spread),
          estimateMax: b.estimateMax ?? base + spread,
        }
      }),
    )
  }, [])

  const lockBookingInvoice = useCallback(
    (
      id: string,
      payload: {
        lineItems: { id: string; description: string; quantity: number; unitPrice: number }[]
        subtotal: number
        tax: number
        grandTotal: number
      },
    ) => {
      setBookings((prev) =>
        prev.map((b) =>
          b.id === id
            ? {
                ...b,
                price: payload.grandTotal,
                servicePhase: 'ready' as ServicePhase,
                lockedInvoice: {
                  ...payload,
                  lockedAt: new Date().toISOString(),
                },
              }
            : b,
        ),
      )
    },
    [],
  )

  const respondSupplement = useCallback((bookingId: string, approved: boolean) => {
    setBookings((prev) =>
      prev.map((b) => {
        if (b.id !== bookingId || !b.supplement) return b
        const sup: BookingSupplement = {
          ...b.supplement,
          status: approved ? 'approved' : 'declined',
        }
        return {
          ...b,
          supplement: sup,
          price: approved ? b.price + sup.extraCost : b.price,
          durationMinutes: approved ? b.durationMinutes + sup.extraMinutes : b.durationMinutes,
        }
      }),
    )
  }, [])

  const markInvoicePaid = useCallback((id: string) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, invoicePaid: true, servicePhase: 'completed' } : b)),
    )
  }, [])

  const submitRating = useCallback((id: string, _stars: number, _review: string) => {
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, rated: true } : b)))
  }, [])

  const addToCart = useCallback((item: Omit<CartItem, 'id' | 'qty'> & { qty?: number }) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.partId === item.partId)
      if (existing) {
        return prev.map((c) =>
          c.partId === item.partId ? { ...c, qty: c.qty + (item.qty ?? 1) } : c,
        )
      }
      return [...prev, { ...item, id: `ci-${Date.now()}`, qty: item.qty ?? 1 }]
    })
  }, [])

  const updateCartQty = useCallback((id: string, qty: number) => {
    setCart((prev) =>
      qty < 1 ? prev.filter((c) => c.id !== id) : prev.map((c) => (c.id === id ? { ...c, qty } : c)),
    )
  }, [])

  const removeFromCart = useCallback((id: string) => {
    setCart((prev) => prev.filter((c) => c.id !== id))
  }, [])

  const clearCart = useCallback(() => setCart([]), [])

  const addQuote = useCallback((q: Omit<QuoteRequest, 'id' | 'createdAt' | 'status'>) => {
    const quote: QuoteRequest = {
      ...q,
      id: `qr-${Date.now()}`,
      status: 'pending',
      createdAt: new Date().toISOString(),
    }
    setQuotes((prev) => [quote, ...prev])
    return quote
  }, [])

  const simulateQuoteBid = useCallback((id: string) => {
    setQuotes((prev) =>
      prev.map((q) => {
        if (q.id !== id) return q
        const jobLabel =
          q.jobType === 'bodywork'
            ? 'bodywork & paint'
            : q.jobType === 'repairs'
              ? 'mechanical repair'
              : q.jobType
                ? q.jobType.replace(/_/g, ' ')
                : 'your request'
        return {
          ...q,
          status: 'bid_received' as const,
          bidAmount: q.jobType === 'bodywork' ? 48500 : q.jobType === 'tuning' ? 95000 : 28500,
          bidNote: `Formal quote for ${jobLabel}. Includes labour and OEM-grade parts where applicable.`,
          bidDurationMin: q.jobType === 'detailing' ? 90 : 180,
        }
      }),
    )
  }, [])

  const submitDigitalQuote = useCallback(
    (
      id: string,
      payload: {
        lineItems: { id: string; description: string; quantity: number; unitPrice: number }[]
        subtotal: number
        tax: number
        grandTotal: number
        invoiceNotes?: string
        validUntil?: string
      },
    ) => {
      setQuotes((prev) => {
        const base = prev.find((q) => q.id === id)
        if (!base) return prev

        const spread = Math.round(payload.grandTotal * 0.08)
        const sentAt = new Date().toISOString()
        const updated: QuoteRequest = {
          ...base,
          status: 'bid_received' as const,
          bidAmount: payload.grandTotal,
          estimateMin: Math.max(0, payload.subtotal - spread),
          estimateMax: payload.grandTotal + spread,
          bidNote: `Digital quote with ${payload.lineItems.length} line item(s).`,
          bidDurationMin: base.bidDurationMin ?? 120,
          digitalQuote: {
            lineItems: payload.lineItems,
            subtotal: payload.subtotal,
            tax: payload.tax,
            grandTotal: payload.grandTotal,
            invoiceNotes: payload.invoiceNotes?.trim() || undefined,
            sentAt,
            validUntil: payload.validUntil,
          },
        }

        return prev.map((q) => (q.id === id ? updated : q))
      })
    },
    [],
  )

  const acceptQuote = useCallback((id: string) => {
    setQuotes((prev) =>
      prev.map((x) => (x.id === id && x.status === 'bid_received' ? { ...x, status: 'scheduling' as const } : x)),
    )
  }, [])

  const completeQuoteBooking = useCallback(
    (id: string, date: string, time: string) => {
      const q = quotes.find((x) => x.id === id)
      if (!q || (q.status !== 'scheduling' && q.status !== 'bid_received') || !q.bidAmount) {
        return null
      }
      const booking = addBooking({
        businessId: q.businessId,
        businessName: q.businessName,
        businessImageUrl: q.businessImageUrl,
        serviceId: 'quote',
        serviceName: `Custom quote: ${q.description.slice(0, 48)}`,
        staffId: null,
        staffName: 'Workshop team',
        vehicleLabel: q.vehicleLabel,
        date,
        time,
        price: q.bidAmount,
        location: 'Colombo',
        durationMinutes: q.bidDurationMin ?? 120,
        quoteId: q.id,
      })
      setBookings((prev) =>
        prev.map((b) =>
          b.id === booking.id ? { ...b, jobCardStatus: 'confirmed' as const } : b,
        ),
      )
      setQuotes((prev) =>
        prev.map((x) => (x.id === id ? { ...x, status: 'accepted' as const } : x)),
      )
      return booking.id
    },
    [quotes, addBooking],
  )

  const getServiceHistory = useCallback((): ServiceHistoryEntry[] => {
    return bookings
      .map(bookingToHistoryEntry)
      .filter((e): e is ServiceHistoryEntry => e !== null)
      .sort((a, b) => b.completedAt.localeCompare(a.completedAt))
  }, [bookings])

  const markChatThreadRead = useCallback((threadId: string) => {
    setChatThreads((prev) =>
      prev.map((t) => (t.id === threadId && t.unread > 0 ? { ...t, unread: 0 } : t)),
    )
  }, [])

  const sendChatMessage = useCallback((threadId: string, text: string) => {
    const trimmed = text.trim()
    if (!trimmed) return

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text: trimmed,
      at: new Date().toISOString(),
    }

    setChatThreads((prev) =>
      prev.map((t) => {
        if (t.id !== threadId) return t
        const messages = [...t.messages, userMsg]
        return syncThreadMeta(t, messages, 0)
      }),
    )

    window.setTimeout(() => {
      const reply: ChatMessage = {
        id: `msg-${Date.now()}-g`,
        sender: 'garage',
        text: pickGarageReply(trimmed),
        at: new Date().toISOString(),
      }
      setChatThreads((prev) =>
        prev.map((t) => {
          if (t.id !== threadId) return t
          const messages = [...t.messages, reply]
          return syncThreadMeta(t, messages, 0)
        }),
      )
    }, 1800)
  }, [])

  const value = useMemo<AppContextValue>(
    () => ({
      user,
      isAuthenticated: !!user,
      authHydrated,
      onboardingComplete,
      vehicles,
      login,
      register,
      loginWithGoogle,
      lookupEmail,
      requestPasswordReset,
      resetPassword,
      sendOtp,
      verifyOtp,
      updatePhone,
      updateProfile,
      completeOnboarding,
      checkPlate,
      requestOwnershipTransfer,
      requestSharedAccess,
      addVehicle,
      updateVehicle,
      removeVehicle,
      setVehicles,
      logout,
      favoriteIds,
      isFavorite,
      toggleFavorite,
      bookings,
      addBooking,
      confirmJobCard,
      cancelBooking,
      updateAppointmentStatus,
      updateBookingServiceLines,
      rescheduleBooking,
      assignBookingStaff,
      getBooking,
      startServiceDemo,
      advanceServicePhase,
      markReadyForQc,
      lockBookingInvoice,
      respondSupplement,
      markInvoicePaid,
      submitRating,
      cart,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      quotes,
      addQuote,
      simulateQuoteBid,
      submitDigitalQuote,
      acceptQuote,
      completeQuoteBooking,
      getServiceHistory,
      chatThreads,
      sendChatMessage,
      markChatThreadRead,
      supplementAlert,
      clearSupplementAlert,
      pushSupplementToCustomer,
      pushTrackerEvent,
      completeGarageCheckIn,
      lastTriage,
    }),
    [
      user,
      authHydrated,
      onboardingComplete,
      vehicles,
      login,
      register,
      loginWithGoogle,
      lookupEmail,
      requestPasswordReset,
      resetPassword,
      verifyOtp,
      sendOtp,
      updatePhone,
      updateProfile,
      completeOnboarding,
      checkPlate,
      requestOwnershipTransfer,
      requestSharedAccess,
      addVehicle,
      updateVehicle,
      removeVehicle,
      setVehicles,
      logout,
      favoriteIds,
      isFavorite,
      toggleFavorite,
      bookings,
      addBooking,
      confirmJobCard,
      cancelBooking,
      updateAppointmentStatus,
      updateBookingServiceLines,
      rescheduleBooking,
      assignBookingStaff,
      getBooking,
      startServiceDemo,
      advanceServicePhase,
      markReadyForQc,
      lockBookingInvoice,
      respondSupplement,
      markInvoicePaid,
      submitRating,
      cart,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      quotes,
      addQuote,
      simulateQuoteBid,
      submitDigitalQuote,
      acceptQuote,
      completeQuoteBooking,
      getServiceHistory,
      chatThreads,
      sendChatMessage,
      markChatThreadRead,
      supplementAlert,
      clearSupplementAlert,
      pushSupplementToCustomer,
      pushTrackerEvent,
      completeGarageCheckIn,
      lastTriage,
    ],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}

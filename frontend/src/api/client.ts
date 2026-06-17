import { getAllBusinesses, getBusinessDetail, searchBusinesses } from '../data/catalog'
import type { BusinessDetail } from '../data/catalog'
import {
  assertBusinessMembership,
  extractBusinessIdFromPath,
  fetchOwnedBusinessDetails,
  invalidateOwnedBusinessCache,
  redirectToBusinessStores,
} from '../lib/businessAccess'
import {
  clearAuthTokens,
  clearStoredBusinesses,
  getAccessToken,
  getRefreshToken,
  setAuthTokens,
} from '../lib/authSession'

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:5294/api'
let refreshInFlight: Promise<void> | null = null

export class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

function pickString(record: Record<string, unknown>, ...keys: string[]): string | undefined {
  for (const key of keys) {
    const value = record[key]
    if (typeof value === 'string' && value.length > 0) return value
  }
  return undefined
}

function pickBoolean(record: Record<string, unknown>, ...keys: string[]): boolean | undefined {
  for (const key of keys) {
    const value = record[key]
    if (typeof value === 'boolean') return value
  }
  return undefined
}

function normalizeAuthUser(raw: Record<string, unknown>): AuthUserDto {
  const fullName =
    pickString(raw, 'fullName', 'FullName') ??
    pickString(raw, 'email', 'Email') ??
    'User'

  return {
    id: String(raw.id ?? raw.Id ?? ''),
    fullName,
    email: pickString(raw, 'email', 'Email') ?? '',
    avatarUrl: pickString(raw, 'avatarUrl', 'AvatarUrl'),
    provider: pickString(raw, 'provider', 'Provider') ?? 'google',
  }
}

function normalizeAuthBusiness(raw: Record<string, unknown>): AuthBusinessDto {
  return {
    id: String(raw.id ?? raw.Id ?? ''),
    name: pickString(raw, 'name', 'Name') ?? '',
    role: pickString(raw, 'role', 'Role') ?? '',
  }
}

export function normalizeAuthResponse(raw: Record<string, unknown>): AuthResponse {
  const userRaw = (raw.user ?? raw.User) as Record<string, unknown> | undefined
  const businessesRaw = (raw.businesses ?? raw.Businesses) as Record<string, unknown>[] | undefined

  const accessToken = pickString(raw, 'accessToken', 'AccessToken')
  const refreshToken = pickString(raw, 'refreshToken', 'RefreshToken')

  if (!accessToken || !refreshToken) {
    throw new ApiError('Authentication response did not include tokens.', 502)
  }
  if (!userRaw) {
    throw new ApiError('Authentication response did not include user profile.', 502)
  }

  return {
    accessToken,
    accessTokenExpiresAtUtc: String(
      raw.accessTokenExpiresAtUtc ?? raw.AccessTokenExpiresAtUtc ?? '',
    ),
    refreshToken,
    refreshTokenExpiresAtUtc: String(
      raw.refreshTokenExpiresAtUtc ?? raw.RefreshTokenExpiresAtUtc ?? '',
    ),
    user: normalizeAuthUser(userRaw),
    businesses: Array.isArray(businessesRaw)
      ? businessesRaw.map((item) => normalizeAuthBusiness(item))
      : [],
    isNewUser: pickBoolean(raw, 'isNewUser', 'IsNewUser') ?? false,
    requiresBusinessSetup:
      pickBoolean(raw, 'requiresBusinessSetup', 'RequiresBusinessSetup') ?? false,
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers)
  headers.set('Accept', 'application/json')
  if (init?.body && !headers.has('Content-Type') && !(init.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json')
  }

  const url = `${API_BASE}${path}`
  let res: Response
  try {
    res = await fetch(url, {
      ...init,
      headers,
    })
  } catch (err) {
    console.error('[api] Network error calling', url, err)
    throw new ApiError('Could not reach the server. Is the API running?', 0)
  }

  if (!res.ok) {
    let detail = `API ${res.status}: ${path}`
    try {
      const body = (await res.json()) as {
        message?: string
        title?: string
        Message?: string
        errors?: Record<string, string[]>
      }
      const fieldErrors = body.errors
        ? Object.values(body.errors).flat().filter(Boolean)
        : []
      detail =
        fieldErrors.length > 0
          ? fieldErrors.join(' ')
          : (body.message ?? body.Message ?? body.title ?? detail)
    } catch {
      /* ignore */
    }
    console.error('[api] Request failed:', path, res.status, detail)
    throw new ApiError(detail, res.status)
  }
  if (res.status === 204) {
    return undefined as T
  }
  return res.json() as Promise<T>
}

function getErrorStatus(err: unknown): number | undefined {
  if (err instanceof ApiError) return err.status
  if (err && typeof err === 'object' && 'status' in err) {
    const status = (err as { status: unknown }).status
    return typeof status === 'number' ? status : undefined
  }
  return undefined
}

async function authRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const scopedBusinessId = extractBusinessIdFromPath(path)
  if (scopedBusinessId) {
    await assertBusinessMembership(scopedBusinessId)
  }

  const withBearer = (headersInit?: HeadersInit) => {
    const headers = new Headers(headersInit)
    const token = getAccessToken()
    if (token) {
      headers.set('Authorization', `Bearer ${token}`)
    }
    return headers
  }

  const run = () => request<T>(path, { ...init, headers: withBearer(init?.headers) })

  try {
    return await run()
  } catch (err) {
    const status = getErrorStatus(err)
    if (status === 403 && scopedBusinessId) {
      invalidateOwnedBusinessCache()
      redirectToBusinessStores()
    }

    const apiErr = err as ApiError
    if (!(apiErr instanceof ApiError) || apiErr.status !== 401) {
      throw err
    }

    const refreshToken = getRefreshToken()
    if (!refreshToken) {
      clearAuthTokens()
      clearStoredBusinesses()
      invalidateOwnedBusinessCache()
      throw apiErr
    }

    try {
      if (!refreshInFlight) {
        refreshInFlight = (async () => {
          const raw = await request<Record<string, unknown>>('/auth/refresh', {
            method: 'POST',
            body: JSON.stringify({ refreshToken }),
          })
          const refreshed = normalizeAuthResponse(raw)
          setAuthTokens(
            refreshed.accessToken,
            refreshed.refreshToken,
            refreshed.accessTokenExpiresAtUtc,
            refreshed.refreshTokenExpiresAtUtc,
          )
        })().finally(() => {
          refreshInFlight = null
        })
      }

      await refreshInFlight
      return await run()
    } catch (refreshErr) {
      clearAuthTokens()
      clearStoredBusinesses()
      invalidateOwnedBusinessCache()
      throw refreshErr
    }
  }
}

export interface HealthResponse {
  status: string
  service: string
  timestamp: string
}

export interface BusinessSummary {
  id: string
  name: string
  rating: number
  reviewCount: number
  location: string
  imageUrl: string
  photoUrls?: string[]
}

export interface AuthUserDto {
  id: string
  fullName: string
  email: string
  avatarUrl?: string
  provider: string
}

export interface AuthBusinessDto {
  id: string
  name: string
  role: string
}

export interface MediaBinding {
  entityType: string
  entityId: string
  field: string
  businessId?: string
}

export interface MediaUploadResponse {
  url: string
  storagePath: string
  bucket: string
  binding?: MediaBinding
}

export interface AuthResponse {
  accessToken: string
  accessTokenExpiresAtUtc: string
  refreshToken: string
  refreshTokenExpiresAtUtc: string
  user: AuthUserDto
  businesses: AuthBusinessDto[]
  isNewUser: boolean
  requiresBusinessSetup: boolean
}

export interface EmailLookupResponse {
  email: string
  exists: boolean
  provider?: string
}

export interface PasswordResetResponse {
  message: string
  resetToken?: string
}

export interface OpeningHoursSlot {
  start: string
  end: string
}

export interface OpeningHoursDay {
  day: string
  isOpen: boolean
  slots: OpeningHoursSlot[]
}

export interface BusinessAccountDetail {
  id: string
  name: string
  role: string
  address: string
  city: string
  district: string
  phone: string
  googleMapsUrl?: string
  website?: string
  primaryCategoryId?: string
  relatedCategoryIds?: string[]
  photoUrls?: string[]
  logoUrl?: string
  openingHours?: OpeningHoursDay[]
  serviceBayCount?: number
}

export interface ApiServiceCategory {
  id: string
  name: string
  slug: string
}

export interface ApiTeamMember {
  id: string
  membershipId: string
  name: string
  email: string
  role: string
  joinedAtUtc: string
}

export interface ApiTeamJoinRequest {
  id: string
  userId: string
  name: string
  email: string
  message: string
  status: string
  createdAtUtc: string
}

export interface ApiService {
  id: string
  categoryId?: string | null
  name: string
  durationMin: number
  priceMin?: number | null
  priceMax?: number | null
  includes: string[]
}

export interface UpsertServicePayload {
  name: string
  categoryId?: string | null
  durationMin: number
  priceMin?: number | null
  priceMax?: number | null
  includes: string[]
}

export interface ApiClientVehicle {
  id: string
  make: string
  model: string
  registration: string
}

export interface ApiBusinessClient {
  id: string
  name: string
  email: string
  phone: string
  isBlocked: boolean
  createdAtUtc: string
  vehicles: ApiClientVehicle[]
}

export interface UpsertClientPayload {
  name: string
  email?: string
  phone?: string
  vehicles: { make: string; model: string; registration: string }[]
}

export interface ApiAppointment {
  id: string
  clientId?: string | null
  clientName?: string | null
  serviceId: string
  serviceName: string
  staffName: string
  vehicleLabel: string
  startAtUtc: string
  endAtUtc: string
  status: string
  notes?: string | null
  price: number
}

export interface UpsertAppointmentPayload {
  clientId?: string | null
  serviceId: string
  staffUserId?: string | null
  staffName: string
  vehicleLabel: string
  startAtUtc: string
  endAtUtc: string
  notes?: string | null
  price: number
}

export interface ApiQuoteLineItem {
  id: string
  description: string
  quantity: number
  unitPrice: number
}

export interface ApiQuote {
  id: string
  clientId?: string | null
  clientName?: string | null
  vehicleLabel: string
  description: string
  status: string
  bidAmount?: number | null
  estimateMin?: number | null
  estimateMax?: number | null
  createdAtUtc: string
  updatedAtUtc: string
  photoUrls?: string[]
  lineItems: ApiQuoteLineItem[]
  digitalQuote?: ApiQuoteDigitalDetails | null
}

export type ApiQuoteDigitalDetails = {
  jobType?: string | null
  subtotal: number
  tax: number
  taxRate?: number | null
  discountAmount: number
  discountType?: 'fixed' | 'percent' | null
  discountValue?: number | null
  invoiceNotes?: string | null
  grandTotal: number
  sentAtUtc?: string | null
  validUntilUtc?: string | null
  businessLogoUrl?: string | null
  businessAddress?: string | null
  businessCity?: string | null
  businessDistrict?: string | null
  businessPhone?: string | null
  businessWebsite?: string | null
}

export interface UpsertQuotePayload {
  clientId?: string | null
  vehicleLabel: string
  description: string
  bidAmount?: number | null
  estimateMin?: number | null
  estimateMax?: number | null
  photoUrls?: string[]
  lineItems: { description: string; quantity: number; unitPrice: number }[]
  markAsSent?: boolean
  notifyInbox?: boolean
  digitalQuote?: ApiQuoteDigitalDetails | null
}

export interface SubmitConsumerQuotePayload {
  businessId: string
  vehicleLabel: string
  description: string
  photoUrls?: string[]
}

export interface ApiChatMessage {
  id: string
  sender: 'business' | 'client'
  text: string
  sentAtUtc: string
}

export interface ApiChatThread {
  id: string
  clientId?: string | null
  clientName: string
  clientEmail: string
  vehicleLabel: string
  lastMessage: string
  updatedAtUtc: string
  unread: number
  messages: ApiChatMessage[]
}

export interface ApiNotification {
  id: string
  type: string
  title: string
  body: string
  linkPath?: string | null
  isRead: boolean
  createdAtUtc: string
}

export interface BusinessOverview {
  servicesCount: number
  clientsCount: number
  upcomingAppointments: number
  pendingQuotes: number
  thisMonthRevenue: number
}

export interface UpdateBusinessProfileRequest {
  name: string
  address: string
  city: string
  district: string
  phone: string
  googleMapsUrl?: string
  website?: string
  primaryCategoryId?: string
  relatedCategoryIds?: string[]
  photoUrls?: string[]
  logoUrl?: string
  openingHours?: OpeningHoursDay[]
}

export const api = {
  health: () => request<HealthResponse>('/health'),
  auth: {
    google: async (idToken: string) => {
      const raw = await request<Record<string, unknown>>('/auth/google', {
        method: 'POST',
        body: JSON.stringify({ idToken }),
      })
      return normalizeAuthResponse(raw)
    },
    lookupEmail: (email: string) =>
      request<EmailLookupResponse>('/auth/lookup-email', {
        method: 'POST',
        body: JSON.stringify({ email }),
      }),
    loginEmail: async (email: string, password: string) => {
      const raw = await request<Record<string, unknown>>('/auth/login-email', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      })
      return normalizeAuthResponse(raw)
    },
    registerEmail: async (fullName: string, email: string, password: string) => {
      const raw = await request<Record<string, unknown>>('/auth/register-email', {
        method: 'POST',
        body: JSON.stringify({ fullName, email, password }),
      })
      return normalizeAuthResponse(raw)
    },
    forgotPassword: (email: string) =>
      request<PasswordResetResponse>('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      }),
    resetPassword: (email: string, resetToken: string, newPassword: string) =>
      request<PasswordResetResponse>('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ email, resetToken, newPassword }),
      }),
    me: () =>
      authRequest<{ user: AuthUserDto; businesses: AuthBusinessDto[] }>('/auth/me'),
    refresh: async (refreshToken: string) => {
      const raw = await request<Record<string, unknown>>('/auth/refresh', {
        method: 'POST',
        body: JSON.stringify({ refreshToken }),
      })
      return normalizeAuthResponse(raw)
    },
    logout: (refreshToken: string) =>
      authRequest<void>('/auth/logout', {
        method: 'POST',
        body: JSON.stringify({ refreshToken }),
      }),
  },
  business: {
    my: () => fetchOwnedBusinessDetails(),
    getProfile: (businessId: string) =>
      authRequest<BusinessAccountDetail>(`/business/${businessId}/profile`),
    updateProfile: (businessId: string, payload: UpdateBusinessProfileRequest) =>
      authRequest<BusinessAccountDetail>(`/business/${businessId}/profile`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      }),
    updateSettings: (businessId: string, serviceBayCount: number) =>
      authRequest<void>(`/business/${businessId}/profile/settings`, {
        method: 'PATCH',
        body: JSON.stringify({ serviceBayCount }),
      }),
    overview: (businessId: string) =>
      authRequest<BusinessOverview>(`/business/${businessId}/dashboard/overview`),
    team: {
      list: (businessId: string) =>
        authRequest<ApiTeamMember[]>(`/business/${businessId}/team`),
      requests: (businessId: string) =>
        authRequest<ApiTeamJoinRequest[]>(`/business/${businessId}/team/requests`),
      submitRequest: (businessId: string, message?: string) =>
        authRequest<ApiTeamJoinRequest>(`/business/${businessId}/team/requests`, {
          method: 'POST',
          body: JSON.stringify({ message: message ?? '' }),
        }),
      acceptRequest: (businessId: string, requestId: string, role: string) =>
        authRequest<ApiTeamMember>(`/business/${businessId}/team/requests/${requestId}/accept`, {
          method: 'POST',
          body: JSON.stringify({ role }),
        }),
      declineRequest: (businessId: string, requestId: string) =>
        authRequest<void>(`/business/${businessId}/team/requests/${requestId}/decline`, {
          method: 'POST',
        }),
      invite: (businessId: string, email: string, role: string) =>
        authRequest<ApiTeamMember>(`/business/${businessId}/team/invite`, {
          method: 'POST',
          body: JSON.stringify({ email, role }),
        }),
      updateRole: (businessId: string, memberUserId: string, role: string) =>
        authRequest<ApiTeamMember>(`/business/${businessId}/team/${memberUserId}`, {
          method: 'PATCH',
          body: JSON.stringify({ role }),
        }),
      remove: (businessId: string, memberUserId: string) =>
        authRequest<void>(`/business/${businessId}/team/${memberUserId}`, {
          method: 'DELETE',
        }),
    },

    categories: {
      list: (businessId: string) =>
        authRequest<ApiServiceCategory[]>(`/business/${businessId}/services/categories`),
      create: (businessId: string, name: string) =>
        authRequest<ApiServiceCategory>(`/business/${businessId}/services/categories`, {
          method: 'POST',
          body: JSON.stringify({ name }),
        }),
    },

    services: {
      list: (businessId: string) =>
        authRequest<ApiService[]>(`/business/${businessId}/services`),
      create: (businessId: string, payload: UpsertServicePayload) =>
        authRequest<ApiService>(`/business/${businessId}/services`, {
          method: 'POST',
          body: JSON.stringify(payload),
        }),
      update: (businessId: string, id: string, payload: UpsertServicePayload) =>
        authRequest<ApiService>(`/business/${businessId}/services/${id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        }),
      delete: (businessId: string, id: string) =>
        authRequest<void>(`/business/${businessId}/services/${id}`, { method: 'DELETE' }),
    },

    clients: {
      list: (businessId: string) =>
        authRequest<ApiBusinessClient[]>(`/business/${businessId}/clients`),
      create: (businessId: string, payload: UpsertClientPayload) =>
        authRequest<ApiBusinessClient>(`/business/${businessId}/clients`, {
          method: 'POST',
          body: JSON.stringify(payload),
        }),
      update: (businessId: string, id: string, payload: UpsertClientPayload) =>
        authRequest<ApiBusinessClient>(`/business/${businessId}/clients/${id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        }),
      block: (businessId: string, id: string) =>
        authRequest<void>(`/business/${businessId}/clients/${id}/block`, { method: 'PATCH' }),
      unblock: (businessId: string, id: string) =>
        authRequest<void>(`/business/${businessId}/clients/${id}/unblock`, { method: 'PATCH' }),
      delete: (businessId: string, id: string) =>
        authRequest<void>(`/business/${businessId}/clients/${id}`, { method: 'DELETE' }),
    },

    appointments: {
      list: (businessId: string) =>
        authRequest<ApiAppointment[]>(`/business/${businessId}/appointments`),
      create: (businessId: string, payload: UpsertAppointmentPayload) =>
        authRequest<ApiAppointment>(`/business/${businessId}/appointments`, {
          method: 'POST',
          body: JSON.stringify(payload),
        }),
      update: (businessId: string, id: string, payload: UpsertAppointmentPayload) =>
        authRequest<ApiAppointment>(`/business/${businessId}/appointments/${id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        }),
      updateStatus: (businessId: string, id: string, status: string) =>
        authRequest<void>(`/business/${businessId}/appointments/${id}/status`, {
          method: 'PATCH',
          body: JSON.stringify({ status }),
        }),
      delete: (businessId: string, id: string) =>
        authRequest<void>(`/business/${businessId}/appointments/${id}`, { method: 'DELETE' }),
    },

    quotes: {
      submit: (payload: SubmitConsumerQuotePayload) =>
        authRequest<ApiQuote>('/quotes', {
          method: 'POST',
          body: JSON.stringify(payload),
        }),

      list: (businessId: string) =>
        authRequest<ApiQuote[]>(`/business/${businessId}/quotes`),
      create: (businessId: string, payload: UpsertQuotePayload) =>
        authRequest<ApiQuote>(`/business/${businessId}/quotes`, {
          method: 'POST',
          body: JSON.stringify(payload),
        }),
      update: (businessId: string, id: string, payload: UpsertQuotePayload) =>
        authRequest<ApiQuote>(`/business/${businessId}/quotes/${id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        }),
      updateStatus: (businessId: string, id: string, status: string) =>
        authRequest<void>(`/business/${businessId}/quotes/${id}/status`, {
          method: 'PATCH',
          body: JSON.stringify({ status }),
        }),
      delete: (businessId: string, id: string) =>
        authRequest<void>(`/business/${businessId}/quotes/${id}`, { method: 'DELETE' }),
    },

    chat: {
      threads: (businessId: string) =>
        authRequest<ApiChatThread[]>(`/business/${businessId}/chat/threads`),
      createThread: (businessId: string, clientId: string) =>
        authRequest<ApiChatThread>(`/business/${businessId}/chat/threads`, {
          method: 'POST',
          body: JSON.stringify({ clientId }),
        }),
      sendMessage: (businessId: string, threadId: string, text: string) =>
        authRequest<ApiChatMessage>(
          `/business/${businessId}/chat/threads/${threadId}/messages`,
          {
            method: 'POST',
            body: JSON.stringify({ text }),
          },
        ),
      markRead: (businessId: string, threadId: string) =>
        authRequest<void>(`/business/${businessId}/chat/threads/${threadId}/read`, {
          method: 'PATCH',
        }),
      deleteThread: (businessId: string, threadId: string) =>
        authRequest<void>(`/business/${businessId}/chat/threads/${threadId}`, {
          method: 'DELETE',
        }),
    },

    notifications: {
      list: (businessId: string) =>
        authRequest<ApiNotification[]>(`/business/${businessId}/notifications`),
      markRead: (businessId: string, id: string) =>
        authRequest<void>(`/business/${businessId}/notifications/${id}/read`, {
          method: 'PATCH',
        }),
      markAllRead: (businessId: string) =>
        authRequest<void>(`/business/${businessId}/notifications/read-all`, {
          method: 'PATCH',
        }),
    },
  },
  media: {
    upload: async (
      file: File,
      folder: string,
      options?: {
        bucket?: string
        binding?: MediaBinding
      },
    ): Promise<MediaUploadResponse> => {
      const form = new FormData()
      form.append('file', file)
      form.append('folder', folder)
      if (options?.bucket) form.append('bucket', options.bucket)
      if (options?.binding) {
        form.append('entityType', options.binding.entityType)
        form.append('entityId', options.binding.entityId)
        form.append('field', options.binding.field)
        if (options.binding.businessId) {
          form.append('businessId', options.binding.businessId)
        }
      }
      return authRequest<MediaUploadResponse>('/media/upload', { method: 'POST', body: form })
    },

    replace: async (
      file: File,
      folder: string,
      existingUrl: string,
      options?: {
        bucket?: string
        binding?: MediaBinding
      },
    ): Promise<MediaUploadResponse> => {
      const form = new FormData()
      form.append('file', file)
      form.append('folder', folder)
      form.append('existingUrl', existingUrl)
      if (options?.bucket) form.append('bucket', options.bucket)
      if (options?.binding) {
        form.append('entityType', options.binding.entityType)
        form.append('entityId', options.binding.entityId)
        form.append('field', options.binding.field)
        if (options.binding.businessId) {
          form.append('businessId', options.binding.businessId)
        }
      }
      return authRequest<MediaUploadResponse>('/media/replace', { method: 'PUT', body: form })
    },

    delete: (url: string, binding?: MediaBinding) =>
      authRequest<void>('/media', {
        method: 'DELETE',
        body: JSON.stringify({
          url,
          binding: binding
            ? {
                entityType: binding.entityType,
                entityId: binding.entityId,
                field: binding.field,
                businessId: binding.businessId,
              }
            : undefined,
        }),
      }),
  },

  businesses: {
    recommended: async (): Promise<BusinessSummary[]> => {
      try {
        return await authRequest<BusinessSummary[]>('/businesses/recommended')
      } catch {
        return getAllBusinesses()
      }
    },
    list: async (params?: {
      location?: string
      category?: string
      q?: string
    }): Promise<BusinessSummary[]> => {
      try {
        const qs = new URLSearchParams()
        if (params?.location) qs.set('location', params.location)
        if (params?.category) qs.set('category', params.category)
        const query = qs.toString()
        const list = await authRequest<BusinessSummary[]>(`/businesses${query ? `?${query}` : ''}`)
        if (params?.q) return searchBusinesses(params) as BusinessSummary[]
        return list
      } catch {
        return searchBusinesses(params ?? {})
      }
    },
    getById: async (id: string): Promise<BusinessDetail | null> => {
      try {
        const b = await authRequest<BusinessSummary>(`/businesses/${id}`)
        const local = getBusinessDetail(id)
        const gallery =
          b.photoUrls && b.photoUrls.length > 0
            ? b.photoUrls
            : b.imageUrl
              ? [b.imageUrl]
              : (local?.gallery ?? [])

        if (local) {
          return {
            ...local,
            ...b,
            imageUrl: b.imageUrl || local.imageUrl,
            gallery,
          }
        }

        if (gallery.length > 0) {
          return {
            id: b.id,
            name: b.name,
            rating: b.rating,
            reviewCount: b.reviewCount,
            location: b.location,
            imageUrl: b.imageUrl,
            description: '',
            address: '',
            hours: '',
            phone: '',
            tagline: '',
            aboutExtended: '',
            gallery,
            amenities: [],
            venueType: 'Garage',
            statusLine: '',
            openingHours: [],
          }
        }

        return null
      } catch {
        return getBusinessDetail(id)
      }
    },
  },
}

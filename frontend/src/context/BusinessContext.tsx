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
  api,
  ApiError,
  type ApiAppointment,
  type ApiQuote,
  type UpsertAppointmentPayload,
} from '../api/client'
import {
  type BusinessClient,
  type BusinessService,
  type BusinessWorkspaceProfile,
  type SaleRecord,
  type ServiceCategory,
  type TeamMember,
} from '../data/business'
import type { Booking } from '../data/catalog'
import type { QuoteRequest } from '../data/flows'
import { isBusinessSetupComplete } from '../data/businessSetup'
import { getStoredBusinesses } from '../lib/authSession'
import {
  mapApiAppointmentToBooking,
  mapApiCategory,
  mapApiClient,
  mapApiQuoteToRequest,
  mapApiService,
} from '../lib/businessApiMappers'
import { useBusinessSetup } from './BusinessSetupContext'

function mapApiTeamMember(member: {
  id: string
  name: string
  role: string
  email?: string
  membershipId?: string
  joinedAtUtc?: string
}): TeamMember {
  return {
    id: member.id,
    membershipId: member.membershipId,
    name: member.name,
    email: member.email,
    role: member.role,
    joinedAtUtc: member.joinedAtUtc,
    commissionType: 'percent',
    commissionValue: 0,
  }
}

export type AddBusinessClientInput = {
  name: string
  email?: string
  phone?: string
  vehicle?: { make: string; model: string; registration: string }
}

export type CreateAppointmentInput = {
  serviceId: string
  clientId?: string
  staffUserId?: string
  staffName: string
  vehicleLabel: string
  /** Local date string YYYY-MM-DD */
  date: string
  /** Local time HH:mm */
  time: string
  durationMin: number
  notes?: string
  price: number
}

type BusinessContextValue = {
  businessId: string | null
  loading: boolean
  profile: BusinessWorkspaceProfile | null
  services: BusinessService[]
  serviceCategories: ServiceCategory[]
  clients: BusinessClient[]
  team: TeamMember[]
  sales: SaleRecord[]
  /** DB appointments converted to Booking shape for the workspace pages */
  appointments: Booking[]
  rawAppointments: ApiAppointment[]
  /** DB quotes converted to the quotes-inbox shape */
  quoteRequests: QuoteRequest[]
  rawQuotes: ApiQuote[]
  refresh: () => Promise<void>
  addService: (input: Omit<BusinessService, 'id'>) => void
  updateService: (id: string, patch: Omit<BusinessService, 'id'>) => void
  deleteService: (id: string) => void
  addCategory: (label: string) => void
  addClient: (input: AddBusinessClientInput) => BusinessClient
  deleteClients: (ids: string[]) => void
  blockClients: (ids: string[]) => void
  setServiceBayCount: (count: number) => void
  createAppointment: (input: CreateAppointmentInput) => Promise<Booking | null>
  updateAppointmentDbStatus: (id: string, status: string) => Promise<void>
  updateAppointmentPrice: (id: string, price: number) => Promise<void>
  sendQuote: (
    id: string,
    payload: {
      bidAmount?: number
      lineItems: { description: string; quantity: number; unitPrice: number }[]
      digitalQuote?: import('../lib/quoteDigitalApi').ApiQuoteDigitalDetails
    },
  ) => Promise<boolean>
  createAndSendQuote: (input: {
    clientId?: string
    vehicleLabel: string
    description: string
    bidAmount: number
    lineItems: { description: string; quantity: number; unitPrice: number }[]
    digitalQuote?: import('../lib/quoteDigitalApi').ApiQuoteDigitalDetails
  }) => Promise<ApiQuote | null>
}

const BusinessContext = createContext<BusinessContextValue | null>(null)

function toLocalIso(date: string, time: string): string {
  return new Date(`${date}T${time}:00`).toISOString()
}

const GUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function isValidGuid(value: string | undefined | null): value is string {
  return !!value && GUID_RE.test(value)
}

export function BusinessProvider({ children }: { children: ReactNode }) {
  const { profile: setupProfile } = useBusinessSetup()

  const [businessId, setBusinessId] = useState<string | null>(
    () => getStoredBusinesses()[0]?.id ?? null,
  )
  const [loading, setLoading] = useState(true)
  const [profileData, setProfileData] = useState<BusinessWorkspaceProfile | null>(null)
  const [services, setServices] = useState<BusinessService[]>([])
  const [serviceCategories, setServiceCategories] = useState<ServiceCategory[]>([])
  const [clients, setClients] = useState<BusinessClient[]>([])
  const [rawAppointments, setRawAppointments] = useState<ApiAppointment[]>([])
  const [rawQuotes, setRawQuotes] = useState<ApiQuote[]>([])
  const [team, setTeam] = useState<TeamMember[]>([])
  const [sales] = useState<SaleRecord[]>([])

  const clearWorkspace = useCallback(() => {
    setProfileData(null)
    setServices([])
    setServiceCategories([])
    setClients([])
    setRawAppointments([])
    setRawQuotes([])
    setTeam([])
  }, [])

  const loadAll = useCallback(
    async (id: string) => {
      clearWorkspace()

      const [p, categories, serviceList, clientList, appointmentList, quoteList, teamList] =
        await Promise.all([
          api.business.getProfile(id),
          api.business.categories.list(id),
          api.business.services.list(id),
          api.business.clients.list(id),
          api.business.appointments.list(id),
          api.business.quotes.list(id),
          api.business.team.list(id),
        ])

      const addressLine = [p.address, p.city, p.district].filter(Boolean).join(', ')
      setProfileData({
        id: p.id,
        name: p.name,
        addressLine,
        address: p.address,
        city: p.city,
        district: p.district,
        phone: p.phone,
        logoUrl: p.logoUrl ?? p.photoUrls?.[0] ?? '',
        serviceBayCount: p.serviceBayCount ?? 4,
      })
      setServiceCategories(categories.map(mapApiCategory))
      setServices(serviceList.map(mapApiService))
      setClients(clientList.map(mapApiClient))
      setRawAppointments(appointmentList)
      setRawQuotes(quoteList)
      setTeam(teamList.map(mapApiTeamMember))
    },
    [clearWorkspace],
  )

  const skipBusinessLoadRef = useRef(true)

  useEffect(() => {
    let cancelled = false

    const init = async () => {
      setLoading(true)
      try {
        const owned = await api.business.my()
        if (cancelled) return

        if (owned.length === 0) {
          clearWorkspace()
          setBusinessId(null)
          return
        }

        const allowedIds = new Set(owned.map((b) => b.id))
        const id =
          businessId && allowedIds.has(businessId) ? businessId : owned[0]!.id

        if (id !== businessId) {
          setBusinessId(id)
        }

        if (id) {
          await loadAll(id)
        }
      } catch (err) {
        console.error('[BusinessContext] Failed to load workspace data:', err)
        clearWorkspace()
        if (err instanceof ApiError && err.status === 403 && !cancelled) {
          setBusinessId(null)
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
          skipBusinessLoadRef.current = false
        }
      }
    }

    void init()
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (skipBusinessLoadRef.current || !businessId) return
    void loadAll(businessId)
  }, [businessId, loadAll])

  const refresh = useCallback(async () => {
    if (businessId) await loadAll(businessId)
  }, [businessId, loadAll])

  const profile = useMemo(() => {
    if (profileData) return profileData
    // Only use local setup draft when it matches the active workspace business.
    if (
      businessId &&
      setupProfile?.id === businessId &&
      setupProfile.businessName?.trim()
    ) {
      return {
        id: setupProfile.id,
        name: setupProfile.businessName.trim(),
        addressLine: [setupProfile.city, setupProfile.district].filter(Boolean).join(', '),
        phone: setupProfile.phone.trim(),
        serviceBayCount: 4,
      }
    }
    return null
  }, [profileData, setupProfile, businessId])

  const businessName = profile?.name ?? 'Your business'

  const appointments = useMemo(
    () =>
      rawAppointments.map((a) =>
        mapApiAppointmentToBooking(a, businessId ?? '', businessName),
      ),
    [rawAppointments, businessId, businessName],
  )

  const quoteRequests = useMemo(
    () => rawQuotes.map((q) => mapApiQuoteToRequest(q, businessId ?? '', businessName)),
    [rawQuotes, businessId, businessName],
  )

  /* ——— Services ——— */

  const addService = useCallback(
    (input: Omit<BusinessService, 'id'>) => {
      if (!businessId) return
      void api.business.services
        .create(businessId, {
          name: input.name,
          categoryId: input.category === 'uncategorized' ? null : input.category,
          durationMin: input.durationMin,
          priceMin: input.priceMin ?? null,
          priceMax: input.priceMax ?? null,
          includes: input.includes ?? [],
        })
        .then((created) => setServices((prev) => [...prev, mapApiService(created)]))
        .catch((err) => console.error('[BusinessContext] addService failed:', err))
    },
    [businessId],
  )

  const updateService = useCallback(
    (id: string, patch: Omit<BusinessService, 'id'>) => {
      if (!businessId) return
      // Optimistic update; reconcile with server response
      setServices((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch, id } : s)))
      void api.business.services
        .update(businessId, id, {
          name: patch.name,
          categoryId: patch.category === 'uncategorized' ? null : patch.category,
          durationMin: patch.durationMin,
          priceMin: patch.priceMin ?? null,
          priceMax: patch.priceMax ?? null,
          includes: patch.includes ?? [],
        })
        .then((updated) =>
          setServices((prev) => prev.map((s) => (s.id === id ? mapApiService(updated) : s))),
        )
        .catch((err) => console.error('[BusinessContext] updateService failed:', err))
    },
    [businessId],
  )

  const deleteService = useCallback(
    (id: string) => {
      if (!businessId) return
      setServices((prev) => prev.filter((s) => s.id !== id))
      void api.business.services
        .delete(businessId, id)
        .catch((err) => console.error('[BusinessContext] deleteService failed:', err))
    },
    [businessId],
  )

  const addCategory = useCallback(
    (label: string) => {
      const trimmed = label.trim()
      if (!trimmed || !businessId) return
      if (serviceCategories.some((c) => c.label.toLowerCase() === trimmed.toLowerCase())) {
        return
      }
      void api.business.categories
        .create(businessId, trimmed)
        .then((created) =>
          setServiceCategories((prev) => [...prev, mapApiCategory(created)]),
        )
        .catch((err) => console.error('[BusinessContext] addCategory failed:', err))
    },
    [businessId, serviceCategories],
  )

  /* ——— Clients ——— */

  const addClient = useCallback(
    (input: AddBusinessClientInput) => {
      const trimmedName = input.name.trim()
      const hasVehicle =
        input.vehicle &&
        (input.vehicle.make.trim() ||
          input.vehicle.model.trim() ||
          input.vehicle.registration.trim())

      const optimistic: BusinessClient = {
        id: `tmp-${Date.now()}`,
        name: trimmedName,
        email: input.email?.trim() ?? '',
        phone: input.phone?.trim() ?? '',
        createdAt: new Date().toISOString(),
        vehicles: hasVehicle
          ? [
              {
                id: `tmp-v-${Date.now()}`,
                make: input.vehicle!.make.trim(),
                model: input.vehicle!.model.trim(),
                registration: input.vehicle!.registration.trim(),
                serviceHistory: [],
              },
            ]
          : [],
      }
      setClients((prev) => [optimistic, ...prev])

      if (businessId) {
        void api.business.clients
          .create(businessId, {
            name: trimmedName,
            email: input.email?.trim() || undefined,
            phone: input.phone?.trim() || undefined,
            vehicles: hasVehicle
              ? [
                  {
                    make: input.vehicle!.make.trim(),
                    model: input.vehicle!.model.trim(),
                    registration: input.vehicle!.registration.trim(),
                  },
                ]
              : [],
          })
          .then((created) =>
            setClients((prev) =>
              prev.map((c) => (c.id === optimistic.id ? mapApiClient(created) : c)),
            ),
          )
          .catch((err) => {
            console.error('[BusinessContext] addClient failed:', err)
            setClients((prev) => prev.filter((c) => c.id !== optimistic.id))
          })
      }
      return optimistic
    },
    [businessId],
  )

  const deleteClients = useCallback(
    (ids: string[]) => {
      if (ids.length === 0) return
      const idSet = new Set(ids)
      setClients((prev) => prev.filter((client) => !idSet.has(client.id)))
      if (businessId) {
        for (const id of ids) {
          if (id.startsWith('tmp-')) continue
          void api.business.clients
            .delete(businessId, id)
            .catch((err) => console.error('[BusinessContext] deleteClient failed:', err))
        }
      }
    },
    [businessId],
  )

  const blockClients = useCallback(
    (ids: string[]) => {
      if (ids.length === 0) return
      const idSet = new Set(ids)
      setClients((prev) =>
        prev.map((client) => (idSet.has(client.id) ? { ...client, blocked: true } : client)),
      )
      if (businessId) {
        for (const id of ids) {
          if (id.startsWith('tmp-')) continue
          void api.business.clients
            .block(businessId, id)
            .catch((err) => console.error('[BusinessContext] blockClient failed:', err))
        }
      }
    },
    [businessId],
  )

  /* ——— Settings ——— */

  const setServiceBayCount = useCallback(
    (count: number) => {
      setProfileData((prev) => (prev ? { ...prev, serviceBayCount: count } : prev))
      if (businessId) {
        void api.business
          .updateSettings(businessId, count)
          .catch((err) => console.error('[BusinessContext] setServiceBayCount failed:', err))
      }
    },
    [businessId],
  )

  /* ——— Appointments ——— */

  const createAppointment = useCallback(
    async (input: CreateAppointmentInput): Promise<Booking | null> => {
      if (!businessId) return null
      if (!isValidGuid(input.serviceId)) {
        console.error('[BusinessContext] createAppointment: invalid serviceId', input.serviceId)
        return null
      }

      const clientId = isValidGuid(input.clientId) ? input.clientId : null
      const staffUserId = isValidGuid(input.staffUserId) ? input.staffUserId : null
      const startIso = toLocalIso(input.date, input.time)
      const endIso = new Date(
        new Date(startIso).getTime() + input.durationMin * 60000,
      ).toISOString()

      const payload: UpsertAppointmentPayload = {
        clientId,
        serviceId: input.serviceId,
        staffUserId,
        staffName: input.staffName.trim() || 'Team',
        vehicleLabel: input.vehicleLabel.trim() || 'Walk-in',
        startAtUtc: startIso,
        endAtUtc: endIso,
        notes: input.notes?.trim() || null,
        price: Number.isFinite(input.price) && input.price >= 0 ? input.price : 0,
      }

      try {
        const created = await api.business.appointments.create(businessId, payload)
        setRawAppointments((prev) => [created, ...prev])
        return mapApiAppointmentToBooking(created, businessId, businessName)
      } catch (err) {
        console.error('[BusinessContext] createAppointment failed:', err)
        throw err
      }
    },
    [businessId, businessName],
  )

  const updateAppointmentDbStatus = useCallback(
    async (id: string, status: string) => {
      if (!businessId) return
      setRawAppointments((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status } : a)),
      )
      try {
        await api.business.appointments.updateStatus(businessId, id, status)
      } catch (err) {
        console.error('[BusinessContext] updateAppointmentDbStatus failed:', err)
      }
    },
    [businessId],
  )

  const updateAppointmentPrice = useCallback(
    async (id: string, price: number) => {
      if (!businessId || !Number.isFinite(price) || price < 0) return

      let snapshot: ApiAppointment | undefined
      setRawAppointments((prev) => {
        snapshot = prev.find((a) => a.id === id)
        return prev.map((a) => (a.id === id ? { ...a, price } : a))
      })
      if (!snapshot) return

      const payload: UpsertAppointmentPayload = {
        clientId: snapshot.clientId ?? null,
        serviceId: snapshot.serviceId,
        staffName: snapshot.staffName,
        vehicleLabel: snapshot.vehicleLabel,
        startAtUtc: snapshot.startAtUtc,
        endAtUtc: snapshot.endAtUtc,
        notes: snapshot.notes ?? null,
        price,
      }

      try {
        const updated = await api.business.appointments.update(businessId, id, payload)
        setRawAppointments((prev) => prev.map((a) => (a.id === id ? updated : a)))
      } catch (err) {
        console.error('[BusinessContext] updateAppointmentPrice failed:', err)
        setRawAppointments((prev) =>
          prev.map((a) => (a.id === id ? snapshot! : a)),
        )
        throw err
      }
    },
    [businessId],
  )

  /* ——— Quotes ——— */

  const sendQuote = useCallback(
    async (
      id: string,
      payload: {
        bidAmount?: number
        lineItems: { description: string; quantity: number; unitPrice: number }[]
        digitalQuote?: import('../lib/quoteDigitalApi').ApiQuoteDigitalDetails
      },
    ) => {
      if (!businessId) return false
      const quote = rawQuotes.find((q) => q.id === id)
      if (!quote) return false

      try {
        const updated = await api.business.quotes.update(businessId, id, {
          clientId: quote.clientId ?? null,
          vehicleLabel: quote.vehicleLabel,
          description: quote.description,
          bidAmount: payload.bidAmount ?? null,
          estimateMin: quote.estimateMin ?? null,
          estimateMax: quote.estimateMax ?? null,
          lineItems: payload.lineItems,
          markAsSent: true,
          digitalQuote: payload.digitalQuote ?? null,
        })
        setRawQuotes((prev) =>
          prev.map((q) => (q.id === id ? { ...updated, status: 'Sent' } : q)),
        )
        return true
      } catch (err) {
        console.error('[BusinessContext] sendQuote failed:', err)
        return false
      }
    },
    [businessId, rawQuotes],
  )

  const createAndSendQuote = useCallback(
    async (input: {
      clientId?: string
      vehicleLabel: string
      description: string
      bidAmount: number
      lineItems: { description: string; quantity: number; unitPrice: number }[]
      digitalQuote?: import('../lib/quoteDigitalApi').ApiQuoteDigitalDetails
    }) => {
      if (!businessId) return null
      try {
        const created = await api.business.quotes.create(businessId, {
          clientId: input.clientId ?? null,
          vehicleLabel: input.vehicleLabel,
          description: input.description,
          bidAmount: input.bidAmount,
          photoUrls: [],
          lineItems: input.lineItems,
          markAsSent: true,
          notifyInbox: false,
          digitalQuote: input.digitalQuote ?? null,
        })
        setRawQuotes((prev) => [created, ...prev])
        return created
      } catch (err) {
        console.error('[BusinessContext] createAndSendQuote failed:', err)
        throw err
      }
    },
    [businessId],
  )

  const value = useMemo(
    () => ({
      businessId,
      loading,
      profile,
      services,
      serviceCategories,
      clients,
      team,
      sales,
      appointments,
      rawAppointments,
      quoteRequests,
      rawQuotes,
      refresh,
      addService,
      updateService,
      deleteService,
      addCategory,
      addClient,
      deleteClients,
      blockClients,
      setServiceBayCount,
      createAppointment,
      updateAppointmentDbStatus,
      updateAppointmentPrice,
      sendQuote,
      createAndSendQuote,
    }),
    [
      businessId,
      loading,
      profile,
      services,
      serviceCategories,
      clients,
      team,
      sales,
      appointments,
      rawAppointments,
      quoteRequests,
      rawQuotes,
      refresh,
      addService,
      updateService,
      deleteService,
      addCategory,
      addClient,
      deleteClients,
      blockClients,
      setServiceBayCount,
      createAppointment,
      updateAppointmentDbStatus,
      updateAppointmentPrice,
      sendQuote,
      createAndSendQuote,
    ],
  )

  return <BusinessContext.Provider value={value}>{children}</BusinessContext.Provider>
}

export function useBusiness() {
  const ctx = useContext(BusinessContext)
  if (!ctx) throw new Error('useBusiness must be used within BusinessProvider')
  return ctx
}

export function useBusinessSetupReady(): boolean {
  const { profile } = useBusinessSetup()
  return isBusinessSetupComplete(profile)
}

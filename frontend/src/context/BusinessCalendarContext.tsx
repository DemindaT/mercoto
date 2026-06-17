import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { BlockedTime, CalendarEvent, ServiceCenterClosure } from '../data/businessCalendar'
import type { Booking } from '../data/catalog'
import {
  blockedToCalendarEvent,
  bookingToCalendarEvent,
  closureToCalendarEvent,
} from '../lib/businessCalendarUtils'
import { readJson, writeJson } from '../lib/storage'
import { useApp } from './AppContext'
import { useBusiness } from './BusinessContext'

const BLOCKED_KEY = 'mercoto_business_blocked'
const CLOSURES_KEY = 'mercoto_business_closures'
const CLOSED_KEY_LEGACY = 'mercoto_business_closed_dates'

function loadClosures(): ServiceCenterClosure[] {
  const stored = readJson<ServiceCenterClosure[]>(CLOSURES_KEY, [])
  if (stored.length > 0) return stored
  const legacy = readJson<string[]>(CLOSED_KEY_LEGACY, [])
  return legacy.map((date) => ({
    id: `legacy-${date}`,
    date,
    allDay: true,
    label: 'Closed',
  }))
}

type BusinessCalendarContextValue = {
  blockedTimes: BlockedTime[]
  closures: ServiceCenterClosure[]
  events: CalendarEvent[]
  addBlockedTime: (input: Omit<BlockedTime, 'id'>) => void
  removeBlockedTime: (id: string) => void
  addClosure: (input: Omit<ServiceCenterClosure, 'id'>) => void
  removeClosure: (id: string) => void
  createPartnerAppointment: (input: {
    staffId: string
    clientId?: string
    serviceId: string
    date: string
    time: string
    durationMin: number
    notes?: string
    walkInLabel?: string
    vehicleLabel?: string
  }) => Promise<Booking | null>
  reassignAppointmentStaff: (bookingId: string, staffId: string) => void
}

const BusinessCalendarContext = createContext<BusinessCalendarContextValue | null>(null)

export function BusinessCalendarProvider({ children }: { children: ReactNode }) {
  const { bookings, assignBookingStaff } = useApp()
  const { profile, services, clients, team, appointments, createAppointment } = useBusiness()

  const [blockedTimes, setBlockedTimes] = useState<BlockedTime[]>(() =>
    readJson(BLOCKED_KEY, []),
  )
  const [closures, setClosures] = useState<ServiceCenterClosure[]>(loadClosures)

  const defaultStaffId = team[0]?.id ?? ''
  const businessId = profile?.id ?? ''

  const partnerBookings = useMemo(() => {
    const local = bookings.filter(
      (b) => b.status !== 'cancelled' && businessId !== '' && b.businessId === businessId,
    )
    const dbActive = appointments.filter((b) => b.status !== 'cancelled')
    const dbIds = new Set(dbActive.map((b) => b.id))
    return [...dbActive, ...local.filter((b) => !dbIds.has(b.id))]
  }, [bookings, appointments, businessId])

  const events = useMemo(() => {
    // DB appointments only store the staff name — resolve to a team column by name.
    const staffIdFor = (staffName?: string) =>
      team.find((t) => t.name.trim().toLowerCase() === (staffName ?? '').trim().toLowerCase())
        ?.id ?? defaultStaffId
    const fromBookings = partnerBookings
      .map((b) => bookingToCalendarEvent(b, b.staffId ?? staffIdFor(b.staffName)))
      .filter((e): e is CalendarEvent => e != null)
    const fromBlocked = blockedTimes.map(blockedToCalendarEvent)
    const fromClosures = team.flatMap((member) =>
      closures.map((c) => closureToCalendarEvent(c, member.id)),
    )
    return [...fromBookings, ...fromBlocked, ...fromClosures]
  }, [partnerBookings, blockedTimes, closures, defaultStaffId, team])

  const persistBlocked = useCallback((next: BlockedTime[]) => {
    setBlockedTimes(next)
    writeJson(BLOCKED_KEY, next)
  }, [])

  const persistClosures = useCallback((next: ServiceCenterClosure[]) => {
    setClosures(next)
    writeJson(CLOSURES_KEY, next)
  }, [])

  const addBlockedTime = useCallback(
    (input: Omit<BlockedTime, 'id'>) => {
      const entry: BlockedTime = { ...input, id: `blk-${Date.now()}` }
      persistBlocked([...blockedTimes, entry])
    },
    [blockedTimes, persistBlocked],
  )

  const removeBlockedTime = useCallback(
    (id: string) => {
      persistBlocked(blockedTimes.filter((b) => b.id !== id))
    },
    [blockedTimes, persistBlocked],
  )

  const addClosure = useCallback(
    (input: Omit<ServiceCenterClosure, 'id'>) => {
      const entry: ServiceCenterClosure = { ...input, id: `cls-${Date.now()}` }
      persistClosures([...closures, entry])
    },
    [closures, persistClosures],
  )

  const removeClosure = useCallback(
    (id: string) => {
      persistClosures(closures.filter((c) => c.id !== id))
    },
    [closures, persistClosures],
  )

  const createPartnerAppointment = useCallback(
    async (input: {
      staffId: string
      clientId?: string
      serviceId: string
      date: string
      time: string
      durationMin: number
      notes?: string
      walkInLabel?: string
      vehicleLabel?: string
    }) => {
      const service = services.find((s) => s.id === input.serviceId)
      if (!service) return null

      const client = input.clientId ? clients.find((c) => c.id === input.clientId) : undefined
      const vehicle = client?.vehicles[0]
      const staff = team.find((t) => t.id === input.staffId)

      let vehicleLabel = input.vehicleLabel?.trim()
      if (!vehicleLabel) {
        if (vehicle) {
          vehicleLabel = `${vehicle.make} ${vehicle.model} · ${vehicle.registration}`
        } else if (client) {
          vehicleLabel = client.name
        } else {
          const walkIn = input.walkInLabel?.trim()
          vehicleLabel = walkIn || 'Walk-in'
        }
      }

      return createAppointment({
        serviceId: service.id,
        clientId: input.clientId,
        staffUserId: staff?.id,
        staffName: staff?.name ?? 'Team',
        vehicleLabel,
        date: input.date,
        time: input.time,
        durationMin: input.durationMin,
        notes: input.notes,
        price: service.priceMin ?? service.priceMax ?? 0,
      })
    },
    [createAppointment, clients, services, team],
  )

  const reassignAppointmentStaff = useCallback(
    (bookingId: string, staffId: string) => {
      const staff = team.find((t) => t.id === staffId)
      if (!staff) return
      assignBookingStaff(bookingId, staffId, staff.name)
    },
    [assignBookingStaff, team],
  )

  const value = useMemo(
    () => ({
      blockedTimes,
      closures,
      events,
      addBlockedTime,
      removeBlockedTime,
      addClosure,
      removeClosure,
      createPartnerAppointment,
      reassignAppointmentStaff,
    }),
    [
      blockedTimes,
      closures,
      events,
      addBlockedTime,
      removeBlockedTime,
      addClosure,
      removeClosure,
      createPartnerAppointment,
      reassignAppointmentStaff,
    ],
  )

  return (
    <BusinessCalendarContext.Provider value={value}>
      {children}
    </BusinessCalendarContext.Provider>
  )
}

export function useBusinessCalendar() {
  const ctx = useContext(BusinessCalendarContext)
  if (!ctx) {
    throw new Error('useBusinessCalendar must be used within BusinessCalendarProvider')
  }
  return ctx
}

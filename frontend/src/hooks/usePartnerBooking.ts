import { useMemo } from 'react'
import type { Booking } from '../data/catalog'
import { useApp } from '../context/AppContext'
import { useBusiness } from '../context/BusinessContext'

/** Resolve a booking for the active business workspace (DB + local demo bookings). */
export function usePartnerBooking(bookingId: string | null | undefined): Booking | undefined {
  const { profile, appointments } = useBusiness()
  const { getBooking } = useApp()
  const businessId = profile?.id ?? ''

  return useMemo(() => {
    if (!bookingId || !businessId) return undefined

    const fromDb = appointments.find((b) => b.id === bookingId && b.businessId === businessId)
    if (fromDb) return fromDb

    const local = getBooking(bookingId)
    return local?.businessId === businessId ? local : undefined
  }, [appointments, bookingId, businessId, getBooking])
}

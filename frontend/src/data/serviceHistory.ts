import type { Booking } from './catalog'

export interface ServiceHistoryEntry {
  id: string
  bookingId: string
  vehicleId: string
  vehicleLabel: string
  businessName: string
  serviceSummary: string
  completedAt: string
  totalPaid: number
  invoicePaid: boolean
  rated: boolean
  photoCount: number
}

export function bookingToHistoryEntry(b: Booking): ServiceHistoryEntry | null {
  if (!b.invoicePaid && b.status !== 'completed' && b.servicePhase !== 'completed') return null
  return {
    id: `sh-${b.id}`,
    bookingId: b.id,
    vehicleId: b.vehicleId ?? '',
    vehicleLabel: b.vehicleLabel ?? '',
    businessName: b.businessName,
    serviceSummary: b.serviceName,
    completedAt: b.createdAt,
    totalPaid: b.price,
    invoicePaid: !!b.invoicePaid,
    rated: !!b.rated,
    photoCount: b.trackerEvents?.filter((e) => e.imageUrl).length ?? 0,
  }
}

import type {
  ApiAppointment,
  ApiBusinessClient,
  ApiQuote,
  ApiService,
  ApiServiceCategory,
} from '../api/client'
import type { Booking } from '../data/catalog'
import type { BusinessClient, BusinessService, ServiceCategory } from '../data/business'
import type { QuoteRequest, QuoteStatus as FlowQuoteStatus } from '../data/flows'

export function mapApiCategory(category: ApiServiceCategory): ServiceCategory {
  return { id: category.id, label: category.name }
}

/** Merge DB-backed bookings with locally created ones, deduped by id (DB wins). */
export function mergeBookingSources(dbBookings: Booking[], local: Booking[]): Booking[] {
  const ids = new Set(dbBookings.map((b) => b.id))
  return [...dbBookings, ...local.filter((b) => !ids.has(b.id))]
}

/** Merge DB-backed quote requests with locally stored ones, deduped by id (DB wins). */
export function mergeQuoteSources(
  dbQuotes: QuoteRequest[],
  local: QuoteRequest[],
): QuoteRequest[] {
  const ids = new Set(dbQuotes.map((q) => q.id))
  return [...dbQuotes, ...local.filter((q) => !ids.has(q.id))]
}

export function mapApiService(service: ApiService): BusinessService {
  return {
    id: service.id,
    name: service.name,
    durationMin: service.durationMin,
    category: service.categoryId ?? 'uncategorized',
    includes: service.includes.length > 0 ? service.includes : undefined,
    priceMin: service.priceMin ?? undefined,
    priceMax: service.priceMax ?? undefined,
  }
}

export function mapApiClient(client: ApiBusinessClient): BusinessClient {
  return {
    id: client.id,
    name: client.name,
    email: client.email,
    phone: client.phone,
    createdAt: client.createdAtUtc,
    blocked: client.isBlocked || undefined,
    vehicles: client.vehicles.map((v) => ({
      id: v.id,
      make: v.make,
      model: v.model,
      registration: v.registration,
      serviceHistory: [],
    })),
  }
}

function pad(n: number): string {
  return String(n).padStart(2, '0')
}

/** Convert a DB appointment into the Booking shape used across business pages. */
export function mapApiAppointmentToBooking(
  appointment: ApiAppointment,
  businessId: string,
  businessName: string,
): Booking {
  const start = new Date(appointment.startAtUtc)
  const end = new Date(appointment.endAtUtc)
  const durationMinutes = Math.max(
    15,
    Math.round((end.getTime() - start.getTime()) / 60000),
  )

  const statusKey = appointment.status.toLowerCase()
  let status: Booking['status'] = 'upcoming'
  let appointmentStatus: Booking['appointmentStatus'] = 'booked'

  switch (statusKey) {
    case 'confirmed':
      appointmentStatus = 'confirmed'
      break
    case 'arrived':
      appointmentStatus = 'arrived'
      break
    case 'inprogress':
      status = 'in_progress'
      appointmentStatus = 'started'
      break
    case 'completed':
      status = 'completed'
      appointmentStatus = 'started'
      break
    case 'cancelled':
      status = 'cancelled'
      break
    case 'noshow':
      appointmentStatus = 'no_show'
      break
    default:
      break
  }

  return {
    id: appointment.id,
    businessId,
    businessName,
    businessImageUrl: '',
    serviceId: appointment.serviceId,
    serviceName: appointment.serviceName,
    staffId: null,
    staffName: appointment.staffName || 'Team',
    vehicleLabel: appointment.vehicleLabel || (appointment.clientName ?? 'Walk-in'),
    date: `${start.getFullYear()}-${pad(start.getMonth() + 1)}-${pad(start.getDate())}`,
    time: `${pad(start.getHours())}:${pad(start.getMinutes())}`,
    status,
    price: appointment.price,
    location: '',
    durationMinutes,
    createdAt: appointment.startAtUtc,
    appointmentStatus,
  }
}

function mapDbQuoteStatus(status: string): FlowQuoteStatus {
  switch (status.toLowerCase()) {
    case 'sent':
      return 'bid_received'
    case 'accepted':
      return 'accepted'
    case 'declined':
    case 'closed':
      return 'declined'
    default:
      return 'pending'
  }
}

/** Convert a DB quote into the QuoteRequest shape used by the quotes inbox. */
export function mapApiQuoteToRequest(
  quote: ApiQuote,
  businessId: string,
  businessName: string,
): QuoteRequest {
  const subtotal = quote.lineItems.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0,
  )

  return {
    id: quote.id,
    businessId,
    businessName,
    businessImageUrl: '',
    vehicleLabel: quote.vehicleLabel,
    jobType: quote.digitalQuote?.jobType as QuoteRequest['jobType'],
    description: quote.description,
    photoUrls: quote.photoUrls ?? [],
    status: mapDbQuoteStatus(quote.status),
    createdAt: quote.createdAtUtc,
    bidAmount: quote.bidAmount ?? undefined,
    estimateMin: quote.estimateMin ?? undefined,
    estimateMax: quote.estimateMax ?? undefined,
    digitalQuote:
      quote.digitalQuote
        ? {
            lineItems: quote.lineItems.map((item) => ({
              id: item.id,
              description: item.description,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
            })),
            subtotal: quote.digitalQuote.subtotal,
            tax: quote.digitalQuote.tax,
            taxRate: quote.digitalQuote.taxRate ?? undefined,
            discountAmount: quote.digitalQuote.discountAmount,
            discountType: quote.digitalQuote.discountType ?? undefined,
            discountValue: quote.digitalQuote.discountValue ?? undefined,
            grandTotal: quote.digitalQuote.grandTotal,
            invoiceNotes: quote.digitalQuote.invoiceNotes ?? undefined,
            sentAt: quote.digitalQuote.sentAtUtc ?? quote.updatedAtUtc,
            validUntil: quote.digitalQuote.validUntilUtc ?? undefined,
          }
        : quote.lineItems.length > 0
          ? {
              lineItems: quote.lineItems.map((item) => ({
                id: item.id,
                description: item.description,
                quantity: item.quantity,
                unitPrice: item.unitPrice,
              })),
              subtotal,
              tax: 0,
              grandTotal: quote.bidAmount ?? subtotal,
              sentAt: quote.updatedAtUtc,
            }
          : undefined,
  }
}

import type { Booking } from '../data/catalog'
import type { BusinessClient } from '../data/business'
import { addDays, parseDateString, toDateString } from './businessCalendarUtils'
import { getBookingServiceLines, sumBookingServiceTotal } from './bookingServices'

export type AppointmentListItem = {
  id: string
  date: string
  time: string
  clientName: string
  vehicleLabel: string
  serviceName: string
  staffName: string
  amount: number
  status: Booking['status']
  appointmentStatus?: Booking['appointmentStatus']
}

export type AppointmentSort = 'date-desc' | 'date-asc' | 'client-asc'

export type AppointmentStatusFilter =
  | 'all'
  | 'booked'
  | 'confirmed'
  | 'arrived'
  | 'started'
  | 'in_progress'
  | 'completed'
  | 'no_show'
  | 'cancelled'

export const APPOINTMENT_STATUS_FILTER_OPTIONS: {
  value: AppointmentStatusFilter
  label: string
}[] = [
  { value: 'all', label: 'All statuses' },
  { value: 'booked', label: 'Booked' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'arrived', label: 'Arrived' },
  { value: 'started', label: 'Started' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'no_show', label: 'No show' },
  { value: 'cancelled', label: 'Cancelled' },
]

function bookingAmount(booking: Booking): number {
  return sumBookingServiceTotal(getBookingServiceLines(booking))
}

export function resolveAppointmentClientName(
  booking: Booking,
  clients: BusinessClient[],
): string {
  const label = booking.vehicleLabel?.trim() ?? ''

  for (const client of clients) {
    if (client.vehicles.some((vehicle) => label.includes(vehicle.registration))) {
      return client.name
    }
    if (label.toLowerCase() === client.name.toLowerCase()) {
      return client.name
    }
  }

  if (!label) return 'Walk-in'
  if (label.toLowerCase() === 'walk-in') return 'Walk-in'

  const parts = label.split(' · ')
  if (parts.length > 1) {
    const first = parts[0]?.trim() ?? ''
    const looksLikeVehicle = /\d/.test(first) || /toyota|honda|nissan|bmw|mercedes/i.test(first)
    if (first && !looksLikeVehicle) return first
  }

  return parts[0]?.trim() || label
}

export function resolveAppointmentVehicle(booking: Booking): string {
  const label = booking.vehicleLabel?.trim()
  if (!label) return '—'
  if (label.toLowerCase() === 'walk-in') return '—'
  return label
}

export function toAppointmentListItem(
  booking: Booking,
  clients: BusinessClient[],
): AppointmentListItem {
  return {
    id: booking.id,
    date: booking.date,
    time: booking.time,
    clientName: resolveAppointmentClientName(booking, clients),
    vehicleLabel: resolveAppointmentVehicle(booking),
    serviceName: booking.serviceName,
    staffName: booking.staffName,
    amount: bookingAmount(booking),
    status: booking.status,
    appointmentStatus: booking.appointmentStatus,
  }
}

export function getPartnerAppointmentBookings(
  bookings: Booking[],
  businessId: string,
  _businessName: string,
): Booking[] {
  return bookings.filter((b) => businessId !== '' && b.businessId === businessId)
}

export function resolveAppointmentStatusKey(booking: Booking): AppointmentStatusFilter {
  if (booking.status === 'cancelled') return 'cancelled'
  if (booking.status === 'completed') return 'completed'
  if (booking.status === 'in_progress') return 'in_progress'
  if (booking.appointmentStatus === 'no_show') return 'no_show'
  if (booking.appointmentStatus === 'started') return 'started'
  if (booking.appointmentStatus === 'arrived') return 'arrived'
  if (booking.appointmentStatus === 'confirmed') return 'confirmed'
  return 'booked'
}

function matchesAppointmentStatusFilter(
  booking: Booking,
  statusFilter: AppointmentStatusFilter,
): boolean {
  if (statusFilter === 'all') return true
  return resolveAppointmentStatusKey(booking) === statusFilter
}

export function filterAppointmentBookings(
  bookings: Booking[],
  query: string,
  clients: BusinessClient[],
  dateFilter: string | null = null,
  statusFilter: AppointmentStatusFilter = 'all',
): Booking[] {
  let result = bookings.filter((booking) => matchesAppointmentStatusFilter(booking, statusFilter))

  if (dateFilter) {
    result = result.filter((booking) => booking.date === dateFilter)
  }

  const q = query.trim().toLowerCase()
  if (!q) return result

  return result.filter((booking) => {
    const item = toAppointmentListItem(booking, clients)
    const haystack = [
      item.clientName,
      item.vehicleLabel,
      item.serviceName,
      item.staffName,
      item.time,
    ]
      .join(' ')
      .toLowerCase()

    return haystack.includes(q)
  })
}

export function sortAppointmentBookings(
  bookings: Booking[],
  sort: AppointmentSort,
  clients: BusinessClient[] = [],
): Booking[] {
  const sorted = [...bookings]
  sorted.sort((a, b) => {
    if (sort === 'client-asc') {
      const nameA = resolveAppointmentClientName(a, clients)
      const nameB = resolveAppointmentClientName(b, clients)
      const compare = nameA.localeCompare(nameB, undefined, { sensitivity: 'base' })
      if (compare !== 0) return compare
      return a.time.localeCompare(b.time)
    }

    const dateCompare = a.date.localeCompare(b.date)
    if (dateCompare !== 0) {
      return sort === 'date-asc' ? dateCompare : -dateCompare
    }

    const timeCompare = a.time.localeCompare(b.time)
    return sort === 'date-asc' ? timeCompare : -timeCompare
  })
  return sorted
}

export function groupAppointmentsByDate(
  bookings: Booking[],
  sort: AppointmentSort = 'date-desc',
  clients: BusinessClient[] = [],
): { date: string; items: Booking[] }[] {
  const groups = new Map<string, Booking[]>()
  for (const booking of bookings) {
    const list = groups.get(booking.date) ?? []
    list.push(booking)
    groups.set(booking.date, list)
  }

  const groupSort = sort === 'date-asc' ? 1 : -1

  return [...groups.entries()]
    .sort(([a], [b]) => groupSort * a.localeCompare(b))
    .map(([date, items]) => ({
      date,
      items:
        sort === 'client-asc'
          ? [...items].sort((a, b) =>
              resolveAppointmentClientName(a, clients).localeCompare(
                resolveAppointmentClientName(b, clients),
                undefined,
                { sensitivity: 'base' },
              ),
            )
          : [...items].sort((a, b) => a.time.localeCompare(b.time)),
    }))
}

export function formatAppointmentDateHeading(dateStr: string, today = new Date()): string {
  const todayStr = toDateString(today)
  const tomorrowStr = toDateString(addDays(today, 1))
  const yesterdayStr = toDateString(addDays(today, -1))

  if (dateStr === todayStr) return 'Today'
  if (dateStr === tomorrowStr) return 'Tomorrow'
  if (dateStr === yesterdayStr) return 'Yesterday'

  return parseDateString(dateStr).toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export function formatAppointmentTime(time: string): string {
  const [h, m] = time.split(':').map(Number)
  const date = new Date()
  date.setHours(h ?? 0, m ?? 0, 0, 0)
  return date.toLocaleTimeString('en-GB', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
}

export function appointmentStatusLabel(item: AppointmentListItem): string {
  if (item.status === 'cancelled') return 'Cancelled'
  if (item.status === 'completed') return 'Completed'
  if (item.status === 'in_progress') return 'In progress'
  if (item.appointmentStatus === 'confirmed') return 'Confirmed'
  if (item.appointmentStatus === 'arrived') return 'Arrived'
  if (item.appointmentStatus === 'started') return 'Started'
  if (item.appointmentStatus === 'no_show') return 'No show'
  return 'Booked'
}

export function appointmentStatusTone(item: AppointmentListItem): string {
  if (item.status === 'cancelled') return 'muted'
  if (item.status === 'completed') return 'completed'
  if (item.status === 'in_progress' || item.appointmentStatus === 'started') return 'active'
  if (item.appointmentStatus === 'no_show') return 'muted'
  return 'upcoming'
}

/** Cancelled and no-show rows render as faded / inactive in the list. */
export function appointmentRowIsInactive(item: AppointmentListItem): boolean {
  return item.status === 'cancelled' || item.appointmentStatus === 'no_show'
}

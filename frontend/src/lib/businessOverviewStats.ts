import type { Booking } from '../data/catalog'
import { addDays, parseDateString, toDateString } from './businessCalendarUtils'
import { getBookingServiceLines, sumBookingServiceTotal } from './bookingServices'

export type DaySalesPoint = {
  date: string
  label: string
  amount: number
}

export type OverviewAppointment = {
  id: string
  date: string
  time: string
  clientLabel: string
  serviceName: string
  staffName: string
  amount: number
  status: Booking['status']
}

export type ServiceRank = {
  name: string
  count: number
  revenue: number
}

export type ActivityItem = {
  id: string
  at: string
  title: string
  detail: string
  tone: 'success' | 'info' | 'warn' | 'neutral'
}

function bookingAmount(booking: Booking): number {
  return sumBookingServiceTotal(getBookingServiceLines(booking))
}

function parseBookingDateTime(booking: Booking): number {
  const [h, m] = booking.time.split(':').map(Number)
  const d = parseDateString(booking.date)
  d.setHours(h || 0, m || 0, 0, 0)
  return d.getTime()
}

function isPartnerBooking(booking: Booking, businessId: string): boolean {
  return businessId !== '' && booking.businessId === businessId
}

export function getOverviewBookings(
  bookings: Booking[],
  businessId: string,
  _businessName: string,
): Booking[] {
  return bookings.filter(
    (b) => b.status !== 'cancelled' && isPartnerBooking(b, businessId),
  )
}

export function getLast7DaySales(bookings: Booking[]): DaySalesPoint[] {
  const today = new Date()
  const totals = new Map<string, number>()

  for (const b of bookings) {
    if (b.status !== 'completed') continue
    totals.set(b.date, (totals.get(b.date) ?? 0) + bookingAmount(b))
  }

  return Array.from({ length: 7 }, (_, i) => {
    const d = addDays(today, i - 6)
    const date = toDateString(d)
    return {
      date,
      label: d.toLocaleDateString('en-GB', { weekday: 'short' }),
      amount: totals.get(date) ?? 0,
    }
  })
}

export function getTodayStats(bookings: Booking[], todayStr: string) {
  const todayBookings = bookings.filter((b) => b.date === todayStr)
  const appointments = todayBookings.filter((b) => b.status !== 'cancelled')
  const sales = todayBookings
    .filter((b) => b.status === 'completed')
    .reduce((sum, b) => sum + bookingAmount(b), 0)

  return {
    appointmentCount: appointments.length,
    sales,
  }
}

export function getNextAppointmentToday(
  bookings: Booking[],
  todayStr: string,
  now = new Date(),
): OverviewAppointment | null {
  const nowMs = now.getTime()
  const upcoming = bookings
    .filter(
      (b) =>
        b.date === todayStr &&
        b.status !== 'cancelled' &&
        b.status !== 'completed' &&
        parseBookingDateTime(b) >= nowMs,
    )
    .sort((a, b) => parseBookingDateTime(a) - parseBookingDateTime(b))

  const next = upcoming[0]
  if (!next) return null
  return toOverviewAppointment(next)
}

export function getUpcomingAppointments(
  bookings: Booking[],
  fromDateStr: string,
  days = 7,
): OverviewAppointment[] {
  const start = parseDateString(fromDateStr)
  const end = addDays(start, days - 1)
  const endStr = toDateString(end)

  return bookings
    .filter(
      (b) =>
        b.date >= fromDateStr &&
        b.date <= endStr &&
        b.status !== 'cancelled' &&
        b.status !== 'completed',
    )
    .sort((a, b) => parseBookingDateTime(a) - parseBookingDateTime(b))
    .map(toOverviewAppointment)
}

function toOverviewAppointment(b: Booking): OverviewAppointment {
  return {
    id: b.id,
    date: b.date,
    time: b.time,
    clientLabel: b.vehicleLabel ?? 'Walk-in',
    serviceName: b.serviceName,
    staffName: b.staffName,
    amount: bookingAmount(b),
    status: b.status,
  }
}

export function getTopServices(bookings: Booking[], limit = 5): ServiceRank[] {
  const map = new Map<string, ServiceRank>()
  for (const b of bookings) {
    if (b.status === 'cancelled') continue
    const existing = map.get(b.serviceName) ?? { name: b.serviceName, count: 0, revenue: 0 }
    existing.count += 1
    if (b.status === 'completed') existing.revenue += bookingAmount(b)
    map.set(b.serviceName, existing)
  }
  return [...map.values()].sort((a, b) => b.count - a.count || b.revenue - a.revenue).slice(0, limit)
}

export type TeamWorkload = {
  staffId: string
  staffName: string
  todayCount: number
  weekCount: number
  revenue: number
}

export type ExtendedStats = {
  avgTicket: number
  completionRate: number
  inProgressCount: number
  weekAppointmentCount: number
  expectedTodayRevenue: number
  salesTrendPct: number | null
}

export function getTodaySchedule(
  bookings: Booking[],
  todayStr: string,
): OverviewAppointment[] {
  return bookings
    .filter((b) => b.date === todayStr && b.status !== 'cancelled')
    .sort((a, b) => parseBookingDateTime(a) - parseBookingDateTime(b))
    .map(toOverviewAppointment)
}

/** DB appointments carry only the staff name; local bookings carry staffId. */
export function bookingMatchesStaff(
  booking: Booking,
  member: { id: string; name: string },
): boolean {
  if (booking.staffId === member.id) return true
  return (booking.staffName ?? '').trim().toLowerCase() === member.name.trim().toLowerCase()
}

export function getTeamWorkload(
  bookings: Booking[],
  todayStr: string,
  team: { id: string; name: string }[],
): TeamWorkload[] {
  const weekEnd = toDateString(addDays(parseDateString(todayStr), 6))
  return team.map((member) => {
    const memberBookings = bookings.filter(
      (b) =>
        bookingMatchesStaff(b, member) &&
        b.status !== 'cancelled' &&
        b.date >= todayStr &&
        b.date <= weekEnd,
    )
    const todayBookings = memberBookings.filter((b) => b.date === todayStr)
    const revenue = memberBookings
      .filter((b) => b.status === 'completed')
      .reduce((sum, b) => sum + bookingAmount(b), 0)
    return {
      staffId: member.id,
      staffName: member.name,
      todayCount: todayBookings.length,
      weekCount: memberBookings.length,
      revenue,
    }
  })
}

export function getExtendedStats(
  bookings: Booking[],
  todayStr: string,
  salesSeries: DaySalesPoint[],
): ExtendedStats {
  const weekStart = salesSeries[0]?.date ?? todayStr
  const weekBookings = bookings.filter(
    (b) => b.date >= weekStart && b.date <= todayStr && b.status !== 'cancelled',
  )
  const completed = weekBookings.filter((b) => b.status === 'completed')
  const avgTicket =
    completed.length > 0
      ? completed.reduce((sum, b) => sum + bookingAmount(b), 0) / completed.length
      : 0

  const weekAppointmentCount = bookings.filter(
    (b) =>
      b.date >= todayStr &&
      b.date <= toDateString(addDays(parseDateString(todayStr), 6)) &&
      b.status !== 'cancelled',
  ).length

  const todayAppts = bookings.filter(
    (b) => b.date === todayStr && b.status !== 'cancelled',
  )
  const expectedTodayRevenue = todayAppts.reduce((sum, b) => sum + bookingAmount(b), 0)

  const inProgressCount = bookings.filter((b) => b.status === 'in_progress').length

  const completionRate =
    weekBookings.length > 0 ? Math.round((completed.length / weekBookings.length) * 100) : 0

  const thisWeekSales = salesSeries.reduce((s, d) => s + d.amount, 0)
  const prevWeekStart = toDateString(addDays(parseDateString(weekStart), -7))
  const prevWeekEnd = toDateString(addDays(parseDateString(weekStart), -1))
  const prevWeekSales = bookings
    .filter(
      (b) =>
        b.status === 'completed' &&
        b.date >= prevWeekStart &&
        b.date <= prevWeekEnd,
    )
    .reduce((sum, b) => sum + bookingAmount(b), 0)

  const salesTrendPct =
    prevWeekSales > 0
      ? Math.round(((thisWeekSales - prevWeekSales) / prevWeekSales) * 100)
      : thisWeekSales > 0
        ? 100
        : null

  return {
    avgTicket,
    completionRate,
    inProgressCount,
    weekAppointmentCount,
    expectedTodayRevenue,
    salesTrendPct,
  }
}

export function getRecentActivities(bookings: Booking[], limit = 10): ActivityItem[] {
  const items: ActivityItem[] = []

  for (const b of bookings) {
    const amount = bookingAmount(b)
    const client = b.vehicleLabel ?? 'Walk-in'
    if (b.status === 'completed' && b.invoicePaid) {
      items.push({
        id: `${b.id}-paid`,
        at: b.date,
        title: 'Payment received',
        detail: `${client} · ${b.serviceName}`,
        tone: 'success',
      })
    } else if (b.status === 'in_progress') {
      items.push({
        id: `${b.id}-progress`,
        at: b.date,
        title: 'Service in progress',
        detail: `${client} · ${b.staffName}`,
        tone: 'info',
      })
    } else if (b.status === 'upcoming') {
      items.push({
        id: `${b.id}-booked`,
        at: b.createdAt.slice(0, 10),
        title: 'New appointment',
        detail: `${b.serviceName} · ${b.date} ${b.time}`,
        tone: 'neutral',
      })
    } else if (b.status === 'completed') {
      items.push({
        id: `${b.id}-done`,
        at: b.date,
        title: 'Job completed',
        detail: `${client} · LKR ${amount.toLocaleString('en-LK')}`,
        tone: 'success',
      })
    }
  }

  return items
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, limit)
}

export function formatOverviewDate(dateStr: string): string {
  const d = parseDateString(dateStr)
  return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
}

export function formatOverviewTime(time: string): string {
  const [h, m] = time.split(':').map(Number)
  if (!Number.isFinite(h)) return time
  const d = new Date()
  d.setHours(h, m || 0, 0, 0)
  return d.toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit' })
}

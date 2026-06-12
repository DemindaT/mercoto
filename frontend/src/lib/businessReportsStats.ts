import type { Booking } from '../data/catalog'
import type { BusinessClient } from '../data/business'
import { clientSalesTotal } from '../data/business'
import { addDays, parseDateString, toDateString } from './businessCalendarUtils'
import type { DaySalesPoint } from './businessOverviewStats'
import { bookingMatchesStaff, getOverviewBookings, getTopServices } from './businessOverviewStats'
import { getBookingServiceLines, sumBookingServiceTotal } from './bookingServices'

export type SalesPeriod = '7d' | '30d' | '90d'

export type SalesReport = {
  period: SalesPeriod
  totalSales: number
  completedJobs: number
  avgTicket: number
  trendPct: number | null
  series: DaySalesPoint[]
}

export type AppointmentReport = {
  total: number
  completed: number
  upcoming: number
  inProgress: number
  cancelled: number
  noShow: number
  completionRate: number
  cancelRate: number
  noShowRate: number
}

export type OnlinePresenceReport = {
  onlineBookings: number
  completedBookings: number
  upcomingBookings: number
  quoteRequests: number
  bookingCompletionRate: number
}

export type ClientSummaryReport = {
  total: number
  newThisMonth: number
  blocked: number
  withVehicle: number
  withoutPhone: number
}

export type ClientInsightRow = {
  id: string
  name: string
  sales: number
  visits: number
  lastVisit: string | null
}

export type ClientInsightsReport = {
  topClients: ClientInsightRow[]
  repeatRate: number
  avgLifetimeValue: number
  atRiskCount: number
}

export type StaffSalesRow = {
  staffId: string
  staffName: string
  completedJobs: number
  revenue: number
}

function bookingAmount(booking: Booking): number {
  return sumBookingServiceTotal(getBookingServiceLines(booking))
}

function isPartnerBooking(booking: Booking, businessId: string): boolean {
  return businessId !== '' && booking.businessId === businessId
}

export function getReportBookings(
  bookings: Booking[],
  businessId: string,
  businessName: string,
): Booking[] {
  const overview = getOverviewBookings(bookings, businessId, businessName)
  const ids = new Set(overview.map((b) => b.id))
  const cancelledOwn = bookings.filter(
    (b) => b.status === 'cancelled' && isPartnerBooking(b, businessId) && !ids.has(b.id),
  )
  return [...overview, ...cancelledOwn]
}

function periodDays(period: SalesPeriod): number {
  if (period === '7d') return 7
  if (period === '30d') return 30
  return 90
}

export function getSalesReport(bookings: Booking[], period: SalesPeriod): SalesReport {
  const today = new Date()
  const days = periodDays(period)
  const start = toDateString(addDays(today, -(days - 1)))
  const prevStart = toDateString(addDays(today, -(days * 2 - 1)))
  const prevEnd = toDateString(addDays(today, -days))

  const completed = bookings.filter((b) => b.status === 'completed')
  const inRange = completed.filter((b) => b.date >= start)
  const prevRange = completed.filter((b) => b.date >= prevStart && b.date <= prevEnd)

  const totalSales = inRange.reduce((sum, b) => sum + bookingAmount(b), 0)
  const prevSales = prevRange.reduce((sum, b) => sum + bookingAmount(b), 0)
  const trendPct =
    prevSales > 0
      ? Math.round(((totalSales - prevSales) / prevSales) * 100)
      : totalSales > 0
        ? 100
        : null

  const totals = new Map<string, number>()
  for (const b of inRange) {
    totals.set(b.date, (totals.get(b.date) ?? 0) + bookingAmount(b))
  }

  let series: DaySalesPoint[]

  if (period === '90d') {
    series = Array.from({ length: 13 }, (_, i) => {
      const weekStart = addDays(today, -(12 - i) * 7)
      const weekEnd = addDays(weekStart, 6)
      let amount = 0
      for (const b of inRange) {
        const d = parseDateString(b.date)
        if (d >= weekStart && d <= weekEnd) amount += bookingAmount(b)
      }
      return {
        date: toDateString(weekStart),
        label: weekStart.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
        amount,
      }
    })
  } else {
    const dayCount = days
    series = Array.from({ length: dayCount }, (_, i) => {
      const d = addDays(today, i - (dayCount - 1))
      const date = toDateString(d)
      return {
        date,
        label:
          period === '7d'
            ? d.toLocaleDateString('en-GB', { weekday: 'short' })
            : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
        amount: totals.get(date) ?? 0,
      }
    })
  }

  return {
    period,
    totalSales,
    completedJobs: inRange.length,
    avgTicket: inRange.length > 0 ? totalSales / inRange.length : 0,
    trendPct,
    series,
  }
}

export function getAppointmentReport(bookings: Booking[]): AppointmentReport {
  const total = bookings.length
  const completed = bookings.filter((b) => b.status === 'completed').length
  const upcoming = bookings.filter((b) => b.status === 'upcoming').length
  const inProgress = bookings.filter((b) => b.status === 'in_progress').length
  const cancelled = bookings.filter((b) => b.status === 'cancelled').length
  const noShow = bookings.filter((b) => b.appointmentStatus === 'no_show').length
  const scheduled = total - cancelled

  return {
    total,
    completed,
    upcoming,
    inProgress,
    cancelled,
    noShow,
    completionRate: scheduled > 0 ? Math.round((completed / scheduled) * 100) : 0,
    cancelRate: total > 0 ? Math.round((cancelled / total) * 100) : 0,
    noShowRate: scheduled > 0 ? Math.round((noShow / scheduled) * 100) : 0,
  }
}

export function getOnlinePresenceReport(
  bookings: Booking[],
  quoteCount: number,
): OnlinePresenceReport {
  const active = bookings.filter((b) => b.status !== 'cancelled')
  const completedBookings = active.filter((b) => b.status === 'completed').length
  const upcomingBookings = active.filter((b) => b.status === 'upcoming').length
  const onlineBookings = active.length

  return {
    onlineBookings,
    completedBookings,
    upcomingBookings,
    quoteRequests: quoteCount,
    bookingCompletionRate:
      onlineBookings > 0 ? Math.round((completedBookings / onlineBookings) * 100) : 0,
  }
}

export function getClientSummaryReport(clients: BusinessClient[]): ClientSummaryReport {
  const now = new Date()
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)

  return {
    total: clients.length,
    newThisMonth: clients.filter((c) => new Date(c.createdAt) >= monthStart).length,
    blocked: clients.filter((c) => c.blocked).length,
    withVehicle: clients.filter((c) => c.vehicles.length > 0).length,
    withoutPhone: clients.filter((c) => !c.phone.trim()).length,
  }
}

function clientVisitCount(client: BusinessClient): number {
  return client.vehicles.reduce((sum, v) => sum + v.serviceHistory.length, 0)
}

function clientLastVisit(client: BusinessClient): string | null {
  const dates = client.vehicles.flatMap((v) => v.serviceHistory.map((h) => h.date))
  if (dates.length === 0) return null
  return dates.sort((a, b) => b.localeCompare(a))[0] ?? null
}

export function getClientInsightsReport(clients: BusinessClient[]): ClientInsightsReport {
  const rows: ClientInsightRow[] = clients.map((client) => ({
    id: client.id,
    name: client.name,
    sales: clientSalesTotal(client),
    visits: clientVisitCount(client),
    lastVisit: clientLastVisit(client),
  }))

  const topClients = [...rows]
    .sort((a, b) => b.sales - a.sales || b.visits - a.visits)
    .slice(0, 5)

  const withVisits = clients.filter((c) => clientVisitCount(c) > 0)
  const repeatClients = withVisits.filter((c) => clientVisitCount(c) >= 2).length
  const repeatRate =
    withVisits.length > 0 ? Math.round((repeatClients / withVisits.length) * 100) : 0

  const totalSales = rows.reduce((sum, r) => sum + r.sales, 0)
  const avgLifetimeValue = clients.length > 0 ? totalSales / clients.length : 0

  const cutoff = toDateString(addDays(new Date(), -90))
  const atRiskCount = clients.filter((c) => {
    const last = clientLastVisit(c)
    return last != null && last < cutoff
  }).length

  return {
    topClients,
    repeatRate,
    avgLifetimeValue,
    atRiskCount,
  }
}

export { getTopServices }

export function getStaffSalesBreakdown(
  bookings: Booking[],
  team: { id: string; name: string }[],
): StaffSalesRow[] {
  return team
    .map((member) => {
      const memberBookings = bookings.filter(
        (b) => bookingMatchesStaff(b, member) && b.status === 'completed',
      )
      return {
        staffId: member.id,
        staffName: member.name,
        completedJobs: memberBookings.length,
        revenue: memberBookings.reduce((sum, b) => sum + bookingAmount(b), 0),
      }
    })
    .sort((a, b) => b.revenue - a.revenue)
}

export function getAppointmentStatusBreakdown(bookings: Booking[]) {
  const completed = bookings.filter((b) => b.status === 'completed').length
  const upcoming = bookings.filter((b) => b.status === 'upcoming').length
  const inProgress = bookings.filter((b) => b.status === 'in_progress').length
  const cancelled = bookings.filter((b) => b.status === 'cancelled').length
  const noShow = bookings.filter((b) => b.appointmentStatus === 'no_show').length
  return { completed, upcoming, inProgress, cancelled, noShow }
}

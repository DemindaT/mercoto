import { useMemo } from 'react'
import { useApp } from '../context/AppContext'
import { useBusiness } from '../context/BusinessContext'
import { mergePartnerQuotes } from '../data/businessQuotes'
import { mergeBookingSources, mergeQuoteSources } from '../lib/businessApiMappers'
import {
  getAppointmentReport,
  getClientInsightsReport,
  getClientSummaryReport,
  getOnlinePresenceReport,
  getReportBookings,
  getSalesReport,
  getStaffSalesBreakdown,
  getTopServices,
  type SalesPeriod,
} from '../lib/businessReportsStats'

export function useBusinessReportData() {
  const { bookings, quotes } = useApp()
  const { profile, clients, team, appointments, quoteRequests } = useBusiness()

  const businessId = profile?.id ?? ''
  const businessName = profile?.name ?? 'Your business'

  const reportBookings = useMemo(
    () =>
      mergeBookingSources(
        appointments,
        getReportBookings(bookings, businessId, businessName),
      ),
    [appointments, bookings, businessId, businessName],
  )

  const quoteCount = useMemo(
    () => mergeQuoteSources(quoteRequests, mergePartnerQuotes(quotes, businessId)).length,
    [quoteRequests, quotes, businessId],
  )

  const sales7d = useMemo(() => getSalesReport(reportBookings, '7d'), [reportBookings])
  const appointmentReport = useMemo(() => getAppointmentReport(reportBookings), [reportBookings])
  const onlineReport = useMemo(
    () => getOnlinePresenceReport(reportBookings, quoteCount),
    [reportBookings, quoteCount],
  )
  const clientSummary = useMemo(() => getClientSummaryReport(clients), [clients])
  const clientInsights = useMemo(() => getClientInsightsReport(clients), [clients])
  const topServices = useMemo(() => getTopServices(reportBookings, 5), [reportBookings])
  const staffSales = useMemo(
    () => getStaffSalesBreakdown(reportBookings, team),
    [reportBookings, team],
  )

  const getSalesForPeriod = (period: SalesPeriod) => getSalesReport(reportBookings, period)

  return {
    reportBookings,
    clients,
    team,
    quoteCount,
    sales7d,
    appointmentReport,
    onlineReport,
    clientSummary,
    clientInsights,
    topServices,
    staffSales,
    getSalesForPeriod,
  }
}

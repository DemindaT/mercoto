import { BUSINESS_DASHBOARD_PATH } from './business'

export type BusinessReportId =
  | 'sales'
  | 'appointments'
  | 'online'
  | 'clients'
  | 'insights'

export type BusinessReportCatalogItem = {
  id: BusinessReportId
  title: string
  description: string
  path: string
}

export const BUSINESS_REPORTS: BusinessReportCatalogItem[] = [
  {
    id: 'sales',
    title: 'Sales data',
    description: 'Revenue, completed jobs, and sales by time period.',
    path: `${BUSINESS_DASHBOARD_PATH}/reports/sales`,
  },
  {
    id: 'appointments',
    title: 'Appointment data',
    description: 'Bookings volume, completion rate, cancellations and no-shows.',
    path: `${BUSINESS_DASHBOARD_PATH}/reports/appointments`,
  },
  {
    id: 'online',
    title: 'Online presence',
    description: 'Online bookings, quote requests, and booking conversion.',
    path: `${BUSINESS_DASHBOARD_PATH}/reports/online`,
  },
  {
    id: 'clients',
    title: 'Client summary',
    description: 'Total clients, new sign-ups, and profile completeness.',
    path: `${BUSINESS_DASHBOARD_PATH}/reports/clients`,
  },
  {
    id: 'insights',
    title: 'Client insights',
    description: 'Top spenders, repeat rate, and at-risk clients.',
    path: `${BUSINESS_DASHBOARD_PATH}/reports/insights`,
  },
]

export function getBusinessReport(id: BusinessReportId): BusinessReportCatalogItem {
  const report = BUSINESS_REPORTS.find((item) => item.id === id)
  if (!report) throw new Error(`Unknown report: ${id}`)
  return report
}

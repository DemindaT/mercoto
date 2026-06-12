import { Link } from 'react-router-dom'
import {
  ArrowUpRight,
  CalendarX,
  Globe,
  Lightbulb,
  Users,
  Wallet,
} from 'lucide-react'
import { ReportShell } from '../../components/business/reports/ReportShell'
import { BUSINESS_REPORTS } from '../../data/businessReportsCatalog'
import { formatLKR } from '../../data/business'
import { useBusinessReportData } from '../../hooks/useBusinessReportData'
import '../../business/business-reports.css'

const REPORT_ICONS = {
  sales: Wallet,
  appointments: CalendarX,
  online: Globe,
  clients: Users,
  insights: Lightbulb,
} as const

export function BusinessReportsPage() {
  const { sales7d, appointmentReport, onlineReport, clientSummary, clientInsights } =
    useBusinessReportData()

  const previewMetrics: Record<string, { primary: string; secondary: string }> = {
    sales: {
      primary: formatLKR(sales7d.totalSales),
      secondary: `${sales7d.completedJobs} jobs · 7 days`,
    },
    appointments: {
      primary: String(appointmentReport.total),
      secondary: `${appointmentReport.completionRate}% completion`,
    },
    online: {
      primary: String(onlineReport.onlineBookings),
      secondary: `${onlineReport.quoteRequests} quote requests`,
    },
    clients: {
      primary: String(clientSummary.total),
      secondary: `${clientSummary.newThisMonth} new this month`,
    },
    insights: {
      primary: `${clientInsights.repeatRate}%`,
      secondary: `${clientInsights.atRiskCount} at risk`,
    },
  }

  return (
    <ReportShell>
      <header className="biz-reports__head">
        <div>
          <h1 className="biz-reports__title">Reports</h1>
          <p className="biz-reports__desc">
            Choose a dashboard to explore detailed metrics for your business.
          </p>
        </div>
      </header>

      <div className="biz-reports__hub-grid">
        {BUSINESS_REPORTS.map((report) => {
          const Icon = REPORT_ICONS[report.id]
          const preview = previewMetrics[report.id]
          return (
            <Link key={report.id} to={report.path} className="biz-reports__hub-card">
              <div className="biz-reports__hub-card-top">
                <span className="biz-reports__hub-icon" aria-hidden>
                  <Icon className="h-5 w-5" />
                </span>
                <ArrowUpRight className="h-4 w-4 biz-reports__hub-arrow" aria-hidden />
              </div>
              <h2 className="biz-reports__hub-title">{report.title}</h2>
              <p className="biz-reports__hub-desc">{report.description}</p>
              <div className="biz-reports__hub-metrics">
                <p className="biz-reports__hub-metric-primary">{preview.primary}</p>
                <p className="biz-reports__hub-metric-secondary">{preview.secondary}</p>
              </div>
            </Link>
          )
        })}
      </div>
    </ReportShell>
  )
}

import { useMemo, useState } from 'react'
import { TrendingDown, TrendingUp } from 'lucide-react'
import { SalesLineChart } from '../../../components/business/overview/SalesLineChart'
import { ReportDetailHeader } from '../../../components/business/reports/ReportDetailHeader'
import { ReportShell } from '../../../components/business/reports/ReportShell'
import { getBusinessReport } from '../../../data/businessReportsCatalog'
import { formatLKR } from '../../../data/business'
import { useBusinessReportData } from '../../../hooks/useBusinessReportData'
import type { SalesPeriod } from '../../../lib/businessReportsStats'
import '../../../business/business-reports.css'
import '../../../business/business-overview.css'

const PERIOD_LABELS: Record<SalesPeriod, string> = {
  '7d': '7 days',
  '30d': '30 days',
  '90d': '90 days',
}

const report = getBusinessReport('sales')

export function SalesReportDetailPage() {
  const [period, setPeriod] = useState<SalesPeriod>('7d')
  const { getSalesForPeriod, topServices, staffSales } = useBusinessReportData()
  const salesReport = useMemo(() => getSalesForPeriod(period), [getSalesForPeriod, period])

  const bestDay = useMemo(() => {
    if (salesReport.series.length === 0) return null
    return [...salesReport.series].sort((a, b) => b.amount - a.amount)[0]
  }, [salesReport.series])

  return (
    <ReportShell>
      <ReportDetailHeader title={report.title} description={report.description} />

      <div className="biz-reports__detail">
        <div className="biz-reports__detail-toolbar">
          <div className="biz-reports__period-tabs" role="tablist" aria-label="Sales period">
            {(['7d', '30d', '90d'] as SalesPeriod[]).map((value) => (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={period === value}
                className={`biz-reports__period-tab ${period === value ? 'biz-reports__period-tab--active' : ''}`}
                onClick={() => setPeriod(value)}
              >
                {PERIOD_LABELS[value]}
              </button>
            ))}
          </div>
        </div>

        <div className="biz-reports__metrics biz-reports__metrics--6">
          <div className="biz-reports__metric">
            <p className="biz-reports__metric-value">{formatLKR(salesReport.totalSales)}</p>
            <p className="biz-reports__metric-label">Total sales</p>
            {salesReport.trendPct != null ? (
              <span
                className={`biz-reports__metric-trend ${salesReport.trendPct >= 0 ? 'biz-reports__metric-trend--up' : 'biz-reports__metric-trend--down'}`}
              >
                {salesReport.trendPct >= 0 ? (
                  <TrendingUp className="h-3 w-3" aria-hidden />
                ) : (
                  <TrendingDown className="h-3 w-3" aria-hidden />
                )}
                {Math.abs(salesReport.trendPct)}% vs prior period
              </span>
            ) : null}
          </div>
          <div className="biz-reports__metric">
            <p className="biz-reports__metric-value">{salesReport.completedJobs}</p>
            <p className="biz-reports__metric-label">Completed jobs</p>
          </div>
          <div className="biz-reports__metric">
            <p className="biz-reports__metric-value">{formatLKR(salesReport.avgTicket)}</p>
            <p className="biz-reports__metric-label">Average ticket</p>
          </div>
          <div className="biz-reports__metric">
            <p className="biz-reports__metric-value">
              {bestDay ? formatLKR(bestDay.amount) : '—'}
            </p>
            <p className="biz-reports__metric-label">Best {period === '90d' ? 'week' : 'day'}</p>
          </div>
          <div className="biz-reports__metric">
            <p className="biz-reports__metric-value">{topServices[0]?.name ?? '—'}</p>
            <p className="biz-reports__metric-label">Top service</p>
          </div>
          <div className="biz-reports__metric">
            <p className="biz-reports__metric-value">{staffSales[0]?.staffName.split(' ')[0] ?? '—'}</p>
            <p className="biz-reports__metric-label">Top performer</p>
          </div>
        </div>

        <section className="biz-reports__panel">
          <p className="biz-reports__chart-title">Sales by time period</p>
          <SalesLineChart data={salesReport.series} formatAmount={formatLKR} tall />
        </section>

        <div className="biz-reports__detail-grid">
          <section className="biz-reports__panel">
            <h2 className="biz-reports__panel-title">Top services</h2>
            <ul className="biz-reports__service-list">
              {topServices.map((service) => (
                <li key={service.name} className="biz-reports__service-item">
                  <span>{service.name}</span>
                  <span>{service.count} jobs</span>
                  <span>{formatLKR(service.revenue)}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="biz-reports__panel">
            <h2 className="biz-reports__panel-title">Sales by team member</h2>
            <ul className="biz-reports__service-list">
              {staffSales.map((row) => (
                <li key={row.staffId} className="biz-reports__service-item">
                  <span>{row.staffName}</span>
                  <span>{row.completedJobs} jobs</span>
                  <span>{formatLKR(row.revenue)}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </ReportShell>
  )
}

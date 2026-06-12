import { ReportDetailHeader } from '../../../components/business/reports/ReportDetailHeader'
import { ReportShell } from '../../../components/business/reports/ReportShell'
import { getBusinessReport } from '../../../data/businessReportsCatalog'
import { useBusiness } from '../../../context/BusinessContext'
import { useBusinessReportData } from '../../../hooks/useBusinessReportData'
import '../../../business/business-reports.css'

const report = getBusinessReport('online')

export function OnlinePresenceReportDetailPage() {
  const { onlineReport, topServices, clients } = useBusinessReportData()
  const { services, serviceCategories } = useBusiness()

  const maxFunnel = Math.max(
    onlineReport.quoteRequests,
    onlineReport.onlineBookings,
    onlineReport.completedBookings,
    1,
  )
  const funnelPct = (value: number) => `${Math.max(Math.round((value / maxFunnel) * 100), 4)}%`

  return (
    <ReportShell>
      <ReportDetailHeader title={report.title} description={report.description} />

      <div className="biz-reports__detail">
        <div className="biz-reports__metrics biz-reports__metrics--6">
          <div className="biz-reports__metric">
            <p className="biz-reports__metric-value">{onlineReport.onlineBookings}</p>
            <p className="biz-reports__metric-label">Online bookings</p>
          </div>
          <div className="biz-reports__metric">
            <p className="biz-reports__metric-value">{onlineReport.completedBookings}</p>
            <p className="biz-reports__metric-label">Completed</p>
          </div>
          <div className="biz-reports__metric">
            <p className="biz-reports__metric-value">{onlineReport.upcomingBookings}</p>
            <p className="biz-reports__metric-label">Upcoming</p>
          </div>
          <div className="biz-reports__metric">
            <p className="biz-reports__metric-value">{onlineReport.quoteRequests}</p>
            <p className="biz-reports__metric-label">Quote requests</p>
          </div>
          <div className="biz-reports__metric">
            <p className="biz-reports__metric-value">{onlineReport.bookingCompletionRate}%</p>
            <p className="biz-reports__metric-label">Booking completion</p>
          </div>
          <div className="biz-reports__metric">
            <p className="biz-reports__metric-value">{clients.length}</p>
            <p className="biz-reports__metric-label">Clients on file</p>
          </div>
        </div>

        <section className="biz-reports__panel">
          <h2 className="biz-reports__panel-title">Booking funnel</h2>
          <div className="biz-reports__funnel">
            <div className="biz-reports__funnel-row">
              <span>Quote requests</span>
              <div
                className="biz-reports__funnel-bar"
                style={{ width: funnelPct(onlineReport.quoteRequests) }}
              />
              <strong>{onlineReport.quoteRequests}</strong>
            </div>
            <div className="biz-reports__funnel-row">
              <span>Online bookings</span>
              <div
                className="biz-reports__funnel-bar"
                style={{ width: funnelPct(onlineReport.onlineBookings) }}
              />
              <strong>{onlineReport.onlineBookings}</strong>
            </div>
            <div className="biz-reports__funnel-row">
              <span>Completed jobs</span>
              <div
                className="biz-reports__funnel-bar"
                style={{ width: funnelPct(onlineReport.completedBookings) }}
              />
              <strong>{onlineReport.completedBookings}</strong>
            </div>
          </div>
        </section>

        <div className="biz-reports__detail-grid">
          <section className="biz-reports__panel">
            <h2 className="biz-reports__panel-title">Most booked services</h2>
            {topServices.length === 0 ? (
              <p className="biz-reports__panel-sub">No bookings yet.</p>
            ) : (
              <ul className="biz-reports__service-list">
                {topServices.map((service) => (
                  <li key={service.name} className="biz-reports__service-item">
                    <span>{service.name}</span>
                    <span>{service.count} bookings</span>
                    <span>—</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="biz-reports__panel">
            <h2 className="biz-reports__panel-title">Listing health</h2>
            <div className="biz-reports__stat-list">
              <div className="biz-reports__stat-row">
                <span>Services listed</span>
                <strong>{services.length}</strong>
              </div>
              <div className="biz-reports__stat-row">
                <span>Service categories</span>
                <strong>{serviceCategories.length}</strong>
              </div>
              <div className="biz-reports__stat-row">
                <span>Open quote requests</span>
                <strong>{onlineReport.quoteRequests}</strong>
              </div>
              <div className="biz-reports__stat-row">
                <span>Upcoming bookings</span>
                <strong>{onlineReport.upcomingBookings}</strong>
              </div>
            </div>
          </section>
        </div>
      </div>
    </ReportShell>
  )
}

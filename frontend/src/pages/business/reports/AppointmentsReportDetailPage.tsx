import { useMemo } from 'react'
import { ReportDetailHeader } from '../../../components/business/reports/ReportDetailHeader'
import { ReportShell } from '../../../components/business/reports/ReportShell'
import { getBusinessReport } from '../../../data/businessReportsCatalog'
import { formatLKR } from '../../../data/business'
import { useBusinessReportData } from '../../../hooks/useBusinessReportData'
import { getAppointmentStatusBreakdown } from '../../../lib/businessReportsStats'
import { bookingMatchesStaff } from '../../../lib/businessOverviewStats'
import { formatAppointmentDateHeading, formatAppointmentTime } from '../../../lib/businessAppointmentsList'
import '../../../business/business-reports.css'

const report = getBusinessReport('appointments')

export function AppointmentsReportDetailPage() {
  const { appointmentReport, reportBookings, team } = useBusinessReportData()
  const breakdown = useMemo(() => getAppointmentStatusBreakdown(reportBookings), [reportBookings])

  const appointmentTotal = Math.max(
    breakdown.completed + breakdown.upcoming + breakdown.inProgress + breakdown.cancelled + breakdown.noShow,
    1,
  )
  const barPct = (value: number) => `${Math.round((value / appointmentTotal) * 100)}%`

  const recentCancelled = useMemo(
    () =>
      reportBookings
        .filter((b) => b.status === 'cancelled' || b.appointmentStatus === 'no_show')
        .slice(0, 6),
    [reportBookings],
  )

  const staffCounts = useMemo(() => {
    return team.map((member) => ({
      name: member.name,
      count: reportBookings.filter(
        (b) => bookingMatchesStaff(b, member) && b.status !== 'cancelled',
      ).length,
    }))
  }, [reportBookings, team])

  return (
    <ReportShell>
      <ReportDetailHeader title={report.title} description={report.description} />

      <div className="biz-reports__detail">
        <div className="biz-reports__metrics biz-reports__metrics--6">
          <div className="biz-reports__metric">
            <p className="biz-reports__metric-value">{appointmentReport.total}</p>
            <p className="biz-reports__metric-label">Total appointments</p>
          </div>
          <div className="biz-reports__metric">
            <p className="biz-reports__metric-value">{appointmentReport.completed}</p>
            <p className="biz-reports__metric-label">Completed</p>
          </div>
          <div className="biz-reports__metric">
            <p className="biz-reports__metric-value">{appointmentReport.upcoming}</p>
            <p className="biz-reports__metric-label">Upcoming</p>
          </div>
          <div className="biz-reports__metric">
            <p className="biz-reports__metric-value">{appointmentReport.completionRate}%</p>
            <p className="biz-reports__metric-label">Completion rate</p>
          </div>
          <div className="biz-reports__metric">
            <p className="biz-reports__metric-value">{appointmentReport.cancelRate}%</p>
            <p className="biz-reports__metric-label">Cancellation rate</p>
          </div>
          <div className="biz-reports__metric">
            <p className="biz-reports__metric-value">{appointmentReport.noShowRate}%</p>
            <p className="biz-reports__metric-label">No-show rate</p>
          </div>
        </div>

        <section className="biz-reports__panel">
          <h2 className="biz-reports__panel-title">Status breakdown</h2>
          <div className="biz-reports__bar-track" aria-hidden>
            <div
              className="biz-reports__bar-segment biz-reports__bar-segment--completed"
              style={{ width: barPct(breakdown.completed) }}
            />
            <div
              className="biz-reports__bar-segment biz-reports__bar-segment--upcoming"
              style={{ width: barPct(breakdown.upcoming + breakdown.inProgress) }}
            />
            <div
              className="biz-reports__bar-segment biz-reports__bar-segment--cancelled"
              style={{ width: barPct(breakdown.cancelled) }}
            />
            <div
              className="biz-reports__bar-segment biz-reports__bar-segment--noshow"
              style={{ width: barPct(breakdown.noShow) }}
            />
          </div>
          <div className="biz-reports__bar-legend">
            <span className="biz-reports__legend-item">
              <span className="biz-reports__legend-dot" style={{ background: '#34d399' }} />
              Completed ({breakdown.completed})
            </span>
            <span className="biz-reports__legend-item">
              <span className="biz-reports__legend-dot" style={{ background: '#60a5fa' }} />
              Scheduled ({breakdown.upcoming + breakdown.inProgress})
            </span>
            <span className="biz-reports__legend-item">
              <span className="biz-reports__legend-dot" style={{ background: '#f87171' }} />
              Cancelled ({breakdown.cancelled})
            </span>
            <span className="biz-reports__legend-item">
              <span className="biz-reports__legend-dot" style={{ background: '#fbbf24' }} />
              No-show ({breakdown.noShow})
            </span>
          </div>
        </section>

        <div className="biz-reports__detail-grid">
          <section className="biz-reports__panel">
            <h2 className="biz-reports__panel-title">Cancellations &amp; no-shows</h2>
            <div className="biz-reports__stat-list">
              {recentCancelled.length === 0 ? (
                <p className="biz-reports__panel-sub">No cancellations or no-shows recorded.</p>
              ) : (
                recentCancelled.map((booking) => (
                  <div key={booking.id} className="biz-reports__stat-row">
                    <span>
                      {booking.serviceName} · {formatAppointmentDateHeading(booking.date)}
                    </span>
                    <strong>
                      {booking.status === 'cancelled' ? 'Cancelled' : 'No-show'}
                    </strong>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="biz-reports__panel">
            <h2 className="biz-reports__panel-title">Appointments by staff</h2>
            <ul className="biz-reports__service-list">
              {staffCounts.map((row) => (
                <li key={row.name} className="biz-reports__service-item">
                  <span>{row.name}</span>
                  <span>{row.count} appointments</span>
                  <span>—</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <section className="biz-reports__panel">
          <h2 className="biz-reports__panel-title">Recent appointment log</h2>
          <table className="biz-reports__table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Time</th>
                <th>Service</th>
                <th>Staff</th>
                <th>Status</th>
                <th>Value</th>
              </tr>
            </thead>
            <tbody>
              {reportBookings.slice(0, 8).map((booking) => (
                <tr key={booking.id}>
                  <td>{formatAppointmentDateHeading(booking.date)}</td>
                  <td>{formatAppointmentTime(booking.time)}</td>
                  <td>{booking.serviceName}</td>
                  <td>{booking.staffName}</td>
                  <td>{booking.status === 'cancelled' ? 'Cancelled' : booking.appointmentStatus ?? booking.status}</td>
                  <td>{formatLKR(booking.price)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </ReportShell>
  )
}

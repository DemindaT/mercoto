import { useMemo } from 'react'
import { ReportDetailHeader } from '../../../components/business/reports/ReportDetailHeader'
import { ReportShell } from '../../../components/business/reports/ReportShell'
import { getBusinessReport } from '../../../data/businessReportsCatalog'
import { clientInitial, clientSalesTotal, formatClientCreatedDate, formatClientSales } from '../../../data/business'
import { useBusinessReportData } from '../../../hooks/useBusinessReportData'
import '../../../business/business-reports.css'

const report = getBusinessReport('clients')

export function ClientSummaryReportDetailPage() {
  const { clientSummary, clients } = useBusinessReportData()

  const activeRate =
    clientSummary.total > 0
      ? Math.round(((clientSummary.total - clientSummary.blocked) / clientSummary.total) * 100)
      : 0

  const vehicleRate =
    clientSummary.total > 0
      ? Math.round((clientSummary.withVehicle / clientSummary.total) * 100)
      : 0

  const recentClients = useMemo(
    () =>
      [...clients]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 8),
    [clients],
  )

  return (
    <ReportShell>
      <ReportDetailHeader title={report.title} description={report.description} />

      <div className="biz-reports__detail">
        <div className="biz-reports__metrics biz-reports__metrics--6">
          <div className="biz-reports__metric">
            <p className="biz-reports__metric-value">{clientSummary.total}</p>
            <p className="biz-reports__metric-label">Total clients</p>
          </div>
          <div className="biz-reports__metric">
            <p className="biz-reports__metric-value">{clientSummary.newThisMonth}</p>
            <p className="biz-reports__metric-label">New this month</p>
          </div>
          <div className="biz-reports__metric">
            <p className="biz-reports__metric-value">{clientSummary.withVehicle}</p>
            <p className="biz-reports__metric-label">With vehicle</p>
          </div>
          <div className="biz-reports__metric">
            <p className="biz-reports__metric-value">{clientSummary.blocked}</p>
            <p className="biz-reports__metric-label">Blocked</p>
          </div>
          <div className="biz-reports__metric">
            <p className="biz-reports__metric-value">{activeRate}%</p>
            <p className="biz-reports__metric-label">Active rate</p>
          </div>
          <div className="biz-reports__metric">
            <p className="biz-reports__metric-value">{clientSummary.withoutPhone}</p>
            <p className="biz-reports__metric-label">Missing phone</p>
          </div>
        </div>

        <div className="biz-reports__detail-grid">
          <section className="biz-reports__panel">
            <h2 className="biz-reports__panel-title">Profile completeness</h2>
            <div className="biz-reports__stat-list">
              <div className="biz-reports__stat-row">
                <span>Clients with vehicle on file</span>
                <strong>{vehicleRate}%</strong>
              </div>
              <div className="biz-reports__stat-row">
                <span>Clients with email</span>
                <strong>
                  {clientSummary.total > 0
                    ? Math.round(
                        (clients.filter((c) => c.email.trim()).length / clientSummary.total) * 100,
                      )
                    : 0}
                  %
                </strong>
              </div>
              <div className="biz-reports__stat-row">
                <span>Clients with mobile</span>
                <strong>
                  {clientSummary.total > 0
                    ? Math.round(
                        ((clientSummary.total - clientSummary.withoutPhone) / clientSummary.total) *
                          100,
                      )
                    : 0}
                  %
                </strong>
              </div>
            </div>
          </section>

          <section className="biz-reports__panel">
            <h2 className="biz-reports__panel-title">Client segments</h2>
            <div className="biz-reports__insight-pills">
              <span className="biz-reports__pill">
                Active
                <strong>{clientSummary.total - clientSummary.blocked}</strong>
              </span>
              <span className="biz-reports__pill">
                Blocked
                <strong>{clientSummary.blocked}</strong>
              </span>
              <span className="biz-reports__pill">
                New this month
                <strong>{clientSummary.newThisMonth}</strong>
              </span>
            </div>
          </section>
        </div>

        <section className="biz-reports__panel">
          <h2 className="biz-reports__panel-title">Recently added clients</h2>
          <table className="biz-reports__table">
            <thead>
              <tr>
                <th>Client</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Vehicles</th>
                <th>Sales</th>
                <th>Added</th>
              </tr>
            </thead>
            <tbody>
              {recentClients.map((client) => (
                <tr key={client.id}>
                  <td>
                    <span className="biz-reports__client-name-cell">
                      <span className="biz-reports__mini-avatar">{clientInitial(client.name)}</span>
                      {client.name}
                      {client.blocked ? (
                        <span className="biz-reports__blocked-tag">Blocked</span>
                      ) : null}
                    </span>
                  </td>
                  <td>{client.email || '—'}</td>
                  <td>{client.phone || '—'}</td>
                  <td>{client.vehicles.length}</td>
                  <td>{formatClientSales(clientSalesTotal(client))}</td>
                  <td>{formatClientCreatedDate(client.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </ReportShell>
  )
}

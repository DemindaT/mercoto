import { useMemo } from 'react'
import { ReportDetailHeader } from '../../../components/business/reports/ReportDetailHeader'
import { ReportShell } from '../../../components/business/reports/ReportShell'
import { getBusinessReport } from '../../../data/businessReportsCatalog'
import { clientSalesTotal, formatClientCreatedDate, formatClientSales, formatLKR } from '../../../data/business'
import { useBusinessReportData } from '../../../hooks/useBusinessReportData'
import '../../../business/business-reports.css'

const report = getBusinessReport('insights')

function visitCount(client: { vehicles: { serviceHistory: unknown[] }[] }): number {
  return client.vehicles.reduce((sum, v) => sum + v.serviceHistory.length, 0)
}

export function ClientInsightsReportDetailPage() {
  const { clientInsights, clients } = useBusinessReportData()

  const allRanked = useMemo(
    () =>
      [...clients]
        .map((client) => ({
          id: client.id,
          name: client.name,
          sales: clientSalesTotal(client),
          visits: visitCount(client),
          blocked: client.blocked,
        }))
        .sort((a, b) => b.sales - a.sales || b.visits - a.visits),
    [clients],
  )

  const oneTimeClients = useMemo(
    () => clients.filter((c) => visitCount(c) === 1).length,
    [clients],
  )

  const highValueClients = useMemo(
    () => allRanked.filter((c) => c.sales >= 10000).length,
    [allRanked],
  )

  return (
    <ReportShell>
      <ReportDetailHeader title={report.title} description={report.description} />

      <div className="biz-reports__detail">
        <div className="biz-reports__metrics biz-reports__metrics--6">
          <div className="biz-reports__metric">
            <p className="biz-reports__metric-value">{clientInsights.repeatRate}%</p>
            <p className="biz-reports__metric-label">Repeat rate</p>
          </div>
          <div className="biz-reports__metric">
            <p className="biz-reports__metric-value">
              {formatLKR(clientInsights.avgLifetimeValue)}
            </p>
            <p className="biz-reports__metric-label">Avg lifetime value</p>
          </div>
          <div className="biz-reports__metric">
            <p className="biz-reports__metric-value">{clientInsights.atRiskCount}</p>
            <p className="biz-reports__metric-label">At risk (90+ days)</p>
          </div>
          <div className="biz-reports__metric">
            <p className="biz-reports__metric-value">{highValueClients}</p>
            <p className="biz-reports__metric-label">High-value clients</p>
          </div>
          <div className="biz-reports__metric">
            <p className="biz-reports__metric-value">{oneTimeClients}</p>
            <p className="biz-reports__metric-label">One-time visitors</p>
          </div>
          <div className="biz-reports__metric">
            <p className="biz-reports__metric-value">
              {clientInsights.topClients[0]?.name.split(' ')[0] ?? '—'}
            </p>
            <p className="biz-reports__metric-label">Top spender</p>
          </div>
        </div>

        <section className="biz-reports__panel">
          <h2 className="biz-reports__panel-title">Top clients by sales</h2>
          <table className="biz-reports__table">
            <thead>
              <tr>
                <th>Client</th>
                <th>Visits</th>
                <th>Sales</th>
                <th>Last visit</th>
              </tr>
            </thead>
            <tbody>
              {clientInsights.topClients.map((client) => (
                <tr key={client.id}>
                  <td>{client.name}</td>
                  <td>{client.visits}</td>
                  <td>{formatClientSales(client.sales)}</td>
                  <td>
                    {client.lastVisit ? formatClientCreatedDate(client.lastVisit) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="biz-reports__panel">
          <h2 className="biz-reports__panel-title">Full client ranking</h2>
          <table className="biz-reports__table">
            <thead>
              <tr>
                <th>#</th>
                <th>Client</th>
                <th>Visits</th>
                <th>Sales</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {allRanked.map((client, index) => (
                <tr key={client.id}>
                  <td>{index + 1}</td>
                  <td>{client.name}</td>
                  <td>{client.visits}</td>
                  <td>{formatClientSales(client.sales)}</td>
                  <td>{client.blocked ? 'Blocked' : client.visits >= 2 ? 'Repeat' : 'New'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <div className="biz-reports__insight-pills">
          <span className="biz-reports__pill">
            Repeat clients
            <strong>{clientInsights.repeatRate}%</strong>
          </span>
          <span className="biz-reports__pill">
            At risk
            <strong>{clientInsights.atRiskCount}</strong>
          </span>
          <span className="biz-reports__pill">
            High value
            <strong>{highValueClients}</strong>
          </span>
          <span className="biz-reports__pill">
            One-time
            <strong>{oneTimeClients}</strong>
          </span>
        </div>
      </div>
    </ReportShell>
  )
}

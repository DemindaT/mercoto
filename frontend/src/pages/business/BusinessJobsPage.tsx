import { Link } from 'react-router-dom'
import { Wrench } from 'lucide-react'
import { BUSINESS_DASHBOARD_PATH } from '../../data/business'
import { useApp } from '../../context/AppContext'
import { formatPrice } from '../../data/catalog'

export function BusinessJobsPage() {
  const { bookings } = useApp()
  const active = bookings.filter(
    (b) => b.status === 'upcoming' || b.status === 'in_progress',
  )

  return (
    <>
      <h1 className="business-page-title">Job cards</h1>
      <p className="business-page-desc">
        Active bays — finalize variable prices at QC, send supplements, and advance service phases.
      </p>

      {active.length === 0 ? (
        <div className="mt-8 rounded-[var(--biz-radius)] border border-dashed border-[var(--biz-border)] bg-[var(--biz-surface)] p-10 text-center">
          <Wrench className="mx-auto h-10 w-10 text-[var(--biz-muted)]" strokeWidth={1.25} />
          <p className="mt-3 text-sm text-[var(--biz-muted)]">No vehicles in bay right now.</p>
          <p className="mt-1 text-xs text-[var(--biz-muted)]">
            Bookings appear here when customers check in or service starts.
          </p>
        </div>
      ) : (
        <ul className="mt-6 flex flex-col gap-3">
          {active.map((b) => (
            <li key={b.id}>
              <Link
                to={`${BUSINESS_DASHBOARD_PATH}/jobs/${b.id}`}
                className="block rounded-[var(--biz-radius)] border border-[var(--biz-border)] bg-[var(--biz-surface)] p-5 transition hover:border-[var(--biz-accent)]"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-bold text-[var(--biz-text)]">
                      {b.vehicleLabel ?? b.serviceName}
                    </p>
                    <p className="mt-1 text-sm text-[var(--biz-muted)]">{b.businessName}</p>
                  </div>
                  <span className="rounded-full border border-[var(--biz-border)] bg-[var(--biz-surface-elevated)] px-3 py-1 text-xs font-semibold capitalize text-[var(--biz-text-secondary)]">
                    {(b.servicePhase ?? 'scheduled').replace(/_/g, ' ')}
                  </span>
                </div>
                <p className="mt-3 text-sm font-semibold text-[var(--biz-text)]">
                  {formatPrice(b.lockedInvoice?.grandTotal ?? b.price)}
                  {b.lockedInvoice ? (
                    <span className="ml-2 text-xs font-medium text-[var(--biz-accent-hover)]">
                      Invoice locked
                    </span>
                  ) : null}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

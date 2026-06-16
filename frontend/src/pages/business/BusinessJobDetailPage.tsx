import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ClipboardCheck, FileText } from 'lucide-react'
import { FinalizeInvoiceModal } from '../../components/business/operations/FinalizeInvoiceModal'
import { BUSINESS_DASHBOARD_PATH } from '../../data/business'
import { useApp } from '../../context/AppContext'
import { useBusiness } from '../../context/BusinessContext'
import { DEMO_SUPPLEMENT } from '../../data/flows'
import { formatPrice } from '../../data/catalog'
import { formatEstimateRange } from '../../lib/businessBilling'

export function BusinessJobDetailPage() {
  const { bookingId } = useParams<{ bookingId: string }>()
  const { profile, appointments } = useBusiness()
  const {
    getBooking,
    pushTrackerEvent,
    pushSupplementToCustomer,
    advanceServicePhase,
    markReadyForQc,
    lockBookingInvoice,
  } = useApp()
  const businessId = profile?.id ?? ''
  const booking = bookingId
    ? appointments.find((b) => b.id === bookingId && b.businessId === businessId) ??
      (() => {
        const local = getBooking(bookingId)
        return local?.businessId === businessId ? local : undefined
      })()
    : undefined
  const [finalizeOpen, setFinalizeOpen] = useState(false)

  if (!booking) {
    return (
      <>
        <h1 className="business-page-title">Job not found</h1>
        <Link to={`${BUSINESS_DASHBOARD_PATH}/jobs`} className="biz-quick-link mt-4 inline-flex">
          ← Back to job cards
        </Link>
      </>
    )
  }

  const phase = booking.servicePhase ?? 'scheduled'
  const estMin = booking.estimateMin ?? Math.round(booking.price * 0.9)
  const estMax = booking.estimateMax ?? Math.round(booking.price * 1.1)
  const atQc = phase === 'quality_control'
  const invoiceLocked = !!booking.lockedInvoice

  return (
    <>
      <Link
        to={`${BUSINESS_DASHBOARD_PATH}/jobs`}
        className="text-sm font-semibold text-[var(--biz-accent-hover)] hover:underline"
      >
        ← Job cards
      </Link>

      <h1 className="business-page-title mt-4">
        {booking.vehicleLabel ?? booking.serviceName}
      </h1>
      <p className="business-page-desc">{booking.businessName}</p>

      <p className="mt-2 text-sm text-[var(--biz-muted)]">
        Phase:{' '}
        <span className="font-semibold capitalize text-[var(--biz-text)]">
          {phase.replace(/_/g, ' ')}
        </span>
        {booking.estimateMin != null && (
          <span className="ml-2">
            · Estimate {formatEstimateRange(estMin, estMax, formatPrice)}
          </span>
        )}
      </p>

      {invoiceLocked && booking.lockedInvoice && (
        <div className="biz-stat-card mt-4 border-[var(--biz-accent)]/40">
          <p className="text-sm text-[var(--biz-text-secondary)]">
            Invoice locked — customer notified
          </p>
          <p className="biz-stat-card__value mt-1">
            {formatPrice(booking.lockedInvoice.grandTotal)}
          </p>
        </div>
      )}

      <div className="mt-6 flex flex-col gap-3">
        <button
          type="button"
          className="biz-op-action w-full rounded-[var(--biz-radius)] border border-[var(--biz-border)] bg-[var(--biz-surface)] px-5 py-4 text-left font-semibold text-[var(--biz-text)] hover:bg-[var(--biz-surface-elevated)]"
          onClick={() =>
            pushTrackerEvent(booking.id, {
              title: 'Visual update',
              detail: 'Dirty air filter removed — new filter installed.',
              imageUrl:
                'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=600&q=80',
            })
          }
        >
          Upload timeline photo
          <span className="mt-1 block text-xs font-normal text-[var(--biz-muted)]">
            Pushes to customer visual proof feed
          </span>
        </button>

        <button
          type="button"
          className="biz-op-action w-full rounded-[var(--biz-radius)] border border-amber-500/40 bg-amber-500/10 px-5 py-4 text-left font-bold text-amber-200 hover:bg-amber-500/15"
          onClick={() =>
            pushSupplementToCustomer(booking.id, {
              ...DEMO_SUPPLEMENT,
              title: 'Dangerously thin brake pads',
              reason:
                'Measured pad thickness below 2mm — unsafe to release vehicle without replacement.',
            })
          }
        >
          Send supplement for authorization
          <span className="mt-1 block text-xs font-normal text-amber-200/80">
            Triggers urgent modal on customer device
          </span>
        </button>

        {!atQc && !invoiceLocked && (
          <button
            type="button"
            className="biz-op-action flex w-full items-center gap-3 rounded-[var(--biz-radius)] border border-[var(--biz-accent)]/50 bg-[var(--biz-accent-soft)] px-5 py-4 text-left font-bold text-[var(--biz-text)]"
            onClick={() => markReadyForQc(booking.id)}
          >
            <ClipboardCheck className="h-6 w-6 shrink-0 text-[var(--biz-accent-hover)]" />
            <span>
              Mark ready for QC
              <span className="mt-1 block text-xs font-normal text-[var(--biz-muted)]">
                Sets variable estimate range for manager finalization
              </span>
            </span>
          </button>
        )}

        {atQc && !invoiceLocked && (
          <button
            type="button"
            className="biz-btn biz-btn--accent flex w-full items-center justify-center gap-2 py-4"
            onClick={() => setFinalizeOpen(true)}
          >
            <FileText className="h-5 w-5" />
            Finalize invoice (exact prices)
          </button>
        )}

        <button
          type="button"
          className="biz-btn biz-btn--ghost w-full py-3"
          onClick={() => advanceServicePhase(booking.id)}
        >
          Advance service phase
        </button>
      </div>

      <FinalizeInvoiceModal
        open={finalizeOpen}
        onClose={() => setFinalizeOpen(false)}
        jobLabel={booking.vehicleLabel ?? booking.serviceName}
        estimatedMin={estMin}
        estimatedMax={estMax}
        onLock={(payload) => lockBookingInvoice(booking.id, payload)}
      />

      <Link
        to={`/track/${booking.id}`}
        className="mt-8 inline-block text-sm text-[var(--biz-muted)] hover:text-[var(--biz-text)]"
      >
        Preview customer tracker →
      </Link>
    </>
  )
}

import { useEffect } from 'react'
import type { BookingSupplement } from '../../data/catalog'
import { formatPrice } from '../../data/catalog'

type Props = {
  open: boolean
  supplement: BookingSupplement
  vehicleLabel?: string
  onApprove: () => void
  onDecline: () => void
}

export function SupplementModal({
  open,
  supplement,
  vehicleLabel,
  onApprove,
  onDecline,
}: Props) {
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [open])

  if (!open || supplement.status !== 'pending') return null

  return (
    <div
      className="fixed inset-0 z-[20000] flex items-end justify-center sm:items-center sm:p-4"
      role="alertdialog"
      aria-labelledby="supplement-modal-title"
      aria-modal="true"
    >
      <button
        type="button"
        data-shape="rect"
        className="absolute inset-0 bg-brand-black/60 backdrop-blur-sm animate-fade-in"
        aria-label="Dismiss"
        onClick={onDecline}
      />
      <div className="relative w-full max-w-lg animate-success-pop rounded-t-2xl bg-white p-6 shadow-2xl sm:rounded-2xl">
        <div className="mx-auto mb-4 h-1 w-12 rounded-full bg-brand-gray-200 sm:hidden" />
        <p className="text-center text-xs font-bold uppercase tracking-widest text-amber-600">
          Urgent · authorization required
        </p>
        {vehicleLabel && (
          <p className="mt-1 text-center text-xs text-brand-gray-500">{vehicleLabel}</p>
        )}
        <h2 id="supplement-modal-title" className="mt-3 text-xl font-bold text-brand-black">
          {supplement.title}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-brand-gray-700">{supplement.reason}</p>

        <div className="mt-4 overflow-hidden rounded-xl border border-brand-gray-200 bg-brand-gray-50">
          <img
            alt="Visual proof from technician"
            className="aspect-[4/3] w-full object-cover"
            src={supplement.photoUrl}
          />
          <p className="px-3 py-2 text-xs font-medium text-brand-gray-500">
            Photo proof · uploaded from service bay
          </p>
        </div>

        <dl className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-amber-50 p-4 text-sm">
          <div>
            <dt className="text-xs font-semibold uppercase text-brand-gray-500">Additional cost</dt>
            <dd className="text-lg font-bold text-brand-black">
              +{formatPrice(supplement.extraCost)}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase text-brand-gray-500">Extra time</dt>
            <dd className="text-lg font-bold text-brand-black">+{supplement.extraMinutes} min</dd>
          </div>
        </dl>

        <p className="mt-3 text-xs text-brand-gray-500">
          Your response is logged with a timestamp for workshop authorization records.
        </p>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            className="min-h-[52px] flex-1 rounded-full bg-brand-primary py-3.5 text-base font-bold text-white shadow-lg hover:bg-brand-accent"
            onClick={onApprove}
          >
            Approve repair
          </button>
          <button
            type="button"
            className="min-h-[52px] flex-1 rounded-full border-2 border-brand-gray-300 py-3.5 text-base font-bold text-brand-gray-700 hover:bg-brand-gray-50"
            onClick={onDecline}
          >
            Decline repair
          </button>
        </div>
      </div>
    </div>
  )
}

import type { BookingSupplement } from '../../data/catalog'
import { formatPrice } from '../../data/catalog'

type Props = {
  supplement: BookingSupplement
  onApprove: () => void
  onDecline: () => void
}

export function SupplementCard({ supplement, onApprove, onDecline }: Props) {
  if (supplement.status !== 'pending') {
    return (
      <div className="rounded-xl border border-brand-gray-200 bg-brand-gray-50 p-4 text-sm">
        <span className="font-semibold text-brand-black">Quote update: </span>
        <span className="capitalize text-brand-gray-600">{supplement.status}</span>
      </div>
    )
  }

  return (
    <div className="rounded-xl border-2 border-amber-400/60 bg-amber-50/50 p-5">
      <p className="text-xs font-bold uppercase tracking-wide text-amber-700">
        Action required — quote update
      </p>
      <h3 className="mt-2 text-lg font-bold text-brand-black">{supplement.title}</h3>
      <p className="mt-2 text-sm text-brand-gray-700">{supplement.reason}</p>
      <img
        alt=""
        className="mt-3 max-h-40 w-full rounded-lg object-cover"
        src={supplement.photoUrl}
      />
      <p className="mt-3 text-sm">
        <span className="text-brand-gray-500">Extra cost: </span>
        <span className="font-bold text-brand-black">{formatPrice(supplement.extraCost)}</span>
        <span className="text-brand-gray-500"> · +{supplement.extraMinutes} min</span>
      </p>
      <div className="mt-4 flex gap-2">
        <button type="button" className="btn-primary flex-1" onClick={onApprove}>
          Approve
        </button>
        <button
          type="button"
          className="btn-secondary flex-1"
          onClick={onDecline}
        >
          Decline
        </button>
      </div>
    </div>
  )
}

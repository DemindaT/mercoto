import type { PlateVerifyStatus } from '../../hooks/useLicensePlateVerify'

type Props = {
  status: PlateVerifyStatus
  transferRequested: boolean
  onRequestTransfer: () => void
}

export function LicensePlateVerifyMessage({
  status,
  transferRequested,
  onRequestTransfer,
}: Props) {
  if (status === 'checking') {
    return (
      <p className="mt-2 flex items-center gap-2 text-sm text-brand-gray-600">
        <span
          className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-brand-primary/30 border-t-brand-primary"
          aria-hidden
        />
        Verifying license plate…
      </p>
    )
  }

  if (status === 'available') {
    return (
      <p className="mt-2 text-sm font-medium text-brand-primary">
        Plate verified — you can add this vehicle to your glovebox.
      </p>
    )
  }

  if (status === 'exists') {
    return (
      <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm">
        <p className="font-semibold text-brand-black">This plate is already registered</p>
        <p className="mt-1 text-brand-gray-600">
          If you bought this vehicle recently, request access to link it to your account.
        </p>
        <button type="button" className="btn-primary mt-3" onClick={onRequestTransfer}>
          {transferRequested ? 'Access request sent ✓' : 'Request access'}
        </button>
      </div>
    )
  }

  return null
}

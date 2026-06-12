import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useRequireAuth } from '../../hooks/useRequireAuth'
import { SellPartsLayout } from '../../components/sell-parts/SellPartsLayout'
import { useSellParts } from '../../context/SellPartsContext'
import { formatPrice } from '../../data/catalog'
import { formatLocationLabel } from '../../data/sriLankaLocations'
import type { PaymentMethod } from '../../data/sellParts'

const PAYMENT_OPTIONS: { id: PaymentMethod; label: string; hint: string }[] = [
  { id: 'card', label: 'Card', hint: 'Visa · Mastercard' },
  { id: 'koko', label: 'Koko', hint: 'Pay later in 3' },
  { id: 'frimi', label: 'Frimi', hint: 'Mobile wallet' },
]

function LockIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
      />
    </svg>
  )
}

export function SellPartsCheckoutPage() {
  const navigate = useNavigate()
  const { ready } = useRequireAuth('/sell-parts/checkout')
  const { draft, submitListing, listingFee, editingListingId } = useSellParts()
  const [payment, setPayment] = useState<PaymentMethod>('card')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (ready && editingListingId) {
      navigate('/sell-parts/create', { replace: true })
    }
  }, [ready, editingListingId, navigate])

  const price = Number.parseFloat(draft.price.replace(/,/g, '')) || 0

  if (!ready) {
    return (
      <SellPartsLayout>
        <div className="flex min-h-[40vh] items-center justify-center">
          <p className="sp-body">Loading…</p>
        </div>
      </SellPartsLayout>
    )
  }

  const pay = async () => {
    setLoading(true)
    try {
      await submitListing(payment)
      navigate('/dashboard/my-listings', { state: { submitted: true } })
    } finally {
      setLoading(false)
    }
  }

  if (!draft.title) {
    return (
      <SellPartsLayout>
        <div className="mx-auto max-w-md text-center">
          <p className="sp-body">No listing in progress.</p>
          <Link to="/sell-parts/create" className="sp-btn-primary mt-4 inline-flex">
            Create listing
          </Link>
        </div>
      </SellPartsLayout>
    )
  }

  return (
    <SellPartsLayout>
      <div className="mx-auto max-w-5xl">
        <h1 className="sp-heading sp-heading--lg text-center sm:text-left">Secure checkout</h1>
        <p className="sp-body mt-2 text-center sm:text-left">
          One-time listing fee to publish your ad after verification.
        </p>

        <div className="sp-checkout-grid mt-10">
          <div className="sp-card p-6 sm:p-8">
            <h2 className="sp-heading sp-heading--md">Listing summary</h2>
            {draft.imagePreviews[0] && (
              <img
                alt=""
                className="mt-4 aspect-video w-full rounded-lg object-cover"
                src={draft.imagePreviews[0]}
              />
            )}
            <p className="mt-4 font-bold text-lg text-black">{draft.title}</p>
            <p className="sp-micro mt-1">
              Sale price: <strong>{formatPrice(price)}</strong> ·{' '}
              {formatLocationLabel(draft.province, draft.city)}
            </p>
            <p className="sp-body mt-3 line-clamp-4">{draft.description}</p>
          </div>

          <div className="sp-card p-6 sm:p-8">
            <h2 className="sp-heading sp-heading--md">Payment</h2>

            <div className="mt-6 rounded-lg bg-[#fafafa] p-5">
              <div className="flex items-baseline justify-between gap-4">
                <span className="sp-body font-medium">Listing fee</span>
                <span className="text-2xl font-bold text-black">
                  {formatPrice(listingFee)}
                </span>
              </div>
            </div>

            <p className="sp-micro mt-6 font-semibold text-[#333]">Payment method</p>
            <div className="mt-3 flex flex-col gap-2">
              {PAYMENT_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`sp-payment-card ${payment === opt.id ? 'sp-payment-card--active' : ''}`}
                  onClick={() => setPayment(opt.id)}
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                      payment === opt.id ? 'border-black bg-black' : 'border-[#ccc]'
                    }`}
                  >
                    {payment === opt.id && (
                      <span className="h-2 w-2 rounded-full bg-white" />
                    )}
                  </span>
                  <span>
                    <span className="block font-semibold text-[#111]">{opt.label}</span>
                    <span className="sp-micro">{opt.hint}</span>
                  </span>
                </button>
              ))}
            </div>

            <div className="mt-6 rounded-lg border border-[#e8e8e8] bg-[#f9f9f9] p-4">
              <p className="sp-micro leading-relaxed">
                Your ad will be securely submitted to our operations team for verification and
                published live within <strong>2–4 hours</strong> upon payment approval.
              </p>
            </div>

            <button
              type="button"
              className={`sp-btn-primary mt-6 w-full ${loading ? 'sp-btn-primary--loading' : ''}`}
              disabled={loading}
              onClick={pay}
            >
              <LockIcon className="h-4 w-4" />
              Pay {formatPrice(listingFee)} & submit
            </button>
            <Link
              to="/sell-parts/create"
              className="mt-3 block text-center text-sm font-medium text-[#666] hover:text-black"
            >
              ← Edit listing
            </Link>
          </div>
        </div>
      </div>
    </SellPartsLayout>
  )
}

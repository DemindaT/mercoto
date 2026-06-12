import { Link, useNavigate, useParams } from 'react-router-dom'
import { PageLayout } from '../components/layout/PageLayout'
import { BackLink } from '../components/ui/BackLink'
import { useApp } from '../context/AppContext'
import { formatPrice } from '../data/catalog'

export function PaymentPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { getBooking, markInvoicePaid } = useApp()
  const booking = id ? getBooking(id) : undefined

  if (!booking) {
    return (
      <PageLayout>
        <div className="mx-auto max-w-lg px-4 py-16 text-center">
          <BackLink to="/appointments" label="Appointments" className="!flex justify-center" />
          <p className="mt-4">Not found</p>
        </div>
      </PageLayout>
    )
  }

  return (
    <PageLayout>
      <div className="mx-auto max-w-xl px-4 pb-16 pt-4 sm:px-6">
        <BackLink to={`/appointments/${booking.id}/invoice`} label="Invoice" />
        <h1 className="text-2xl font-bold text-brand-black">Contactless payment</h1>
        <p className="mt-2 text-sm text-brand-gray-600">
          Secure gateway (Stripe) — Apple Pay, Google Pay, or card. Garage dashboard updates to
          PAID instantly.
        </p>
        <div className="mt-6 rounded-xl border border-brand-gray-200 bg-white p-5">
          <p className="text-sm text-brand-gray-500">{booking.businessName}</p>
          <p className="mt-2 text-3xl font-bold">{formatPrice(booking.price)}</p>
          <div className="mt-4 space-y-2">
            <button
              type="button"
              className="w-full rounded-full bg-brand-black py-3 text-sm font-semibold text-white"
              onClick={() => {
                markInvoicePaid(booking.id)
                navigate(`/appointments/${booking.id}/rate`)
              }}
            >
              Apple Pay
            </button>
            <button
              type="button"
              className="w-full rounded-full border border-brand-gray-200 py-3 text-sm font-semibold"
              onClick={() => {
                markInvoicePaid(booking.id)
                navigate(`/appointments/${booking.id}/rate`)
              }}
            >
              Google Pay
            </button>
            <button
              type="button"
              className="btn-primary w-full py-3"
              onClick={() => {
                markInvoicePaid(booking.id)
                navigate(`/appointments/${booking.id}/rate`)
              }}
            >
              Pay with card · {formatPrice(booking.price)}
            </button>
          </div>
        </div>
        <Link
          to={`/appointments/${booking.id}/invoice`}
          className="mt-4 block text-center text-sm text-brand-primary hover:underline"
        >
          View invoice
        </Link>
      </div>
    </PageLayout>
  )
}

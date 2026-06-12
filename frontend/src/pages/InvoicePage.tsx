import { Link, useParams } from 'react-router-dom'
import { PageLayout } from '../components/layout/PageLayout'
import { BackLink } from '../components/ui/BackLink'
import { useApp } from '../context/AppContext'
import { formatPrice } from '../data/catalog'

export function InvoicePage() {
  const { id } = useParams<{ id: string }>()
  const { getBooking } = useApp()
  const booking = id ? getBooking(id) : undefined

  if (!booking) {
    return (
      <PageLayout>
        <div className="mx-auto max-w-lg px-4 py-16 text-center">
          <BackLink to="/appointments" label="Appointments" className="!flex justify-center" />
          <p className="mt-4">Invoice not found.</p>
        </div>
      </PageLayout>
    )
  }

  const lines = [
    { label: booking.serviceName, amount: booking.price },
    ...(booking.supplement?.status === 'approved'
      ? [{ label: booking.supplement.title, amount: booking.supplement.extraCost }]
      : []),
  ]
  const subtotal = lines.reduce((s, l) => s + l.amount, 0)

  return (
    <PageLayout>
      <div className="mx-auto max-w-lg px-4 pb-16 pt-4 sm:px-6">
        <BackLink to={`/appointments/${booking.id}`} label="Appointment" />
        <p className="mt-2 text-xs font-semibold uppercase text-brand-gray-500">Invoice</p>
        <h1 className="mt-2 text-2xl font-bold text-brand-black">Itemized invoice</h1>
        <p className="mt-1 text-sm text-brand-gray-500">Sent via SMS when your service is complete.</p>

        <div className="mt-6 rounded-xl border border-brand-gray-200 bg-white p-6 shadow-card">
          <p className="font-bold">{booking.businessName}</p>
          <p className="text-sm text-brand-gray-500">
            {booking.date} · {booking.vehicleLabel}
          </p>
          <ul className="mt-6 space-y-2 border-t border-brand-gray-100 pt-4 text-sm">
            {lines.map((l) => (
              <li key={l.label} className="flex justify-between">
                <span>{l.label}</span>
                <span className="font-medium">{formatPrice(l.amount)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex justify-between border-t border-brand-gray-100 pt-4 text-lg font-bold">
            <span>Total</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
        </div>

        {!booking.invoicePaid ? (
          <Link
            to={`/appointments/${booking.id}/pay`}
            className="btn-primary mt-6 block w-full py-3 text-center"
          >
            Pay now
          </Link>
        ) : (
          <p className="mt-6 text-center text-sm font-semibold text-brand-primary">Paid in full ✓</p>
        )}
        <Link
          to={`/appointments/${booking.id}`}
          className="mt-3 block text-center text-sm text-brand-gray-500 hover:text-brand-primary"
        >
          Back to appointment
        </Link>
      </div>
    </PageLayout>
  )
}

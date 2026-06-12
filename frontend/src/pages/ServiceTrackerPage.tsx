import { useParams } from 'react-router-dom'
import { PageLayout } from '../components/layout/PageLayout'
import { BackLink } from '../components/ui/BackLink'
import { PizzaTracker } from '../components/tracker/PizzaTracker'
import { VisualProofFeed } from '../components/tracker/VisualProofFeed'
import { useApp } from '../context/AppContext'
import { useRequireAuth } from '../hooks/useRequireAuth'
import { formatPrice } from '../data/catalog'

export function ServiceTrackerPage() {
  const { id } = useParams<{ id: string }>()
  const { ready } = useRequireAuth(id ? `/track/${id}` : '/appointments')
  const { getBooking, advanceServicePhase } = useApp()
  const booking = id ? getBooking(id) : undefined

  if (!ready) return null

  if (!booking) {
    return (
      <PageLayout hideFooter>
        <div className="mx-auto max-w-lg px-4 py-16 text-center">
          <p>Service not found.</p>
          <BackLink to="/appointments" label="Appointments" className="mt-4 !flex justify-center" />
        </div>
      </PageLayout>
    )
  }

  const phase = booking.servicePhase ?? 'checked_in'

  return (
    <PageLayout hideFooter>
      <div className="tracker-page mx-auto max-w-lg px-4 pb-24 pt-4 sm:px-6">
        <BackLink to={`/appointments/${booking.id}`} label="Appointment details" />

        <div className="mt-4 rounded-2xl border border-brand-gray-200 bg-white p-5 shadow-card">
          <p className="text-xs font-bold uppercase tracking-wide text-brand-primary">
            Live repair tracker
          </p>
          <h1 className="mt-1 text-xl font-bold text-brand-black">{booking.businessName}</h1>
          <p className="text-sm text-brand-gray-600">{booking.vehicleLabel ?? booking.serviceName}</p>
          <div className="mt-5">
            <PizzaTracker phase={phase} />
          </div>
        </div>

        <section className="mt-6">
          <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-brand-gray-500">
            Visual proof feed
          </h2>
          <VisualProofFeed events={booking.trackerEvents ?? []} />
        </section>

        {booking.status === 'in_progress' && (
          <button
            type="button"
            className="btn-secondary mt-6 w-full text-sm"
            onClick={() => advanceServicePhase(booking.id)}
          >
            Advance status (demo)
          </button>
        )}

        <div className="mt-4 rounded-xl border border-brand-gray-100 bg-brand-gray-50 p-4 text-sm">
          <div className="flex justify-between">
            <span className="text-brand-gray-500">Running total</span>
            <span className="font-bold">{formatPrice(booking.price)}</span>
          </div>
        </div>
      </div>

    </PageLayout>
  )
}

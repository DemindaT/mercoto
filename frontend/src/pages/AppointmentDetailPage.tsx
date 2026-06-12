import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { BookButton } from '../components/booking/BookButton'
import { ServiceTracker } from '../components/flow/ServiceTracker'
import { SupplementCard } from '../components/flow/SupplementCard'
import { useApp } from '../context/AppContext'
import { PageLayout } from '../components/layout/PageLayout'
import { BackLink } from '../components/ui/BackLink'
import { formatPrice, getAvailableSlots } from '../data/catalog'

export function AppointmentDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const {
    getBooking,
    cancelBooking,
    rescheduleBooking,
    startServiceDemo,
    advanceServicePhase,
    respondSupplement,
  } = useApp()
  const booking = id ? getBooking(id) : undefined

  const [rescheduling, setRescheduling] = useState(false)
  const [newDate, setNewDate] = useState('')
  const [newTime, setNewTime] = useState('')
  const slots = getAvailableSlots()

  if (!booking) {
    return (
      <PageLayout>
        <div className="mx-auto max-w-lg px-4 py-16 text-center">
          <BackLink to="/appointments" label="Appointments" className="!flex justify-center" />
          <p className="mt-4">Appointment not found.</p>
        </div>
      </PageLayout>
    )
  }

  const handleReschedule = () => {
    if (newDate && newTime) {
      rescheduleBooking(booking.id, newDate, newTime)
      setRescheduling(false)
    }
  }

  return (
    <PageLayout>
      <div className="mx-auto max-w-lg px-4 pb-8 pt-4 sm:px-6">
        <BackLink to="/appointments" label="Appointments" />

        <div className="mt-6 overflow-hidden rounded-xl border border-brand-gray-200 bg-white shadow-card">
          <img alt="" className="h-48 w-full object-cover" src={booking.businessImageUrl} />
          <div className="p-6">
            <span
              className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                booking.status === 'upcoming'
                  ? 'bg-brand-primary/10 text-brand-primary'
                  : booking.status === 'cancelled'
                    ? 'bg-error/10 text-error'
                    : 'bg-brand-gray-100 text-brand-gray-600'
              }`}
            >
              {booking.status}
            </span>
            <h1 className="mt-3 text-2xl font-bold">{booking.businessName}</h1>
            <p className="text-brand-gray-500">{booking.serviceName}</p>

            <dl className="mt-6 space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-brand-gray-500">Date & time</dt>
                <dd className="font-semibold">
                  {booking.date} at {booking.time}
                </dd>
              </div>
              {booking.vehicleLabel && (
                <div className="flex justify-between">
                  <dt className="text-brand-gray-500">Vehicle</dt>
                  <dd className="font-semibold">{booking.vehicleLabel}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-brand-gray-500">Duration</dt>
                <dd>{booking.durationMinutes} min</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-brand-gray-500">Location</dt>
                <dd>{booking.location}</dd>
              </div>
              <div className="flex justify-between border-t border-brand-gray-100 pt-3">
                <dt className="font-semibold">Total</dt>
                <dd className="font-bold">{formatPrice(booking.price)}</dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Phase 3: live tracker & supplement */}
        {booking.status === 'in_progress' && booking.servicePhase && (
          <div className="mt-6 space-y-4">
            <Link
              to={`/track/${booking.id}`}
              className="btn-primary block w-full py-3 text-center text-sm"
            >
              Open full-screen live tracker
            </Link>
            <ServiceTracker phase={booking.servicePhase} events={booking.trackerEvents} />
            {booking.supplement && booking.supplement.status !== 'pending' && (
              <SupplementCard
                supplement={booking.supplement}
                onApprove={() => respondSupplement(booking.id, true)}
                onDecline={() => respondSupplement(booking.id, false)}
              />
            )}
            <button
              type="button"
              className="btn-secondary w-full text-sm"
              onClick={() => advanceServicePhase(booking.id)}
            >
              Advance status (demo)
            </button>
          </div>
        )}

        {booking.status === 'completed' && !booking.invoicePaid && (
          <Link
            to={`/appointments/${booking.id}/invoice`}
            className="btn-primary mt-6 block w-full py-3 text-center"
          >
            View invoice & pay
          </Link>
        )}

        {booking.invoicePaid && !booking.rated && (
          <Link
            to={`/appointments/${booking.id}/rate`}
            className="btn-secondary mt-4 block w-full py-3 text-center"
          >
            Leave a rating
          </Link>
        )}

        {booking.status === 'upcoming' && (
          <div className="mt-6 flex flex-col gap-3">
            {!rescheduling ? (
              <>
                <button
                  type="button"
                  className="btn-secondary w-full text-sm"
                  onClick={() => startServiceDemo(booking.id)}
                >
                  Simulate check-in & live tracker (demo)
                </button>
                <button
                  type="button"
                  className="rounded-full border border-brand-primary py-3 font-semibold text-brand-primary hover:bg-brand-primary/5"
                  onClick={() => setRescheduling(true)}
                >
                  Reschedule
                </button>
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={() => {
                    cancelBooking(booking.id)
                    navigate('/appointments')
                  }}
                >
                  Cancel appointment
                </button>
                <BookButton
                  businessId={booking.businessId}
                  serviceId={booking.serviceId}
                  className="text-center text-sm font-medium text-brand-primary hover:underline"
                >
                  Book again
                </BookButton>
              </>
            ) : (
              <div className="rounded-xl border border-brand-gray-200 p-4">
                <p className="mb-3 font-semibold">Pick a new time</p>
                <div className="mb-3 flex flex-wrap gap-2">
                  {slots.slice(0, 7).map((s) => (
                    <button
                      key={s.date}
                      type="button"
                      className={`rounded-full border px-2 py-1 text-xs ${
                        newDate === s.date ? 'border-brand-primary bg-brand-primary text-white' : ''
                      }`}
                      onClick={() => {
                        setNewDate(s.date)
                        setNewTime('')
                      }}
                    >
                      {s.date.slice(5)}
                    </button>
                  ))}
                </div>
                {newDate && (
                  <div className="mb-3 flex flex-wrap gap-2">
                    {(slots.find((s) => s.date === newDate)?.times ?? []).map((t) => (
                      <button
                        key={t}
                        type="button"
                        className={`rounded-full border px-3 py-1 text-sm ${
                          newTime === t ? 'border-brand-primary bg-brand-primary text-white' : ''
                        }`}
                        onClick={() => setNewTime(t)}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                )}
                <div className="flex gap-2">
                  <button
                    type="button"
                    className="flex-1 rounded-full bg-brand-primary py-2 text-sm font-semibold text-white disabled:opacity-40"
                    disabled={!newDate || !newTime}
                    onClick={handleReschedule}
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    className="rounded-full border px-4 py-2 text-sm"
                    onClick={() => setRescheduling(false)}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </PageLayout>
  )
}

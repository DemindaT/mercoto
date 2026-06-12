import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { BookingSuccessModal } from '../components/booking/BookingSuccessModal'
import { CarIcon } from '../components/icons'
import { PageLayout } from '../components/layout/PageLayout'
import { BackLink } from '../components/ui/BackLink'
import { VehicleForm, emptyVehicle, isVehicleValid } from '../components/vehicles/VehicleForm'
import { useApp } from '../context/AppContext'
import { useRequireAuth } from '../hooks/useRequireAuth'
import { bookPath } from '../lib/auth'
import { getSmartCalendarSlots } from '../lib/smartCalendar'
import { formatPrice, getBusinessDetail, getServicesForBusiness } from '../data/catalog'
import { vehicleLabel } from '../data/vehicles'
import type { Vehicle } from '../data/vehicles'

const STEPS = ['Vehicle', 'Services', 'Smart calendar', 'Confirm'] as const
const STEP_SHORT = ['Vehicle', 'Services', 'Date', 'Confirm'] as const

export function BookingPage() {
  const { businessId } = useParams<{ businessId: string }>()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { addBooking, confirmJobCard, bookings, vehicles, addVehicle, user } = useApp()
  const bookingRedirect = businessId
    ? bookPath(businessId, searchParams.get('service') ?? undefined)
    : '/'
  const { ready } = useRequireAuth(bookingRedirect)

  const business = businessId ? getBusinessDetail(businessId) : null
  const services = businessId ? getServicesForBusiness(businessId) : []
  const smartSlots = useMemo(
    () => (businessId ? getSmartCalendarSlots(businessId, bookings, 3) : []),
    [businessId, bookings],
  )

  const preselectedService = searchParams.get('service')
  const preselectedServices = searchParams.get('services')

  const [step, setStep] = useState(0)
  const [serviceIds, setServiceIds] = useState<string[]>(() => {
    if (preselectedServices) {
      return preselectedServices.split(',').filter(Boolean)
    }
    if (preselectedService) return [preselectedService]
    return []
  })
  const [vehicleId, setVehicleId] = useState(vehicles[0]?.id ?? '')
  const [showAddVehicle, setShowAddVehicle] = useState(false)
  const [newVehicle, setNewVehicle] = useState(emptyVehicle())
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [showSuccess, setShowSuccess] = useState(false)
  const [bookingId, setBookingId] = useState<string | null>(null)

  const selectedServices = services.filter((s) => serviceIds.includes(s.id))
  const selectedVehicle = vehicles.find((v) => v.id === vehicleId)
  const totalPrice = selectedServices.reduce((s, x) => s + x.price, 0)
  const totalMinutes = selectedServices.reduce((s, x) => s + x.durationMinutes, 0)
  const laborHours = (totalMinutes / 60).toFixed(1)

  const toggleService = (id: string) => {
    setServiceIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    )
  }

  if (!ready) {
    return (
      <PageLayout hideFooter>
        <div className="flex min-h-[50vh] items-center justify-center text-sm text-brand-gray-500">
          Loading…
        </div>
      </PageLayout>
    )
  }

  if (!business) {
    return (
      <PageLayout>
        <div className="mx-auto max-w-lg px-4 py-16 text-center">
          <BackLink to="/search" label="Search" className="!flex justify-center" />
          <p className="mt-4">Business not found.</p>
        </div>
      </PageLayout>
    )
  }

  if (vehicles.length === 0 && step > 0) {
    return (
      <PageLayout>
        <div className="mx-auto max-w-lg px-4 py-16 text-center">
          <BackLink to={`/business/${business.id}`} label={business.name} className="!flex justify-center" />
          <p className="mt-4 font-semibold">Add a vehicle to your Digital Glovebox first</p>
          <p className="mt-2 text-sm text-brand-gray-600">
            Bookings require a verified vehicle (VIN + license plate).
          </p>
          <Link to="/onboarding" className="btn-primary mt-6 inline-block">
            Set up glovebox
          </Link>
        </div>
      </PageLayout>
    )
  }

  const canNext = () => {
    if (step === 0) return !!vehicleId
    if (step === 1) return serviceIds.length > 0
    if (step === 2) return !!date && !!time
    return true
  }

  const handleConfirm = () => {
    if (!selectedVehicle || selectedServices.length === 0) return
    const primary = selectedServices[0]!
    const booking = addBooking({
      businessId: business.id,
      businessName: business.name,
      businessImageUrl: business.imageUrl,
      serviceId: primary.id,
      serviceIds,
      serviceName: selectedServices.map((s) => s.name).join(', '),
      staffId: null,
      staffName: '—',
      vehicleId: selectedVehicle.id,
      vehicleLabel: vehicleLabel(selectedVehicle),
      date,
      time,
      price: totalPrice,
      location: business.location,
      durationMinutes: totalMinutes,
    })
    confirmJobCard(booking.id)
    setBookingId(booking.id)
    setShowSuccess(true)
  }

  const saveNewVehicle = () => {
    if (!isVehicleValid(newVehicle)) return
    const v = addVehicle(newVehicle)
    setVehicleId(v.id)
    setShowAddVehicle(false)
    setNewVehicle(emptyVehicle())
  }

  const selectedDay = smartSlots.find((s) => s.date === date)

  return (
    <PageLayout>
      {showSuccess && bookingId && selectedVehicle && (
        <BookingSuccessModal
          businessName={business.name}
          date={date}
          time={time}
          bookingId={bookingId}
          plate={selectedVehicle.registration}
          email={user?.email}
          onClose={() => navigate(`/appointments/${bookingId}`)}
        />
      )}

      <div className="mx-auto max-w-xl px-4 pb-8 pt-4 sm:px-6">
        <BackLink to={`/business/${business.id}`} label={business.name} />
        <h1 className="mt-3 text-2xl font-bold tracking-tight">Book appointment</h1>

        <div className="mt-6 flex gap-1.5 sm:gap-2">
          {STEPS.map((label, i) => (
            <div
              key={label}
              className={`min-w-0 flex-1 rounded-full px-1.5 py-2 text-center text-xs font-semibold leading-tight sm:px-3 sm:py-2 sm:text-sm ${
                i === step
                  ? 'bg-brand-primary text-white'
                  : i < step
                    ? 'bg-brand-primary/15 text-brand-primary'
                    : 'bg-brand-gray-100 text-brand-gray-500'
              }`}
            >
              <span className="sm:hidden">{STEP_SHORT[i]}</span>
              <span className="hidden sm:inline">{label}</span>
            </div>
          ))}
        </div>

        <div className="mt-6 rounded-xl border border-brand-gray-200/80 bg-white p-5">
          {step === 0 && (
            <div className="space-y-3">
              <p className="text-sm text-brand-gray-500">Select vehicle from your Digital Glovebox</p>
              {vehicles.map((v: Vehicle) => (
                <button
                  key={v.id}
                  type="button"
                  className={`flex w-full items-center gap-3 rounded-full border p-3 text-left text-sm ${
                    vehicleId === v.id
                      ? 'border-brand-primary bg-brand-primary/5'
                      : 'border-brand-gray-200'
                  }`}
                  onClick={() => setVehicleId(v.id)}
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-gray-100 text-brand-primary">
                    <CarIcon className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-semibold">
                      {v.brand} {v.model} ({v.year})
                    </p>
                    <p className="text-xs text-brand-gray-500">{v.registration}</p>
                  </div>
                </button>
              ))}
              {showAddVehicle ? (
                <div className="rounded-lg border border-brand-gray-200 bg-brand-gray-50 p-4">
                  <VehicleForm value={newVehicle} onChange={setNewVehicle} compact />
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      className="rounded-full bg-brand-primary px-4 py-2 text-xs font-semibold text-white"
                      onClick={saveNewVehicle}
                    >
                      Save vehicle
                    </button>
                    <button
                      type="button"
                      className="text-xs text-brand-gray-500"
                      onClick={() => setShowAddVehicle(false)}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  className="w-full rounded-full border border-dashed border-brand-gray-300 py-3 text-sm font-medium text-brand-primary"
                  onClick={() => setShowAddVehicle(true)}
                >
                  + Add vehicle
                </button>
              )}
            </div>
          )}

          {step === 1 && (
            <div>
              <p className="mb-3 text-sm text-brand-gray-500">
                Select one or more services — labor time and cost are summed automatically.
              </p>
              <ul className="divide-y divide-brand-gray-100">
                {services.map((s) => {
                  const checked = serviceIds.includes(s.id)
                  return (
                    <li key={s.id}>
                      <label className="flex cursor-pointer items-center justify-between gap-3 py-3.5 text-sm">
                        <div className="flex items-start gap-3">
                          <input
                            type="checkbox"
                            className="mt-1 h-4 w-4 rounded border-brand-gray-300 text-brand-primary"
                            checked={checked}
                            onChange={() => toggleService(s.id)}
                          />
                          <div>
                            <p className="font-semibold">{s.name}</p>
                            <p className="text-xs text-brand-gray-500">{s.durationMinutes} min</p>
                          </div>
                        </div>
                        <span className="font-semibold">{formatPrice(s.price)}</span>
                      </label>
                    </li>
                  )
                })}
              </ul>
              {serviceIds.length > 0 && (
                <div className="mt-4 rounded-lg bg-brand-primary/5 p-3 text-sm">
                  <p>
                    <strong>Est. labor:</strong> {laborHours} hours ·{' '}
                    <strong>Base cost:</strong> {formatPrice(totalPrice)}
                  </p>
                </div>
              )}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <p className="text-sm text-brand-gray-500">
                Live bay capacity (3 bays). Full slots are grayed out.
              </p>
              <div>
                <p className="mb-2 text-xs font-semibold uppercase text-brand-gray-500">Date</p>
                <div className="flex flex-wrap gap-1.5">
                  {smartSlots.map((s) => (
                    <button
                      key={s.date}
                      type="button"
                      className={`rounded-full border px-2.5 py-1.5 text-xs ${
                        date === s.date
                          ? 'border-brand-primary bg-brand-primary text-white'
                          : 'border-brand-gray-200'
                      }`}
                      onClick={() => {
                        setDate(s.date)
                        setTime('')
                      }}
                    >
                      {new Date(s.date + 'T12:00:00').toLocaleDateString('en-LK', {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </button>
                  ))}
                </div>
              </div>
              {date && selectedDay && (
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase text-brand-gray-500">Time</p>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedDay.times.map((slot) => (
                      <button
                        key={slot.time}
                        type="button"
                        disabled={!slot.available}
                        title={
                          slot.available
                            ? `${slot.bayCapacity - slot.bookedBays} bay(s) free`
                            : `All ${slot.bayCapacity} bays booked`
                        }
                        className={`rounded-full border px-3 py-1.5 text-xs ${
                          !slot.available
                            ? 'cursor-not-allowed border-brand-gray-100 bg-brand-gray-50 text-brand-gray-300 line-through'
                            : time === slot.time
                              ? 'border-brand-primary bg-brand-primary text-white'
                              : 'border-brand-gray-200'
                        }`}
                        onClick={() => slot.available && setTime(slot.time)}
                      >
                        {slot.time}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {step === 3 && selectedVehicle && selectedServices.length > 0 && (
            <div className="space-y-3 text-sm">
              <div className="flex justify-between gap-3">
                <span className="shrink-0 text-brand-gray-500">Vehicle</span>
                <span className="text-right font-medium">{vehicleLabel(selectedVehicle)}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="shrink-0 text-brand-gray-500">Services</span>
                <span className="max-w-[55%] text-right font-medium">
                  {selectedServices.map((s) => s.name).join(', ')}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-brand-gray-500">Labor estimate</span>
                <span className="font-medium">{laborHours} hrs</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-brand-gray-500">When</span>
                <span className="font-medium">
                  {date} · {time}
                </span>
              </div>
              <div className="flex justify-between border-t border-brand-gray-100 pt-3 text-base font-bold">
                <span>Total</span>
                <span>{formatPrice(totalPrice)}</span>
              </div>
              <p className="text-xs text-brand-gray-500">
                Confirming creates a draft job card, sends a calendar invite (.ics) to your email,
                and an SMS confirmation.
              </p>
            </div>
          )}
        </div>

        <div className="mt-5 flex justify-between gap-3">
          <button
            type="button"
            className="rounded-full border border-brand-gray-200 px-5 py-2.5 text-sm font-medium disabled:opacity-40"
            disabled={step === 0}
            onClick={() => setStep((s) => s - 1)}
          >
            Back
          </button>
          {step < 3 ? (
            <button
              type="button"
              className="rounded-full bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-40"
              disabled={!canNext()}
              onClick={() => setStep((s) => s + 1)}
            >
              Continue
            </button>
          ) : (
            <button
              type="button"
              className="rounded-full bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white"
              onClick={handleConfirm}
            >
              Confirm
            </button>
          )}
        </div>
      </div>
    </PageLayout>
  )
}

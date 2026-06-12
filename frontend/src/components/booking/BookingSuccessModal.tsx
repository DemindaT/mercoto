import { useMemo } from 'react'
import { Link } from 'react-router-dom'

type Props = {
  businessName: string
  date: string
  time: string
  bookingId: string
  plate: string
  email?: string
  onClose: () => void
}

function buildIcsUrl(businessName: string, date: string, time: string, bookingId: string) {
  const start = new Date(`${date}T${time}:00`)
  const end = new Date(start.getTime() + 90 * 60 * 1000)
  const fmt = (d: Date) =>
    d
      .toISOString()
      .replace(/[-:]/g, '')
      .replace(/\.\d{3}/, '')
  const body = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'BEGIN:VEVENT',
    `UID:${bookingId}@mercoto.app`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:Vehicle service — ${businessName}`,
    `DESCRIPTION:Mercoto appointment ${bookingId}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(body)}`
}

export function BookingSuccessModal({
  businessName,
  date,
  time,
  bookingId,
  plate,
  email,
  onClose,
}: Props) {
  const icsUrl = useMemo(
    () => buildIcsUrl(businessName, date, time, bookingId),
    [businessName, date, time, bookingId],
  )
  const smsPreview = `Your appointment for ${plate} is confirmed for ${date} at ${time}.`

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4">
      <button
        type="button"
        data-shape="rect"
        className="absolute inset-0 bg-brand-black/40 backdrop-blur-sm animate-fade-in"
        aria-label="Close"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-labelledby="booking-success-title"
        className="relative w-full max-w-md animate-success-pop rounded-2xl bg-white p-8 text-center shadow-2xl"
      >
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-brand-primary/10">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-primary text-3xl text-white animate-check-pop">
            ✓
          </div>
        </div>
        <h2 id="booking-success-title" className="text-2xl font-bold text-brand-black">
          Draft job card created
        </h2>
        <p className="mt-2 text-sm text-brand-gray-500">
          Appointment at <strong className="text-brand-black">{businessName}</strong> —{' '}
          <strong className="text-brand-black">
            {date} at {time}
          </strong>
        </p>

        <div className="mt-6 space-y-3 rounded-xl border border-brand-gray-100 bg-brand-gray-50 p-4 text-left text-sm">
          <p>
            <span className="font-semibold text-brand-black">SMS sent:</span>{' '}
            <span className="text-brand-gray-600">{smsPreview}</span>
          </p>
          {email && (
            <p>
              <span className="font-semibold text-brand-black">Calendar invite:</span>{' '}
              <span className="text-brand-gray-600">.ics emailed to {email}</span>
            </p>
          )}
          <a
            href={icsUrl}
            download={`mercoto-${bookingId}.ics`}
            className="inline-block text-sm font-semibold text-brand-primary hover:underline"
          >
            Download .ics file
          </a>
        </div>

        <div className="mt-8 flex flex-col gap-2">
          <Link
            to={`/appointments/${bookingId}`}
            className="rounded-full bg-brand-primary py-3 text-sm font-semibold text-white hover:bg-brand-accent"
            onClick={onClose}
          >
            View appointment
          </Link>
          <Link
            to="/appointments"
            className="rounded-full border border-brand-gray-200 py-3 text-sm font-semibold text-brand-gray-700 hover:bg-brand-gray-50"
            onClick={onClose}
          >
            All appointments
          </Link>
        </div>
      </div>
    </div>
  )
}

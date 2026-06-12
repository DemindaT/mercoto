import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { PageLayout } from '../components/layout/PageLayout'
import { BackLink } from '../components/ui/BackLink'
import { StarIcon } from '../components/icons'
import { useApp } from '../context/AppContext'

export function RatePage() {
  const { id } = useParams<{ id: string }>()
  const { getBooking, submitRating } = useApp()
  const booking = id ? getBooking(id) : undefined
  const [stars, setStars] = useState(5)
  const [review, setReview] = useState('')
  const [done, setDone] = useState(false)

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

  if (done || booking.rated) {
    return (
      <PageLayout>
        <div className="mx-auto max-w-lg px-4 py-16 text-center">
          <BackLink to={`/appointments/${booking.id}`} label="Appointment" className="!flex justify-center" />
          <h1 className="mt-4 text-2xl font-bold text-brand-black">Thank you!</h1>
          <p className="mt-2 text-sm text-brand-gray-600">
            Your rating was saved. Service history and invoice are in your profile.
          </p>
          <Link to="/appointments" className="btn-primary mt-6 inline-block">
            Appointments
          </Link>
        </div>
      </PageLayout>
    )
  }

  return (
    <PageLayout>
      <div className="mx-auto max-w-xl px-4 pb-16 pt-4 sm:px-6">
        <BackLink to={`/appointments/${booking.id}`} label="Appointment" />
        <p className="mt-2 text-xs text-brand-gray-500">
          Automated feedback · sent 60 minutes after job card marked PAID
        </p>
        <h1 className="mt-2 text-2xl font-bold text-brand-black">Rate your visit</h1>
        <p className="mt-1 text-sm text-brand-gray-600">{booking.businessName}</p>

        <div className="mt-6 flex justify-center gap-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              aria-label={`${n} stars`}
              onClick={() => setStars(n)}
            >
              <StarIcon
                className={`h-8 w-8 ${n <= stars ? 'text-amber-400' : 'text-brand-gray-300'}`}
              />
            </button>
          ))}
        </div>

        <textarea
          className="input-field mt-6 min-h-[100px]"
          placeholder="Brief review (optional)"
          value={review}
          onChange={(e) => setReview(e.target.value)}
        />

        <button
          type="button"
          className="btn-primary mt-4 w-full py-3"
          onClick={() => {
            submitRating(booking.id, stars, review)
            setDone(true)
          }}
        >
          Submit rating
        </button>
      </div>
    </PageLayout>
  )
}

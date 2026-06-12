import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import type { Booking } from '../../data/catalog'
import { formatPrice } from '../../data/catalog'
import {
  formatActivityDateTime,
  formatDurationLabel,
  formatReceiptAmount,
  formatServiceDurationShort,
  getReceiptBreakdown,
} from '../../lib/activityFormat'
import { BookButton } from '../booking/BookButton'
import {
  CartIcon,
  CheckCircleIcon,
  ChevronRightIcon,
  MessageIcon,
  StarOutlineIcon,
  StorefrontIcon,
} from '../icons'
import { useApp } from '../../context/AppContext'

type Props = {
  booking: Booking
}

function StatusBadge({ booking }: { booking: Booking }) {
  if (booking.status === 'completed') {
    return (
      <span className="activity-status-badge activity-status-badge--completed">
        <CheckCircleIcon className="activity-status-badge__check h-4 w-4 shrink-0" />
        Completed
      </span>
    )
  }
  if (booking.status === 'upcoming') {
    return (
      <span className="activity-status-badge activity-status-badge--upcoming">Upcoming</span>
    )
  }
  if (booking.status === 'in_progress') {
    return (
      <span className="activity-status-badge activity-status-badge--progress">In progress</span>
    )
  }
  if (booking.status === 'cancelled') {
    return (
      <span className="activity-status-badge activity-status-badge--cancelled">Cancelled</span>
    )
  }
  return null
}

export function ActivityDetailPanel({ booking }: Props) {
  const navigate = useNavigate()
  const { cancelBooking, submitRating } = useApp()
  const [rating, setRating] = useState(0)

  const isCompleted = booking.status === 'completed'
  const isUpcoming = booking.status === 'upcoming' || booking.status === 'in_progress'
  const dateTimeLine = formatActivityDateTime(booking.date, booking.time)
  const receipt = getReceiptBreakdown(booking.price, 0)
  const primaryService =
    booking.serviceName.split(',')[0]?.trim() || booking.serviceName

  return (
    <article className="activity-preview-card">
      <div className="activity-preview-card__hero">
        <img
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          src={booking.businessImageUrl}
        />
        <div className="activity-preview-card__hero-scrim" aria-hidden />
        <h2 className="activity-preview-card__hero-title">{booking.businessName}</h2>
      </div>

      <div className="activity-preview-card__body">
        <div className="activity-preview-card__intro">
          <StatusBadge booking={booking} />
          <p className="activity-preview-card__datetime">{dateTimeLine}</p>
          <p className="activity-preview-card__duration">
            {formatDurationLabel(booking.durationMinutes)}
          </p>
        </div>

        {isCompleted && !booking.rated && (
          <div className="activity-review-box">
            <p className="activity-review-box__title">
              How was your experience at {booking.businessName}?
            </p>
            <span className="activity-review-box__subtitle">Let us know your thoughts</span>
            <div className="activity-review-box__stars">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-label={`Rate ${n} stars`}
                  className="activity-review-box__star-btn"
                  onClick={() => {
                    setRating(n)
                    submitRating(booking.id, n, '')
                  }}
                >
                  <StarOutlineIcon filled={n <= rating} />
                </button>
              ))}
            </div>
          </div>
        )}

        <nav className="activity-preview-actions" aria-label="Appointment actions">
          <BookButton
            businessId={booking.businessId}
            serviceId={booking.serviceId}
            className="activity-preview-action"
          >
            <span className="activity-preview-action__label">
              <span className="activity-preview-action__icon" aria-hidden>
                <CartIcon />
              </span>
              Book again
            </span>
            <ChevronRightIcon className="activity-preview-action__chevron" />
          </BookButton>
          <Link to="/messages" className="activity-preview-action">
            <span className="activity-preview-action__label">
              <span className="activity-preview-action__icon" aria-hidden>
                <MessageIcon className="h-[18px] w-[18px]" />
              </span>
              Send message
            </span>
            <ChevronRightIcon className="activity-preview-action__chevron" />
          </Link>
          <Link to={`/business/${booking.businessId}`} className="activity-preview-action">
            <span className="activity-preview-action__label">
              <span className="activity-preview-action__icon" aria-hidden>
                <StorefrontIcon />
              </span>
              View venue
            </span>
            <ChevronRightIcon className="activity-preview-action__chevron" />
          </Link>
        </nav>

        <section className="activity-preview-overview">
          <h3 className="activity-preview-overview__heading">Overview</h3>

          <div className="activity-preview-overview__service">
            <div>
              <p className="activity-preview-overview__service-name">{primaryService}</p>
              <p className="activity-preview-overview__service-duration">
                {formatServiceDurationShort(booking.durationMinutes)}
              </p>
            </div>
            <p className="activity-preview-overview__service-price">
              {formatPrice(booking.price)}
            </p>
          </div>

          <div className="activity-preview-overview__divider" aria-hidden />

          <div className="activity-preview-overview__receipt">
            <div className="activity-preview-overview__receipt-row">
              <span>Cart discount</span>
              <span>{formatReceiptAmount(receipt.cartDiscount, { signedDiscount: true })}</span>
            </div>
            <div className="activity-preview-overview__receipt-row">
              <span>Subtotal</span>
              <span>{formatReceiptAmount(receipt.subtotal)}</span>
            </div>
            <div className="activity-preview-overview__receipt-row">
              <span>Tax</span>
              <span>{formatReceiptAmount(receipt.tax)}</span>
            </div>
            <div className="activity-preview-overview__receipt-row activity-preview-overview__receipt-row--total">
              <span>Total</span>
              <span>{formatPrice(receipt.total)}</span>
            </div>
          </div>

          {isCompleted && (
            <Link
              to={`/appointments/${booking.id}/invoice`}
              className="activity-preview-overview__invoice-link"
            >
              View invoice
            </Link>
          )}
        </section>

        <section className="activity-preview-more">
          <h3 className="activity-preview-more__heading">More details</h3>
          <h4 className="activity-preview-more__subheading">Cancellation policy</h4>
          <p className="activity-preview-more__text">
            {isUpcoming
              ? 'Cancel anytime before your appointment from this page or contact the venue.'
              : 'You can cancel anytime before your appointment.'}
          </p>
        </section>

        {isUpcoming && (
          <button
            type="button"
            className="btn-cancel activity-preview-card__cancel"
            onClick={() => {
              cancelBooking(booking.id)
              navigate('/appointments')
            }}
          >
            Cancel appointment
          </button>
        )}

        {isCompleted && !booking.invoicePaid && (
          <Link
            to={`/appointments/${booking.id}/pay`}
            className="btn-primary activity-preview-card__pay block w-full py-3 text-center"
          >
            Pay now
          </Link>
        )}
      </div>
    </article>
  )
}

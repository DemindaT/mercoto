import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BookingSuccessModal } from '../booking/BookingSuccessModal'
import { useApp } from '../../context/AppContext'
import { formatPrice } from '../../data/catalog'
import {
  QUOTE_STATUS_LABELS,
  getQuoteJobTypeLabel,
  type QuoteRequest,
  type QuoteStatus,
} from '../../data/flows'
import {
  formatDurationLabel,
  formatReceiptAmount,
  formatServiceDurationShort,
  getReceiptBreakdown,
} from '../../lib/activityFormat'
import { getSmartCalendarSlots } from '../../lib/smartCalendar'
import {
  CheckCircleIcon,
  ChevronRightIcon,
  MessageIcon,
  PlusIcon,
  StorefrontIcon,
} from '../icons'

type Props = {
  quote: QuoteRequest
}

function QuoteStatusBadge({ status }: { status: QuoteStatus }) {
  const meta = QUOTE_STATUS_LABELS[status]

  if (status === 'accepted') {
    return (
      <span className="activity-status-badge activity-status-badge--completed">
        <CheckCircleIcon className="activity-status-badge__check h-4 w-4 shrink-0" />
        {meta.label}
      </span>
    )
  }

  const classMap: Record<QuoteStatus, string> = {
    pending: 'activity-status-badge--quote-pending',
    bid_received: 'activity-status-badge--quote-bid',
    scheduling: 'activity-status-badge--progress',
    accepted: 'activity-status-badge--completed',
    declined: 'activity-status-badge--cancelled',
  }

  return (
    <span className={`activity-status-badge ${classMap[status]}`}>{meta.label}</span>
  )
}

function formatQuoteRequestedLine(createdAt: string): string {
  try {
    const d = new Date(createdAt)
    const day = d.toLocaleDateString('en-LK', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
    const t = d.toLocaleTimeString('en-LK', { hour: 'numeric', minute: '2-digit' })
    return `${day} at ${t}`
  } catch {
    return createdAt
  }
}

export function QuoteDetailPanel({ quote }: Props) {
  const navigate = useNavigate()
  const { acceptQuote, simulateQuoteBid, completeQuoteBooking, bookings, user } = useApp()
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [bookingId, setBookingId] = useState<string | null>(null)
  const [showSuccess, setShowSuccess] = useState(false)

  const smartSlots = useMemo(
    () => getSmartCalendarSlots(quote.businessId, bookings, 3),
    [quote.businessId, bookings],
  )
  const selectedDay = smartSlots.find((s) => s.date === date)
  const plate = quote.vehicleLabel.split('·').pop()?.trim() ?? quote.vehicleLabel
  const jobLabel = getQuoteJobTypeLabel(quote.jobType)
  const receipt =
    quote.bidAmount != null ? getReceiptBreakdown(quote.bidAmount, 0) : null
  const durationMin = quote.bidDurationMin ?? 60

  const handleAccept = () => {
    acceptQuote(quote.id)
  }

  const confirmSchedule = () => {
    if (!date || !time) return
    const bkId = completeQuoteBooking(quote.id, date, time)
    if (bkId) {
      setBookingId(bkId)
      setShowSuccess(true)
    }
  }

  return (
    <>
      {showSuccess && bookingId && (
        <BookingSuccessModal
          businessName={quote.businessName}
          date={date}
          time={time}
          bookingId={bookingId}
          plate={plate}
          email={user?.email}
          onClose={() => navigate(`/appointments/${bookingId}`)}
        />
      )}

      <article className="activity-preview-card">
        <div className="activity-preview-card__hero">
          <img
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
            src={quote.businessImageUrl}
          />
          <div className="activity-preview-card__hero-scrim" aria-hidden />
          <h2 className="activity-preview-card__hero-title">{quote.businessName}</h2>
        </div>

        <div className="activity-preview-card__body">
          <div className="activity-preview-card__intro">
            <QuoteStatusBadge status={quote.status} />
            <p className="activity-preview-card__datetime">{jobLabel}</p>
            <p className="activity-preview-card__duration">{quote.vehicleLabel}</p>
            <p className="activity-preview-card__duration mt-0">
              Requested {formatQuoteRequestedLine(quote.createdAt)}
            </p>
          </div>

          {quote.status === 'pending' && (
            <div className="activity-review-box">
              <p className="activity-review-box__title">
                Waiting for a quote from {quote.businessName}
              </p>
              <span className="activity-review-box__subtitle">
                The garage will review your request and send a formal bid
              </span>
              <button
                type="button"
                className="btn-secondary activity-preview-card__demo-btn"
                onClick={() => simulateQuoteBid(quote.id)}
              >
                Simulate garage bid (demo)
              </button>
            </div>
          )}

          {quote.status === 'bid_received' && quote.bidAmount != null && (
            <div className="activity-review-box">
              <p className="activity-review-box__title">Review your quote</p>
              <span className="activity-review-box__subtitle">
                Accept to schedule your appointment
              </span>
              <p className="activity-quote-bid__amount">{formatPrice(quote.bidAmount)}</p>
              {quote.bidNote && (
                <p className="activity-quote-bid__note">{quote.bidNote}</p>
              )}
              {quote.bidDurationMin != null && (
                <p className="activity-quote-bid__meta">
                  Est. {formatDurationLabel(quote.bidDurationMin)}
                </p>
              )}
              <div className="activity-quote-bid__actions">
                <button type="button" className="btn-primary flex-1 py-2.5 text-sm" onClick={handleAccept}>
                  Accept quote
                </button>
                <button type="button" className="btn-secondary flex-1 py-2.5 text-sm">
                  Decline
                </button>
              </div>
            </div>
          )}

          {quote.status === 'scheduling' && (
            <div className="activity-review-box activity-review-box--scheduling">
              <p className="activity-review-box__title">Pick appointment time</p>
              <span className="activity-review-box__subtitle">
                Choose a slot — bay capacity is applied automatically
              </span>
              <div className="activity-quote-schedule">
                <p className="activity-quote-schedule__label">Date</p>
                <div className="activity-quote-schedule__pills">
                  {smartSlots.map((s) => (
                    <button
                      key={s.date}
                      type="button"
                      className={`activity-quote-schedule__pill ${
                        date === s.date ? 'activity-quote-schedule__pill--active' : ''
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
                {date && selectedDay && (
                  <>
                    <p className="activity-quote-schedule__label">Time</p>
                    <div className="activity-quote-schedule__pills">
                      {selectedDay.times.map((slot) => (
                        <button
                          key={slot.time}
                          type="button"
                          disabled={!slot.available}
                          className={`activity-quote-schedule__pill ${
                            time === slot.time ? 'activity-quote-schedule__pill--active' : ''
                          } ${!slot.available ? 'activity-quote-schedule__pill--disabled' : ''}`}
                          onClick={() => slot.available && setTime(slot.time)}
                        >
                          {slot.time}
                        </button>
                      ))}
                    </div>
                  </>
                )}
                <button
                  type="button"
                  className="btn-primary activity-quote-schedule__confirm"
                  disabled={!date || !time}
                  onClick={confirmSchedule}
                >
                  Confirm appointment
                </button>
              </div>
            </div>
          )}

          {quote.status === 'accepted' && (
            <div className="activity-review-box activity-review-box--accepted">
              <p className="activity-review-box__title">Quote accepted</p>
              <span className="activity-review-box__subtitle">
                View your booking under Appointments
              </span>
            </div>
          )}

          <nav className="activity-preview-actions" aria-label="Quotation actions">
            <Link
              to={`/quote/new?businessId=${quote.businessId}`}
              className="activity-preview-action"
            >
              <span className="activity-preview-action__label">
                <span className="activity-preview-action__icon" aria-hidden>
                  <PlusIcon className="h-[18px] w-[18px]" />
                </span>
                New request
              </span>
              <ChevronRightIcon className="activity-preview-action__chevron" />
            </Link>
            <Link to="/messages" className="activity-preview-action">
              <span className="activity-preview-action__label">
                <span className="activity-preview-action__icon" aria-hidden>
                  <MessageIcon className="h-[18px] w-[18px]" />
                </span>
                Send message
              </span>
              <ChevronRightIcon className="activity-preview-action__chevron" />
            </Link>
            <Link to={`/business/${quote.businessId}`} className="activity-preview-action">
              <span className="activity-preview-action__label">
                <span className="activity-preview-action__icon" aria-hidden>
                  <StorefrontIcon />
                </span>
                View garage
              </span>
              <ChevronRightIcon className="activity-preview-action__chevron" />
            </Link>
          </nav>

          <section className="activity-preview-overview">
            <h3 className="activity-preview-overview__heading">Overview</h3>

            <div className="activity-preview-overview__service">
              <div>
                <p className="activity-preview-overview__service-name">{jobLabel}</p>
                <p className="activity-preview-overview__service-duration">{quote.vehicleLabel}</p>
              </div>
              {quote.bidAmount != null && (
                <p className="activity-preview-overview__service-price">
                  {formatPrice(quote.bidAmount)}
                </p>
              )}
            </div>

            {receipt && (
              <>
                <div className="activity-preview-overview__divider" aria-hidden />
                <div className="activity-preview-overview__receipt">
                  <div className="activity-preview-overview__receipt-row">
                    <span>Cart discount</span>
                    <span>
                      {formatReceiptAmount(receipt.cartDiscount, { signedDiscount: true })}
                    </span>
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
                {quote.bidDurationMin != null && (
                  <p className="activity-preview-overview__meta">
                    Estimated {formatServiceDurationShort(durationMin)}
                  </p>
                )}
              </>
            )}

            <p className="activity-preview-overview__description">{quote.description}</p>

            {quote.photoUrls.length > 0 && (
              <div className="activity-preview-overview__photos">
                {quote.photoUrls.map((url, i) => (
                  <img
                    key={`${url}-${i}`}
                    alt=""
                    className="activity-preview-overview__photo"
                    src={url}
                  />
                ))}
              </div>
            )}
          </section>

          <section className="activity-preview-more">
            <h3 className="activity-preview-more__heading">More details</h3>
            <h4 className="activity-preview-more__subheading">About your request</h4>
            <p className="activity-preview-more__text">
              Custom quotes are non-binding until you accept a formal bid from the garage.
              You can message the venue anytime for updates.
            </p>
          </section>
        </div>
      </article>
    </>
  )
}

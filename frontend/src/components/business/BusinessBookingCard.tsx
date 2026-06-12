import { useState } from 'react'
import type { BusinessDetail } from '../../data/catalog'
import { BookButton } from '../booking/BookButton'
import { RequestQuoteButton } from '../quote/RequestQuoteButton'
import { ChevronDownIcon, ClockIcon, LocationIcon } from '../icons'
import { BusinessStarRating } from './BusinessStarRating'

type Props = {
  business: BusinessDetail
  /** @deprecated kept for call-site compat; unused in Fresha-style card */
  serviceCount?: number
  className?: string
}

function StatusLineText({ line }: { line: string }) {
  const match = line.match(/^(Open now|Closed)(.*)$/i)
  if (!match) {
    return <span>{line}</span>
  }
  const [, status, rest] = match
  const isOpen = /^open/i.test(status)
  return (
    <>
      <span
        className={
          isOpen ? 'business-booking-card__status-open' : 'business-booking-card__status-closed'
        }
      >
        {status}
      </span>
      {rest}
    </>
  )
}

export function BusinessBookingCard({ business, className = '' }: Props) {
  const [hoursOpen, setHoursOpen] = useState(false)
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(business.address)}`
  const showFeatured = business.rating >= 4.7

  return (
    <div className={`business-booking-card ${className}`}>
      <div className="business-booking-card__top">
        <h2 className="business-booking-card__title">{business.name}</h2>

        <BusinessStarRating rating={business.rating} reviewCount={business.reviewCount} />

        {showFeatured && <span className="business-booking-card__badge">Featured</span>}

        <BookButton businessId={business.id} className="business-booking-card__cta">
          Book now
        </BookButton>

        <RequestQuoteButton businessId={business.id} className="business-booking-card__cta-secondary">
          Request a quotation
        </RequestQuoteButton>
      </div>

      <div className="business-booking-card__divider" />

      <div className="business-booking-card__bottom">
        <button
          type="button"
          className="business-booking-card__row business-booking-card__hours-btn"
          onClick={() => setHoursOpen((v) => !v)}
          aria-expanded={hoursOpen}
        >
          <ClockIcon className="business-booking-card__row-icon" aria-hidden />
          <span className="business-booking-card__row-text">
            <StatusLineText line={business.statusLine} />
          </span>
          <ChevronDownIcon
            className={`business-booking-card__chevron ${hoursOpen ? 'business-booking-card__chevron--open' : ''}`}
            aria-hidden
          />
        </button>

        {hoursOpen && (
          <ul className="business-booking-card__hours-list">
            {business.openingHours.map(({ day, range }) => (
              <li key={day} className="business-booking-card__hours-item">
                <span>{day}</span>
                <span>{range}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="business-booking-card__row business-booking-card__location">
          <LocationIcon className="business-booking-card__row-icon" aria-hidden />
          <p className="business-booking-card__address">
            {business.address}{' '}
            <a
              href={mapsUrl}
              target="_blank"
              rel="noreferrer"
              className="business-booking-card__directions"
            >
              Get directions
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}

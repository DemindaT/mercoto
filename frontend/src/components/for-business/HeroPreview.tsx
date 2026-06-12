import { useEffect, useState } from 'react'
import { CalendarIcon, StorefrontIcon } from '../icons'
import { HERO_BOOKING_SLOTS } from '../../data/forBusinessContent'

export function HeroPreview() {
  const [slotIndex, setSlotIndex] = useState(0)

  useEffect(() => {
    const id = window.setInterval(
      () => setSlotIndex((i) => (i + 1) % HERO_BOOKING_SLOTS.length),
      2800,
    )
    return () => window.clearInterval(id)
  }, [])

  return (
    <div className="fb-hero-preview" aria-hidden>
      <div className="fb-hero-preview__card fb-hero-preview__card--back">
        <span className="fb-hero-preview__dot fb-hero-preview__dot--live" />
        <span className="fb-hero-preview__label">Today&apos;s bookings</span>
        <span className="fb-hero-preview__metric">24</span>
      </div>
      <div className="fb-hero-preview__card fb-hero-preview__card--main">
        <div className="fb-hero-preview__row">
          <StorefrontIcon className="h-5 w-5 text-brand-primary" />
          <span className="fb-hero-preview__venue">Colombo Auto Care</span>
        </div>
        <div className="fb-hero-preview__slots">
          {HERO_BOOKING_SLOTS.map((slot, i) => (
            <div
              key={slot}
              className={`fb-hero-preview__slot ${i === slotIndex ? 'fb-hero-preview__slot--active' : ''}`}
            >
              <CalendarIcon className="h-3.5 w-3.5 shrink-0 opacity-70" />
              {slot}
            </div>
          ))}
        </div>
        <span className="fb-hero-preview__cta-mock">+ New booking</span>
      </div>
      <div className="fb-hero-preview__pill">Live on Mercoto</div>
    </div>
  )
}

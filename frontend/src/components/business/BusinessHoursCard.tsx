import { useState } from 'react'
import type { BusinessDetail } from '../../data/catalog'
import { ChevronDownIcon, ClockIcon, LocationIcon } from '../icons'

type Props = {
  business: BusinessDetail
  sticky?: boolean
}

/** Opening times + location — stays pinned while scrolling on desktop */
export function BusinessHoursCard({ business, sticky }: Props) {
  const [hoursOpen, setHoursOpen] = useState(true)
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(business.address)}`

  return (
    <div
      className={`rounded-xl border border-brand-gray-200 bg-white p-5 shadow-card ${
        sticky ? 'sticky top-20 z-20 lg:top-[4.5rem]' : ''
      }`}
    >
      <button
        type="button"
        className="flex w-full items-start gap-3 text-left"
        onClick={() => setHoursOpen((v) => !v)}
      >
        <ClockIcon className="mt-0.5 text-brand-gray-500" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-brand-black">{business.statusLine}</p>
        </div>
        <ChevronDownIcon
          className={`mt-1 shrink-0 text-brand-gray-400 transition-transform ${hoursOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {hoursOpen && (
        <div className="mt-4 border-t border-brand-gray-100 pt-4">
          <h3 className="text-sm font-bold text-brand-black">Opening times</h3>
          <ul className="mt-3 space-y-2">
            {business.openingHours.map(({ day, range }) => (
              <li key={day} className="flex justify-between gap-4 text-sm">
                <span className="font-medium text-brand-black">{day}</span>
                <span className="text-brand-gray-600">{range}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-4 border-t border-brand-gray-100 pt-4">
        <h3 className="text-sm font-bold text-brand-black">Additional information</h3>
        <ul className="mt-2 space-y-1">
          {business.amenities.map((a) => (
            <li key={a} className="text-sm text-brand-gray-700">
              {a}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-4 border-t border-brand-gray-100 pt-4">
        <div className="flex gap-3">
          <LocationIcon className="mt-0.5 shrink-0 text-brand-gray-500" />
          <div className="min-w-0">
            <p className="text-sm font-medium text-brand-black">{business.address}</p>
            <a
              href={mapsUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-1 inline-block text-sm font-semibold text-brand-black underline hover:text-brand-primary"
            >
              Get directions
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}

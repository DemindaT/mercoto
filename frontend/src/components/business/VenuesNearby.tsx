import { Link } from 'react-router-dom'
import type { BusinessDetail } from '../../data/catalog'
import { StarIcon } from '../icons'
import { getCardImages } from '../../lib/cardImages'
import { CardImageCarousel } from '../ui/CardImageCarousel'

const VENUE_CATEGORY: Record<string, string> = {
  '1': 'General Service',
  '2': 'Detailing & Wash',
  '3': 'Engine Tuning',
  '4': 'Tyres & Wheels',
  '5': 'Detailing & Wash',
}

type Props = {
  businesses: BusinessDetail[]
}

export function VenuesNearby({ businesses }: Props) {
  if (businesses.length === 0) return null

  return (
    <section className="mt-16 border-t border-brand-gray-100 pt-14">
      <h2 className="text-2xl font-bold text-brand-black">Venues nearby</h2>
      <div className="hide-scrollbar -mx-4 mt-6 flex gap-5 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6 lg:-mx-0 lg:px-0">
        {businesses.map((b) => (
          <Link
            key={b.id}
            to={`/business/${b.id}`}
            className="group w-[220px] shrink-0 sm:w-[260px]"
          >
            <CardImageCarousel
              images={getCardImages(b.id, b.imageUrl)}
              alt={b.name}
              aspectClassName="aspect-[2/1] sm:aspect-[4/3]"
            />
            <p className="mt-2 line-clamp-2 text-sm font-bold text-brand-black">{b.name}</p>
            <p className="mt-0.5 flex items-center gap-1 text-sm">
              <StarIcon className="h-3.5 w-3.5 text-amber-400" />
              <span className="font-bold">{b.rating}</span>
            </p>
            <p className="text-sm text-brand-gray-500">{b.location}</p>
            <p className="text-sm text-brand-gray-500">
              {VENUE_CATEGORY[b.id] ?? 'Garage'} · {b.reviewCount} reviews
            </p>
          </Link>
        ))}
      </div>
    </section>
  )
}

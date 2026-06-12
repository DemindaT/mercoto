import { Link } from 'react-router-dom'
import type { BusinessSummary } from '../../api/client'
import { FavoriteButton } from '../business/FavoriteButton'
import { StarIcon } from '../icons'
import { getCardImages } from '../../lib/cardImages'
import { CardImageCarousel } from '../ui/CardImageCarousel'

const CATEGORY_MAP: Record<string, string> = {
  '1': 'General Service',
  '2': 'Detailing & Wash',
  '3': 'Engine Tuning',
  '4': 'Tyres & Wheels',
  '5': 'Detailing & Wash',
}

function distanceKm(id: string): string {
  const n = (parseInt(id, 10) * 2.3 + 1.5) % 14
  return `${n.toFixed(1)} km`
}

type Props = {
  business: BusinessSummary
}

export function SearchVenueCard({ business }: Props) {
  const category = CATEGORY_MAP[business.id] ?? 'Garage'
  const images = getCardImages(business.id, business.imageUrl)

  return (
    <Link to={`/business/${business.id}`} className="search-venue-card group block min-w-0">
      <CardImageCarousel
        images={images}
        alt={business.name}
        aspectClassName="card-media--search aspect-[4/3] sm:aspect-[5/4]"
        className="card-media mb-1.5 sm:mb-3"
      >
        <FavoriteButton
          businessId={business.id}
          onImage
          className="card-fav-btn absolute right-2 top-2 z-[2]"
        />
      </CardImageCarousel>

      <div className="card-body">
        <div className="card-rating-row">
          <h3 className="card-title text-brand-black group-hover:text-brand-primary sm:text-[15px]">
            {business.name}
          </h3>
          <span className="card-rating-badge">
            <StarIcon className="h-3 w-3 text-amber-400 sm:h-3.5 sm:w-3.5" />
            {business.rating}
          </span>
        </div>
        <p className="card-meta">
          {distanceKm(business.id)} · {business.location}
        </p>
        <p className="card-meta">
          {category} · {business.reviewCount} reviews
        </p>
      </div>
    </Link>
  )
}

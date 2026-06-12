import { Link } from 'react-router-dom'
import type { BusinessSummary } from '../../api/client'
import { BookButton } from '../booking/BookButton'
import { RedoIcon, StarIcon } from '../icons'
import { getCardImages } from '../../lib/cardImages'
import { CardGlassTag } from '../ui/CardGlassTag'
import { CardImageCarousel } from '../ui/CardImageCarousel'
import { FavoriteButton } from '../business/FavoriteButton'

type Props = {
  business: BusinessSummary
  category?: string
  featured?: boolean
  showRebook?: boolean
}

export function VenueCard({ business, category = 'Garage', featured, showRebook }: Props) {
  const isFeatured = featured ?? business.rating >= 4.9
  const images = getCardImages(business.id, business.imageUrl)

  return (
    <article className="home-card flex min-w-0 flex-col">
      <Link to={`/business/${business.id}`} className="group block min-w-0">
        <CardImageCarousel
          images={images}
          alt={business.name}
          aspectClassName="aspect-[4/3]"
          className="card-media mb-1.5 sm:mb-3"
        >
          {isFeatured && <CardGlassTag>Featured</CardGlassTag>}
          <FavoriteButton
            businessId={business.id}
            onImage
            className="card-fav-btn absolute right-2 top-2 z-[2] sm:right-3 sm:top-3"
          />
        </CardImageCarousel>

        <div className="card-body">
          <div className="card-rating-row">
            <h3 className="card-title font-bold text-brand-black group-hover:text-brand-primary sm:text-[15px]">
              {business.name}
            </h3>
            <span className="card-rating-badge">
              <StarIcon className="h-3 w-3 text-amber-400 sm:h-3.5 sm:w-3.5" />
              {business.rating}
            </span>
          </div>
          <p className="card-meta">{business.location}</p>
          <p className="card-meta">
            {category} · {business.reviewCount} reviews
          </p>
        </div>
      </Link>

      {showRebook && (
        <BookButton
          businessId={business.id}
          className="card-btn-compact mt-1.5 inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-brand-gray-200 bg-white py-1.5 text-xs font-semibold text-brand-black transition-colors hover:border-brand-primary hover:text-brand-primary sm:mt-3 sm:py-2 sm:text-sm"
        >
          <RedoIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          Rebook
        </BookButton>
      )}
    </article>
  )
}

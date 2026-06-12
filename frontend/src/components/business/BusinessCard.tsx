import { Link } from 'react-router-dom'
import type { BusinessSummary } from '../../api/client'
import { BookButton } from '../booking/BookButton'
import { RedoIcon, StarIcon } from '../icons'
import { getCardImages } from '../../lib/cardImages'
import { CardImageCarousel } from '../ui/CardImageCarousel'
import { FavoriteButton } from './FavoriteButton'

type Props = {
  business: BusinessSummary
  layout?: 'grid' | 'carousel'
  showRebook?: boolean
}

export function BusinessCard({ business, layout = 'grid', showRebook = false }: Props) {
  const widthClass = layout === 'carousel' ? 'carousel-card' : 'w-full'
  const images = getCardImages(business.id, business.imageUrl)

  return (
    <div className={`flex min-w-0 flex-col ${widthClass}`}>
      <Link to={`/business/${business.id}`} className="group block min-w-0">
        <CardImageCarousel
          images={images}
          alt={business.name}
          aspectClassName="aspect-[4/3] sm:aspect-[4/3]"
          className="card-media mb-1.5 rounded-xl border border-brand-gray-200 shadow-sm sm:mb-3 sm:rounded-2xl"
        >
          <FavoriteButton
            businessId={business.id}
            className="card-fav-btn absolute right-2 top-2 z-[2] sm:right-3 sm:top-3"
          />
        </CardImageCarousel>

        <div className="card-body sm:gap-0.5">
          <div className="card-rating-row">
            <h3 className="card-title font-bold text-brand-black group-hover:text-brand-primary sm:text-[15px] lg:text-base">
              {business.name}
            </h3>
            <span className="card-rating-badge">
              <StarIcon className="h-3 w-3 text-amber-400 sm:h-3.5 sm:w-3.5" />
              {business.rating}
            </span>
          </div>
          <p className="card-meta">{business.location}</p>
        </div>
      </Link>
      {showRebook && (
        <BookButton
          businessId={business.id}
          className="card-btn-compact mt-1.5 inline-flex w-full items-center justify-center gap-1.5 rounded-full border-2 border-brand-primary py-1.5 text-xs font-semibold text-brand-primary transition-colors hover:bg-brand-primary hover:text-white sm:mt-3 sm:py-2.5 sm:text-sm"
        >
          <RedoIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          Rebook
        </BookButton>
      )}
    </div>
  )
}

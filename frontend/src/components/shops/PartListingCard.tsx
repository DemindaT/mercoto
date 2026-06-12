import { Link } from 'react-router-dom'
import type { SparePartListing } from '../../data/spareparts'
import { formatPartPrice, getShopById } from '../../data/spareparts'
import { LocationIcon } from '../icons'
import { getPartCardImages } from '../../lib/cardImages'
import { CardImageCarousel } from '../ui/CardImageCarousel'

type Props = {
  part: SparePartListing
}

export function PartListingCard({ part }: Props) {
  const shop = getShopById(part.shopId)
  const location = shop?.location ?? ''

  return (
    <article className="parts-card group min-w-0 overflow-hidden rounded-xl border border-brand-gray-200 bg-white transition-shadow hover:shadow-card lg:rounded-2xl">
      <Link to={`/shops/part/${part.id}`} className="block min-w-0">
        <CardImageCarousel
          images={getPartCardImages(part)}
          alt={part.name}
          aspectClassName="parts-card__media aspect-[4/3] lg:aspect-square"
          className="parts-card__carousel"
        >
          <span className="parts-card__badge absolute left-1.5 top-1.5 z-[2] rounded bg-white/95 px-1.5 py-0.5 text-[9px] font-semibold text-brand-black shadow-sm lg:left-2 lg:top-2 lg:px-2 lg:text-[10px]">
            {part.category}
          </span>
          {!part.inStock && (
            <span className="absolute inset-0 z-[2] flex items-center justify-center bg-black/40 text-[10px] font-semibold text-white lg:text-sm">
              Out of stock
            </span>
          )}
        </CardImageCarousel>
        <div className="parts-card__body p-2 lg:p-4">
          <h3 className="parts-card__title font-semibold leading-tight text-brand-black line-clamp-2 group-hover:text-brand-primary">
            {part.name}
          </h3>
          <p className="parts-card__price mt-0.5 font-bold text-brand-primary lg:mt-1">
            {formatPartPrice(part.price)}
          </p>
          <p className="parts-card__meta mt-0.5 truncate text-brand-gray-500 lg:mt-1">
            {part.condition}
            {part.fits ? ` · ${part.fits}` : ''}
          </p>
          {location && (
            <p className="parts-card__location mt-1 flex items-center gap-0.5 font-medium text-brand-gray-600 lg:mt-2 lg:gap-1">
              <LocationIcon className="h-3 w-3 shrink-0 text-brand-primary lg:h-3.5 lg:w-3.5" />
              <span className="truncate">
                {part.shopName} · {location}
              </span>
            </p>
          )}
        </div>
      </Link>
    </article>
  )
}

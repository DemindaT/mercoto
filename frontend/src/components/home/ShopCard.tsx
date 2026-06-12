import { Link } from 'react-router-dom'
import type { SparePartListing } from '../../data/spareparts'
import { formatPartPrice } from '../../data/spareparts'
import { getPartCardImages } from '../../lib/cardImages'
import { CardGlassTag } from '../ui/CardGlassTag'
import { CardImageCarousel } from '../ui/CardImageCarousel'

type Props = {
  part: SparePartListing
}

export function ShopCard({ part }: Props) {
  const images = getPartCardImages(part)

  return (
    <article className="home-card min-w-0">
      <Link to={`/shops/part/${part.id}`} className="group block min-w-0">
        <CardImageCarousel
          images={images}
          alt={part.name}
          aspectClassName="aspect-[4/3]"
          className="card-media mb-1.5 sm:mb-3"
        >
          <CardGlassTag>{part.category}</CardGlassTag>
        </CardImageCarousel>

        <div className="card-body">
          <div className="card-rating-row">
            <h3 className="card-title font-bold text-brand-black group-hover:text-brand-primary sm:text-[15px]">
              {part.name}
            </h3>
            <span className="card-rating-badge">{formatPartPrice(part.price)}</span>
          </div>
          <p className="card-meta">
            {part.category} · {part.condition}
          </p>
          {part.fits && <p className="card-meta">{part.fits}</p>}
        </div>
      </Link>
    </article>
  )
}

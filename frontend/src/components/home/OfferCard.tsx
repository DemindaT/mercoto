import { Link } from 'react-router-dom'
import type { HomeOffer } from '../../data/homeContent'
import { getCardImages } from '../../lib/cardImages'
import { CardGlassTag } from '../ui/CardGlassTag'
import { CardImageCarousel } from '../ui/CardImageCarousel'

type Props = {
  offer: HomeOffer
}

export function OfferCard({ offer }: Props) {
  const images = getCardImages(offer.businessId, offer.imageUrl)

  return (
    <article className="home-card min-w-0">
      <Link to={`/business/${offer.businessId}`} className="group block min-w-0">
        <CardImageCarousel
          images={images}
          alt={offer.businessName}
          aspectClassName="aspect-[4/3]"
          className="card-media mb-1.5 sm:mb-3"
        >
          <CardGlassTag>{offer.discount}</CardGlassTag>
        </CardImageCarousel>

        <div className="card-body">
          <div className="card-rating-row">
            <h3 className="card-title font-bold text-brand-black group-hover:text-brand-primary sm:text-[15px]">
              {offer.businessName}
            </h3>
            <span className="card-rating-badge">{offer.discount}</span>
          </div>
          <p className="card-meta">{offer.location}</p>
          <p className="card-meta">
            {offer.title} · Offer
          </p>
        </div>
      </Link>
    </article>
  )
}

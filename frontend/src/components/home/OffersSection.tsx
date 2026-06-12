import { HOME_OFFERS } from '../../data/homeContent'
import { HomeCarousel } from './HomeCarousel'
import { OfferCard } from './OfferCard'

export function OffersSection() {
  return (
    <HomeCarousel title="Offers" href="/search?category=offers">
      {HOME_OFFERS.map((offer) => (
        <OfferCard key={offer.id} offer={offer} />
      ))}
    </HomeCarousel>
  )
}

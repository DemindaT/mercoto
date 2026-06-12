import { SPARE_PART_LISTINGS } from '../../data/spareparts'
import { HomeCarousel } from './HomeCarousel'
import { ShopCard } from './ShopCard'

export function SparePartsSection() {
  const featured = SPARE_PART_LISTINGS.filter((p) => p.inStock).slice(0, 8)

  return (
    <HomeCarousel title="Shop items" href="/shops" linkLabel="View all items">
      {featured.map((part) => (
        <ShopCard key={part.id} part={part} />
      ))}
    </HomeCarousel>
  )
}

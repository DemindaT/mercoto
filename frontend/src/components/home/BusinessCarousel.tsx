import type { BusinessSummary } from '../../api/client'
import { HomeCarousel } from './HomeCarousel'
import { VenueCard } from './VenueCard'

const CATEGORY_MAP: Record<string, string> = {
  '1': 'General Service',
  '2': 'Detailing & Wash',
  '3': 'Engine Tuning',
  '4': 'Tyres & Wheels',
  '5': 'Detailing & Wash',
}

type Props = {
  businesses: BusinessSummary[]
  title?: string
  subtitle?: string
  href?: string
  showRebook?: boolean
}

export function BusinessCarousel({
  businesses,
  title = 'Book again',
  subtitle,
  href,
  showRebook,
}: Props) {
  if (!title) {
    return (
      <HomeCarousel title="Recommended" subtitle={subtitle} href={href}>
        {businesses.map((b) => (
          <VenueCard
            key={b.id}
            business={b}
            category={CATEGORY_MAP[b.id] ?? 'Garage'}
            showRebook={showRebook}
          />
        ))}
      </HomeCarousel>
    )
  }

  return (
    <HomeCarousel title={title} subtitle={subtitle} href={href}>
      {businesses.map((b) => (
        <VenueCard
          key={b.id}
          business={b}
          category={CATEGORY_MAP[b.id] ?? 'Garage'}
          showRebook={showRebook}
        />
      ))}
    </HomeCarousel>
  )
}

import type { ReactElement } from 'react'
import { Link } from 'react-router-dom'
import {
  ActivityIcon,
  CalendarIcon,
  CarIcon,
  MessageIcon,
  ShopIcon,
  StarIcon,
} from '../icons'
import { Reveal } from '../../for-business/Reveal'
import type { PlatformFeature } from '../../data/forBusinessContent'

type IconComponent = (p: { className?: string }) => ReactElement

const ICONS: Record<string, IconComponent> = {
  bookings: CalendarIcon,
  customers: StarIcon,
  team: ActivityIcon,
  parts: ShopIcon,
  payments: CarIcon,
  growth: MessageIcon,
}

type Props = {
  feature: PlatformFeature
  delay?: number
}

export function FeatureCard({ feature, delay = 0 }: Props) {
  const Icon = ICONS[feature.id] ?? CalendarIcon

  return (
    <Reveal as="article" className="fb-feature-card" id={feature.id} delay={delay}>
      <div className="fb-feature-card__media">
        <img
          alt={feature.imageAlt}
          className="fb-feature-card__img"
          src={feature.image}
          loading="lazy"
        />
      </div>
      <div className="fb-feature-card__body">
        <span className="fb-feature-card__icon" aria-hidden>
          <Icon className="h-5 w-5" />
        </span>
        <h3 className="fb-feature-card__title">{feature.title}</h3>
        <p className="fb-feature-card__summary">{feature.summary}</p>
        <ul className="fb-feature-card__list">
          {feature.highlights.map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ul>
        <Link to="/for-business/signup" className="fb-feature-card__link">
          Learn more
        </Link>
      </div>
    </Reveal>
  )
}

import { Link } from 'react-router-dom'
import { Reveal } from '../../for-business/Reveal'
import type { SuitedForBusiness } from '../../data/forBusinessContent'

type Props = {
  items: readonly SuitedForBusiness[]
}

export function SuitedForGrid({ items }: Props) {
  return (
    <div className="fb-suited-grid">
      {items.map((item, i) => (
        <Reveal key={item.id} delay={i * 40}>
          <Link to={item.to} className="fb-suited-card">
            <img alt="" className="fb-suited-card__img" src={item.image} loading="lazy" />
            <div className="fb-suited-card__overlay" />
            <div className="fb-suited-card__content">
              <h3 className="fb-suited-card__title">{item.title}</h3>
              <p className="fb-suited-card__desc">{item.description}</p>
            </div>
          </Link>
        </Reveal>
      ))}
    </div>
  )
}

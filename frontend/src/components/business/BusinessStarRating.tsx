import { StarIcon } from '../icons'

type Props = {
  rating: number
  reviewCount: number
  className?: string
}

function starState(index: number, rating: number): 'full' | 'half' | 'empty' {
  const value = index + 1
  if (rating >= value) return 'full'
  if (rating >= value - 0.5) return 'half'
  return 'empty'
}

export function BusinessStarRating({ rating, reviewCount, className = '' }: Props) {
  return (
    <div className={`business-star-rating flex flex-wrap items-center gap-1 ${className}`}>
      <span className="business-star-rating__value">{rating.toFixed(1)}</span>
      <span className="business-star-rating__stars" aria-hidden>
        {Array.from({ length: 5 }, (_, i) => {
          const state = starState(i, rating)
          return (
            <span key={i} className="business-star-rating__star">
              {state === 'half' ? (
                <span className="business-star-rating__star-half-wrap">
                  <StarIcon className="business-star-rating__star-icon business-star-rating__star-icon--empty" />
                  <span className="business-star-rating__star-half-fill">
                    <StarIcon className="business-star-rating__star-icon business-star-rating__star-icon--full" />
                  </span>
                </span>
              ) : (
                <StarIcon
                  className={`business-star-rating__star-icon ${
                    state === 'full'
                      ? 'business-star-rating__star-icon--full'
                      : 'business-star-rating__star-icon--empty'
                  }`}
                />
              )}
            </span>
          )
        })}
      </span>
      <span className="business-star-rating__count">({reviewCount})</span>
    </div>
  )
}

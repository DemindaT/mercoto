import { HeartIcon } from '../icons'
import { useApp } from '../../context/AppContext'

type Props = {
  businessId: string
  className?: string
  /** Dark frosted circle on photos (white heart) */
  onImage?: boolean
  /** White circle on hero — black / filled primary heart */
  lightCircle?: boolean
}

export function FavoriteButton({
  businessId,
  className = '',
  onImage = false,
  lightCircle = false,
}: Props) {
  const { isFavorite, toggleFavorite } = useApp()
  const active = isFavorite(businessId)

  const surfaceClass = lightCircle
    ? ''
    : onImage
      ? 'glass-heart'
      : 'bg-white/70 backdrop-blur-md hover:bg-white'

  const heartClass = lightCircle
    ? active
      ? 'fill-brand-primary text-brand-primary'
      : 'text-brand-black'
    : onImage
      ? active
        ? 'fill-white text-white'
        : 'text-white'
      : active
        ? 'fill-brand-primary text-brand-primary'
        : 'text-brand-primary'

  return (
    <button
      type="button"
      aria-label={active ? 'Remove from favorites' : 'Add to favorites'}
      className={`flex h-11 w-11 min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full transition-colors ${surfaceClass} ${className}`}
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        toggleFavorite(businessId)
      }}
    >
      <HeartIcon className={`pointer-events-none h-5 w-5 ${heartClass}`} />
    </button>
  )
}

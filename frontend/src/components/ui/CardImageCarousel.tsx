import { useCallback, useState, type MouseEvent, type ReactNode } from 'react'
import { ChevronLeftIcon, ChevronRightIcon } from '../icons'

type Props = {
  images: string[]
  alt: string
  className?: string
  aspectClassName?: string
  children?: ReactNode
}

function stopNav(e: MouseEvent) {
  e.preventDefault()
  e.stopPropagation()
}

export function CardImageCarousel({
  images,
  alt,
  className = '',
  aspectClassName = 'aspect-[4/3]',
  children,
}: Props) {
  const list = images.length > 0 ? images : ['']
  const [index, setIndex] = useState(0)
  const hasMultiple = list.length > 1

  const prev = useCallback(
    (e: MouseEvent) => {
      stopNav(e)
      setIndex((i) => (i === 0 ? list.length - 1 : i - 1))
    },
    [list.length],
  )

  const next = useCallback(
    (e: MouseEvent) => {
      stopNav(e)
      setIndex((i) => (i === list.length - 1 ? 0 : i + 1))
    },
    [list.length],
  )

  const goTo = (e: MouseEvent, i: number) => {
    stopNav(e)
    setIndex(i)
  }

  return (
    <div
      className={`group/carousel relative overflow-hidden rounded-lg bg-brand-gray-100 sm:rounded-xl ${aspectClassName} ${className}`}
    >
      {list.map((src, i) => (
        <img
          key={`${src}-${i}`}
          alt={`${alt} — photo ${i + 1}`}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
            i === index ? 'opacity-100' : 'opacity-0'
          }`}
          src={src}
        />
      ))}

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/35 to-transparent" />

      {children}

      {hasMultiple && (
        <>
          <button
            type="button"
            aria-label="Previous photo"
            onClick={prev}
            className="pointer-events-none absolute left-1 top-1/2 z-10 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-brand-black opacity-0 shadow-sm transition-opacity duration-200 hover:bg-white group-hover:pointer-events-auto group-hover:opacity-100 group-hover/carousel:pointer-events-auto group-hover/carousel:opacity-100 sm:left-2 sm:h-9 sm:w-9"
          >
            <ChevronLeftIcon className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="Next photo"
            onClick={next}
            className="pointer-events-none absolute right-1 top-1/2 z-10 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-brand-black opacity-0 shadow-sm transition-opacity duration-200 hover:bg-white group-hover:pointer-events-auto group-hover:opacity-100 group-hover/carousel:pointer-events-auto group-hover/carousel:opacity-100 sm:right-2 sm:h-9 sm:w-9"
          >
            <ChevronRightIcon className="h-4 w-4" />
          </button>

          <div className="absolute bottom-2.5 left-1/2 z-10 flex -translate-x-1/2 gap-1.5">
            {list.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Photo ${i + 1}`}
                aria-current={i === index}
                onClick={(e) => goTo(e, i)}
                className={`h-1.5 rounded-full transition-all ${
                  i === index ? 'w-4 bg-white' : 'w-1.5 bg-white/50 hover:bg-white/70'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}

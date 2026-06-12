import { useEffect, useState } from 'react'
import { ChevronLeftIcon, ChevronRightIcon } from '../icons'

type Props = {
  images: string[]
  alt: string
  autoSlideMs?: number
}

export function ImageGallery({ images, alt, autoSlideMs = 4500 }: Props) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const list = images.length > 0 ? images : ['']

  const prev = () => setIndex((i) => (i === 0 ? list.length - 1 : i - 1))
  const next = () => setIndex((i) => (i === list.length - 1 ? 0 : i + 1))

  useEffect(() => {
    if (list.length <= 1 || paused) return
    const id = setInterval(() => {
      setIndex((i) => (i === list.length - 1 ? 0 : i + 1))
    }, autoSlideMs)
    return () => clearInterval(id)
  }, [list.length, paused, autoSlideMs])

  return (
    <div
      className="relative bg-brand-gray-100"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="relative aspect-[2/1] w-full overflow-hidden sm:aspect-[21/9] sm:max-h-[380px]">
        {list.map((src, i) => (
          <img
            key={src + i}
            alt={`${alt} — photo ${i + 1}`}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
              i === index ? 'opacity-100' : 'opacity-0'
            }`}
            src={src}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />

        {list.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous photo"
              onClick={prev}
              className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-brand-black shadow-sm hover:bg-white"
            >
              <ChevronLeftIcon className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next photo"
              onClick={next}
              className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-brand-black shadow-sm hover:bg-white"
            >
              <ChevronRightIcon className="h-4 w-4" />
            </button>
            <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1">
              {list.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Photo ${i + 1}`}
                  className={`h-1 rounded-full transition-all ${
                    i === index ? 'w-5 bg-white' : 'w-1 bg-white/50'
                  }`}
                  onClick={() => setIndex(i)}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {list.length > 1 && (
        <div className="hide-scrollbar flex gap-1.5 overflow-x-auto border-t border-brand-gray-200 bg-white px-3 py-2">
          {list.map((src, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setIndex(i)}
              className={`h-12 w-16 shrink-0 overflow-hidden rounded-full border-2 transition-all ${
                i === index ? 'border-brand-primary' : 'border-transparent opacity-60 hover:opacity-100'
              }`}
            >
              <img alt="" className="h-full w-full object-cover" src={src} />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

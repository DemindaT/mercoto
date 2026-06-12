import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'

type Props = {
  images: string[]
  alt: string
  businessName: string
  initialIndex?: number
  onClose: () => void
}

function CloseIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
      <path d="M6 18L18 6M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} />
    </svg>
  )
}

/** Fresha-style scrollable gallery: hero image, then pairs in a two-column grid */
function GalleryRows({ images, alt }: { images: string[]; alt: string }) {
  if (images.length === 0) return null

  const rows: { type: 'full' | 'pair'; indices: number[] }[] = []
  rows.push({ type: 'full', indices: [0] })

  let i = 1
  while (i < images.length) {
    if (i + 1 < images.length) {
      rows.push({ type: 'pair', indices: [i, i + 1] })
      i += 2
    } else {
      rows.push({ type: 'full', indices: [i] })
      i += 1
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-2 px-4 pb-8 pt-2 sm:gap-3 sm:px-6">
      {rows.map((row, rowIdx) =>
        row.type === 'full' ? (
          <div
            key={rowIdx}
            data-gallery-index={row.indices[0]}
            className="overflow-hidden rounded-2xl"
          >
            <img
              alt={`${alt} — photo ${row.indices[0]! + 1}`}
              className="aspect-[5/3] w-full object-cover sm:aspect-[16/10]"
              src={images[row.indices[0]!]}
            />
          </div>
        ) : (
          <div key={rowIdx} className="grid grid-cols-2 gap-2 sm:gap-3">
            {row.indices.map((idx) => (
              <div key={idx} data-gallery-index={idx} className="overflow-hidden rounded-2xl">
                <img
                  alt={`${alt} — photo ${idx + 1}`}
                  className="aspect-square w-full object-cover"
                  src={images[idx]}
                />
              </div>
            ))}
          </div>
        ),
      )}
    </div>
  )
}

export function BusinessGalleryModal({
  images,
  alt,
  businessName,
  initialIndex = 0,
  onClose,
}: Props) {
  const list = images.length > 0 ? images : ['']
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  useEffect(() => {
    if (initialIndex <= 0) return
    const el = scrollRef.current?.querySelector(`[data-gallery-index="${initialIndex}"]`)
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [initialIndex])

  return createPortal(
    <div className="fixed inset-0 z-[250] flex flex-col bg-white" role="dialog" aria-modal="true">
      <header className="relative shrink-0 border-b border-brand-gray-100 px-4 py-5 sm:px-6">
        <button
          type="button"
          aria-label="Close gallery"
          onClick={onClose}
          className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-brand-gray-200 bg-white text-brand-black shadow-sm hover:border-brand-gray-300 sm:right-6 sm:top-5"
        >
          <CloseIcon className="h-5 w-5" />
        </button>
        <h2 className="pr-14 text-2xl font-bold tracking-tight text-brand-black sm:text-[28px]">
          Image gallery
        </h2>
        <p className="mt-1 text-sm text-brand-gray-500">{businessName}</p>
      </header>

      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto">
        <GalleryRows images={list} alt={alt} />
      </div>
    </div>,
    document.body,
  )
}

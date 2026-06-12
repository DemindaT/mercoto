type Props = {
  images: string[]
  alt: string
  onOpenGallery: (index: number) => void
}

export function BusinessGalleryGrid({ images, alt, onOpenGallery }: Props) {
  const list = images.length > 0 ? images : ['']
  const main = list[0]
  const sideTop = list[1] ?? list[0]
  const sideBottom = list[2] ?? list[1] ?? list[0]

  const open = (index: number) => () => onOpenGallery(index)

  return (
    <div className="business-gallery">
      <div className="business-gallery__main">
        <button
          type="button"
          aria-label="View photos"
          onClick={open(0)}
          className="absolute inset-0 h-full w-full cursor-pointer"
        >
          <img alt={alt} className="h-full w-full object-cover transition-transform hover:scale-[1.01]" src={main} />
        </button>
        {list.length > 1 && (
          <button
            type="button"
            className="absolute bottom-3 right-3 z-10 rounded-full bg-white px-3 py-1.5 text-sm font-semibold text-brand-black shadow-md sm:hidden"
            onClick={() => onOpenGallery(0)}
          >
            See all images
          </button>
        )}
      </div>

      <div className="business-gallery__side">
        <div className="business-gallery__side-item">
          <button
            type="button"
            aria-label="View photo 2"
            onClick={open(1)}
            className="absolute inset-0 h-full w-full cursor-pointer"
          >
            <img alt="" className="h-full w-full object-cover transition-transform hover:scale-[1.01]" src={sideTop} />
          </button>
        </div>
        <div className="business-gallery__side-item">
          <button
            type="button"
            aria-label="View photo 3"
            onClick={open(Math.min(2, list.length - 1))}
            className="absolute inset-0 h-full w-full cursor-pointer"
          >
            <img alt="" className="h-full w-full object-cover transition-transform hover:scale-[1.01]" src={sideBottom} />
          </button>
          {list.length > 1 && (
            <button
              type="button"
              className="absolute bottom-3 right-3 z-10 rounded-full bg-white px-3 py-1.5 text-sm font-semibold text-brand-black shadow-md transition-colors hover:bg-brand-gray-50"
              onClick={() => onOpenGallery(0)}
            >
              See all images
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

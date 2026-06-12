import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import type { BusinessDetail, Review, ServiceItem } from '../../data/catalog'
import { formatPrice, formatReviewDate } from '../../data/catalog'
import { BookButton } from '../booking/BookButton'
import { RequestQuoteButton } from '../quote/RequestQuoteButton'
import { BusinessHoursCard } from './BusinessHoursCard'
import { FavoriteButton } from './FavoriteButton'
import { ChevronLeftIcon, ClockIcon, ListViewIcon, LocationIcon, ShareIcon, StarIcon } from '../icons'

const SERVICE_PREVIEW = 3

type Props = {
  business: BusinessDetail
  gallery: string[]
  services: ServiceItem[]
  reviews: Review[]
  onOpenGallery: (index: number) => void
  onShare: () => void
}

function authorInitial(name: string): string {
  const t = name.trim()
  return t ? t[0]!.toUpperCase() : '?'
}

function formatServiceDurationMobile(minutes: number): string {
  if (minutes < 60) return `${minutes} mins`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (m === 0) return `${h} hour${h !== 1 ? 's' : ''}`
  return `${h} hour${h !== 1 ? 's' : ''} ${m} mins`
}

function StatusLine({ line }: { line: string }) {
  const dash = line.indexOf(' - ')
  if (dash === -1) {
    return <span className="text-brand-gray-600">{line}</span>
  }
  const head = line.slice(0, dash)
  const tail = line.slice(dash + 3)
  const closed = /^closed/i.test(head.trim())
  return (
    <span className="inline-flex flex-wrap items-center gap-0.5 text-sm">
      <ClockIcon className={`h-4 w-4 shrink-0 ${closed ? 'text-[#e67e22]' : 'text-brand-gray-500'}`} />
      <span className={closed ? 'font-semibold text-[#e67e22]' : 'font-semibold text-brand-black'}>
        {head}
      </span>
      <span className="text-brand-gray-500">- {tail}</span>
    </span>
  )
}

const heroActionBtn =
  'bp-mobile-icon-btn shrink-0'
const heroFavBtn =
  '!flex !h-10 !w-10 !min-h-10 !min-w-10 items-center justify-center !rounded-full !border !border-brand-gray-200 !bg-white !p-0 shadow-sm'

export function BusinessProfileMobile({
  business,
  gallery,
  services,
  reviews,
  onOpenGallery,
  onShare,
}: Props) {
  const sentinelRef = useRef<HTMLDivElement>(null)
  const carouselRef = useRef<HTMLDivElement>(null)
  const [compactNav, setCompactNav] = useState(false)
  const [slideIndex, setSlideIndex] = useState(0)
  const [aboutExpanded, setAboutExpanded] = useState(false)
  const [expandedReviews, setExpandedReviews] = useState<Set<string>>(new Set())

  const images = gallery.length > 0 ? gallery : [business.imageUrl]

  const categories = useMemo(
    () => [...new Set(services.map((s) => s.category))],
    [services],
  )
  const [serviceFilter, setServiceFilter] = useState(categories[0] ?? '')

  useEffect(() => {
    if (categories[0] && !categories.includes(serviceFilter)) {
      setServiceFilter(categories[0])
    }
  }, [categories, serviceFilter])

  useEffect(() => {
    const el = sentinelRef.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => setCompactNav(!entry?.isIntersecting),
      { threshold: 0, rootMargin: '0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    const root = carouselRef.current
    if (!root) return
    const onScroll = () => {
      const w = root.clientWidth
      if (w <= 0) return
      const idx = Math.round(root.scrollLeft / w)
      setSlideIndex(Math.min(Math.max(0, idx), images.length - 1))
    }
    root.addEventListener('scroll', onScroll, { passive: true })
    return () => root.removeEventListener('scroll', onScroll)
  }, [images.length])

  const filteredServices = useMemo(() => {
    if (!serviceFilter) return services
    return services.filter((s) => s.category === serviceFilter)
  }, [services, serviceFilter])

  const visibleServices = filteredServices.slice(0, SERVICE_PREVIEW)

  const aboutText = business.aboutExtended || business.description
  const aboutLong = aboutText.length > 180
  const aboutDisplay =
    aboutExpanded || !aboutLong ? aboutText : `${aboutText.slice(0, 180).trim()}…`

  const locationShort = business.location.split(',')[0]?.trim() ?? business.location

  return (
    <div className={`bp-mobile ${compactNav ? 'bp-mobile--scrolled' : ''}`}>
      <header
        className={`bp-mobile-topbar ${compactNav ? 'bp-mobile-topbar--visible' : ''}`}
        aria-hidden={!compactNav}
      >
        <Link to="/search" className={heroActionBtn} aria-label="Back to search">
          <ChevronLeftIcon className="h-5 w-5" />
        </Link>
        <p className="bp-mobile-topbar__title truncate">{business.name}</p>
        <div className="flex shrink-0 items-center gap-2">
          <button type="button" className={heroActionBtn} aria-label="Share" onClick={onShare}>
            <ShareIcon className="h-5 w-5" />
          </button>
          <FavoriteButton businessId={business.id} lightCircle className={heroFavBtn} />
        </div>
      </header>

      <div className="bp-mobile-hero">
        <div
          ref={carouselRef}
          className="bp-mobile-hero__carousel hide-scrollbar"
          aria-label="Business photos"
        >
          {images.map((src, i) => (
            <button
              key={`${src}-${i}`}
              type="button"
              className="bp-mobile-hero__slide"
              aria-label={`View photo ${i + 1} of ${images.length}`}
              onClick={() => onOpenGallery(i)}
            >
              <img alt="" className="h-full w-full object-cover" src={src} draggable={false} />
            </button>
          ))}
        </div>

        <div className="bp-mobile-hero__actions">
          <Link to="/search" className={heroActionBtn} aria-label="Back to search">
            <ChevronLeftIcon className="h-5 w-5" />
          </Link>
          <div className="flex gap-2">
            <button type="button" className={heroActionBtn} aria-label="Share" onClick={onShare}>
              <ShareIcon className="h-5 w-5" />
            </button>
            <FavoriteButton businessId={business.id} lightCircle className={heroFavBtn} />
          </div>
        </div>

        {images.length > 1 && (
          <button
            type="button"
            className="bp-mobile-hero__counter"
            onClick={() => onOpenGallery(slideIndex)}
          >
            {slideIndex + 1}/{images.length}
          </button>
        )}
      </div>

      <div ref={sentinelRef} className="h-px w-full" aria-hidden />

      <div className="bp-mobile-sheet">
        <nav className="bp-mobile-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span aria-hidden> · </span>
          <Link to="/search">Garages</Link>
          <span aria-hidden> · </span>
          <span>Sri Lanka</span>
          <span aria-hidden> · </span>
          <span className="truncate">{locationShort}</span>
        </nav>

        <h1 className="bp-mobile-sheet__title">{business.name}</h1>
        <p className="bp-mobile-sheet__category">{business.venueType}</p>

        <div className="bp-mobile-sheet__meta">
          <span className="inline-flex items-center gap-1 font-bold text-brand-black">
            <StarIcon className="h-4 w-4 text-amber-400" />
            {business.rating}
            <a href="#bp-reviews" className="bp-mobile-link font-semibold">
              ({business.reviewCount})
            </a>
          </span>
          <span className="text-brand-gray-400" aria-hidden>
            {' '}
            ·{' '}
          </span>
          <StatusLine line={business.statusLine} />
        </div>

        <a
          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(business.address)}`}
          target="_blank"
          rel="noreferrer"
          className="bp-mobile-location"
        >
          <LocationIcon className="h-5 w-5 shrink-0 text-brand-black" />
          <span className="truncate">{business.location}</span>
        </a>

        <section id="bp-services" className="bp-mobile-section bp-mobile-section--ash">
          <h2 className="bp-mobile-section__title">Services</h2>

          {categories.length > 0 && (
            <div className="bp-mobile-service-filters">
              <div className="hide-scrollbar flex flex-1 gap-2 overflow-x-auto pb-0.5">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setServiceFilter(cat)}
                    className={`bp-mobile-pill shrink-0 ${
                      serviceFilter === cat ? 'bp-mobile-pill--active' : ''
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <button
                type="button"
                aria-label="List view"
                className="bp-mobile-pill bp-mobile-pill--icon shrink-0"
              >
                <ListViewIcon className="h-5 w-5" />
              </button>
            </div>
          )}

          <ul className="mt-4 space-y-3">
            {visibleServices.map((s) => (
              <li key={s.id} className="bp-mobile-service-card">
                <div className="min-w-0 flex-1">
                  <h3 className="font-bold text-brand-black">{s.name}</h3>
                  <p className="mt-1 text-sm text-brand-gray-500">
                    {formatServiceDurationMobile(s.durationMinutes)}
                  </p>
                  <p className="mt-1 text-sm font-bold text-brand-black">
                    {s.price >= 25000 ? `from ${formatPrice(s.price)}` : formatPrice(s.price)}
                  </p>
                </div>
                <BookButton
                  businessId={business.id}
                  serviceId={s.id}
                  className="bp-mobile-service-card__book shrink-0"
                >
                  Book
                </BookButton>
              </li>
            ))}
          </ul>

          {services.length > 0 && (
            <Link
              to={`/business/${business.id}/services`}
              className="business-see-all-btn bp-mobile-see-all"
            >
              See all
            </Link>
          )}
        </section>

        <section id="bp-about" className="bp-mobile-section">
          <h2 className="bp-mobile-section__title">About</h2>
          <p className="bp-mobile-section__body">{aboutDisplay}</p>
          {aboutLong && (
            <button
              type="button"
              className="bp-mobile-link mt-2 text-sm font-semibold"
              onClick={() => setAboutExpanded((v) => !v)}
            >
              {aboutExpanded ? 'Show less' : 'Read more'}
            </button>
          )}
        </section>

        <section id="bp-reviews" className="bp-mobile-section">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="bp-mobile-section__title mb-0">Reviews</h2>
            <span className="inline-flex items-center gap-1 text-sm font-bold">
              <StarIcon className="h-4 w-4 text-amber-400" />
              {business.rating}
              <span className="font-semibold text-brand-gray-500">({business.reviewCount})</span>
            </span>
          </div>
          <ul className="mt-4 divide-y divide-brand-gray-100">
            {reviews.slice(0, 3).map((r) => (
              <MobileReviewRow
                key={r.id}
                review={r}
                expanded={expandedReviews.has(r.id)}
                onToggle={() =>
                  setExpandedReviews((prev) => {
                    const next = new Set(prev)
                    if (next.has(r.id)) next.delete(r.id)
                    else next.add(r.id)
                    return next
                  })
                }
              />
            ))}
          </ul>
          {reviews.length > 0 && (
            <button type="button" className="bp-mobile-link mt-3 text-sm font-semibold">
              See all
            </button>
          )}
        </section>

        <section id="bp-other" className="bp-mobile-section pb-8">
          <h2 className="bp-mobile-section__title">Other</h2>
          <BusinessHoursCard business={business} />
        </section>
      </div>

      <div className="bp-mobile-sticky">
        <p className="bp-mobile-sticky__count">
          {services.length} service{services.length !== 1 ? 's' : ''} available
        </p>
        <div className="bp-mobile-sticky__actions">
          <RequestQuoteButton
            businessId={business.id}
            className="bp-mobile-sticky__quote shrink-0"
          >
            Request a quote
          </RequestQuoteButton>
          <BookButton businessId={business.id} className="bp-mobile-sticky__cta shrink-0">
            Book now
          </BookButton>
        </div>
      </div>
    </div>
  )
}

function MobileReviewRow({
  review,
  expanded,
  onToggle,
}: {
  review: Review
  expanded: boolean
  onToggle: () => void
}) {
  const long = review.text.length > 120
  const displayText = expanded || !long ? review.text : `${review.text.slice(0, 120)}…`

  return (
    <li className="flex gap-3 py-4">
      <div
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-gray-100 text-sm font-bold text-brand-gray-700"
        aria-hidden
      >
        {authorInitial(review.author)}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <span className="text-sm font-semibold text-brand-black">{review.author}</span>
          <span className="text-xs text-brand-gray-500">{formatReviewDate(review.date)}</span>
        </div>
        <div className="mt-1 flex gap-0.5">
          {Array.from({ length: review.rating }).map((_, i) => (
            <StarIcon key={i} className="h-3.5 w-3.5 text-amber-400" />
          ))}
        </div>
        <p className="mt-2 text-sm leading-relaxed text-brand-gray-700">{displayText}</p>
        {long && (
          <button
            type="button"
            className="bp-mobile-link mt-1 text-sm font-semibold"
            onClick={onToggle}
          >
            {expanded ? 'Show less' : 'Read more'}
          </button>
        )}
      </div>
    </li>
  )
}

import { useEffect, useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { api } from '../api/client'
import type { BusinessDetail } from '../data/catalog'
import { BookButton } from '../components/booking/BookButton'
import { BusinessBookingCard } from '../components/business/BusinessBookingCard'
import { BusinessGalleryGrid } from '../components/business/BusinessGalleryGrid'
import { BusinessGalleryModal } from '../components/business/BusinessGalleryModal'
import { BusinessProfileMobile } from '../components/business/BusinessProfileMobile'
import { FavoriteButton } from '../components/business/FavoriteButton'
import { VenuesNearby } from '../components/business/VenuesNearby'
import { Footer } from '../components/layout/Footer'
import { Header } from '../components/layout/Header'
import { BackLink } from '../components/ui/BackLink'
import { LoadingScreen } from '../components/ui/LoadingScreen'
import { ListViewIcon, ShareIcon, StarIcon } from '../components/icons'
import {
  formatPrice,
  formatReviewDate,
  getBusinessDetail,
  getNearbyBusinesses,
  getReviewsForBusiness,
  getServicesForBusiness,
  type Review,
  type ServiceItem,
} from '../data/catalog'

const FEATURED_LIMIT = 4

function authorInitial(name: string): string {
  const t = name.trim()
  return t ? t[0]!.toUpperCase() : '?'
}

export function BusinessProfilePage() {
  const { id } = useParams<{ id: string }>()
  const [searchParams, setSearchParams] = useSearchParams()
  const [business, setBusiness] = useState<BusinessDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [serviceFilter, setServiceFilter] = useState<string>('Featured')
  const [showAllServices, setShowAllServices] = useState(false)
  const [expandedReviews, setExpandedReviews] = useState<Set<string>>(new Set())

  useEffect(() => {
    if (!id) return
    let cancelled = false
    setLoading(true)
    ;(async () => {
      const detail = (await api.businesses.getById(id)) ?? getBusinessDetail(id)
      if (!cancelled) {
        setBusiness(detail)
        setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [id])

  const services = business ? getServicesForBusiness(business.id) : []
  const reviews = business ? getReviewsForBusiness(business.id) : []
  const nearby = business ? getNearbyBusinesses(business.id) : []

  const categories = useMemo(() => {
    const cats = [...new Set(services.map((s) => s.category))]
    return ['Featured', ...cats]
  }, [services])

  const filteredServices = useMemo(() => {
    if (serviceFilter === 'Featured') {
      const featured = services.slice(0, FEATURED_LIMIT)
      return showAllServices ? services : featured
    }
    return services.filter((s) => s.category === serviceFilter)
  }, [services, serviceFilter, showAllServices])


  const handleShare = async () => {
    if (!business) return
    const url = window.location.href
    if (navigator.share) {
      await navigator.share({ title: business.name, url })
    } else {
      await navigator.clipboard.writeText(url)
    }
  }

  const galleryOpen = searchParams.get('modal') === 'gallery'
  const galleryIndex = Math.max(0, Number.parseInt(searchParams.get('image') ?? '0', 10) || 0)

  const openGallery = (index: number) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.set('modal', 'gallery')
        if (index > 0) next.set('image', String(index))
        else next.delete('image')
        return next
      },
      { replace: false },
    )
  }

  const closeGallery = () => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.delete('modal')
        next.delete('image')
        return next
      },
      { replace: true },
    )
  }

  if (loading) {
    return (
      <div className="liquid-page flex min-h-screen flex-col bg-white">
        <Header />
        <LoadingScreen variant="consumer" inline fullScreen={false} fill />
        <Footer />
      </div>
    )
  }

  if (!business) {
    return (
      <div className="liquid-page flex min-h-screen flex-col bg-white">
        <Header />
        <div className="flex flex-1 flex-col items-center justify-center px-4">
          <p className="text-lg font-semibold">Business not found</p>
          <BackLink to="/search" label="Search results" className="mt-4" />
        </div>
        <Footer />
      </div>
    )
  }

  const gallery =
    business.gallery?.filter((url) => url.startsWith('https://')).length
      ? business.gallery.filter((url) => url.startsWith('https://'))
      : business.imageUrl
        ? [business.imageUrl]
        : []
  const locationPart = business.location.split(',')[0]?.trim() ?? business.location

  return (
    <div className="liquid-page has-mobile-sticky-cta flex min-h-screen min-w-0 flex-col bg-white">
      <div className="hidden lg:contents">
        <Header />
      </div>

      {/* Mobile — Mercoto profile */}
      <div className="lg:hidden">
        <BusinessProfileMobile
          business={business}
          gallery={gallery}
          services={services}
          reviews={reviews}
          onOpenGallery={openGallery}
          onShare={handleShare}
        />
      </div>

      {/* Desktop */}
      <main className="mx-auto hidden w-full max-w-7xl flex-1 px-4 pb-20 pt-3 sm:px-6 lg:block lg:max-w-[1320px] lg:px-10">
        <BackLink to="/search" label="Search results" />
        <nav className="mb-3 mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-sm text-brand-gray-500">
          <Link to="/" className="hover:text-brand-primary hover:underline">
            Home
          </Link>
          <span aria-hidden>.</span>
          <Link to="/search" className="hover:text-brand-primary hover:underline">
            Garages
          </Link>
          <span aria-hidden>.</span>
          <span>Sri Lanka</span>
          <span aria-hidden>.</span>
          <Link
            to={`/search?location=${encodeURIComponent(locationPart)}`}
            className="hover:text-brand-primary hover:underline"
          >
            {locationPart}
          </Link>
          <span aria-hidden>.</span>
          <span className="font-medium text-brand-black">{business.name}</span>
        </nav>

        <div className="bp-layout mt-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <h1 className="text-3xl font-bold tracking-tight text-brand-black lg:text-[32px]">
                {business.name}
              </h1>
              <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-brand-gray-600 sm:text-[15px]">
                <span>{business.venueType}</span>
                <span className="text-brand-gray-400">•</span>
                <span className="inline-flex shrink-0 items-center gap-1 font-bold text-brand-black">
                  <StarIcon className="h-4 w-4 text-amber-400" />
                  {business.rating}
                  <span className="font-semibold text-brand-gray-600">({business.reviewCount})</span>
                </span>
                <span className="text-brand-gray-400">•</span>
                <span className="shrink-0">{business.statusLine}</span>
                <span className="text-brand-gray-400">•</span>
                <span className="shrink-0">{business.address}</span>
                <span className="text-brand-gray-400">•</span>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(business.address)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="shrink-0 font-semibold text-brand-black underline hover:text-brand-primary"
                >
                  Get directions
                </a>
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                aria-label="Share"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-brand-gray-200 bg-white text-brand-black shadow-sm hover:border-brand-gray-300"
                onClick={handleShare}
              >
                <ShareIcon className="h-5 w-5" />
              </button>
              <FavoriteButton
                businessId={business.id}
                className="!flex h-11 w-11 items-center justify-center !rounded-full !border !border-brand-gray-200 !bg-white !p-0 shadow-sm"
              />
            </div>
          </div>

          <section className="min-w-0 w-full">
            <BusinessGalleryGrid
              images={gallery}
              alt={business.name}
              onOpenGallery={openGallery}
            />
          </section>

          <div className="bp-services-row">
            <section className="bp-services-row__main min-w-0">
              <h2 className="text-2xl font-bold text-brand-black">Services</h2>

              <div className="mt-5 flex items-center gap-2">
                <div className="hide-scrollbar flex flex-1 gap-2 overflow-x-auto pb-1">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        setServiceFilter(cat)
                        setShowAllServices(false)
                      }}
                      className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                        serviceFilter === cat
                          ? 'border-brand-black bg-brand-black text-white'
                          : 'border-brand-gray-200 bg-white text-brand-black hover:border-brand-gray-300'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  aria-label="List view"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-brand-gray-200 bg-white text-brand-gray-600"
                >
                  <ListViewIcon />
                </button>
              </div>

              <ul className="mt-4 space-y-3">
                {filteredServices.map((s) => (
                  <ServiceRow key={s.id} service={s} businessId={business.id} />
                ))}
              </ul>

              {services.length > 0 && (
                <Link
                  to={`/business/${business.id}/services`}
                  className="business-see-all-btn business-see-all-btn--desktop mt-4"
                >
                  See all
                </Link>
              )}
            </section>

            <aside className="bp-services-row__aside shrink-0">
              <div className="sticky top-[4.5rem] z-20 sm:top-[5.25rem]">
                <BusinessBookingCard
                  business={business}
                  serviceCount={services.length}
                  className="w-full"
                />
              </div>
            </aside>
          </div>

          <div className="min-w-0 w-full">
            <section className="mt-12 border-t border-brand-gray-100 pt-12">
              <h2 className="text-2xl font-bold text-brand-black">About</h2>
              <p className="mt-4 text-base leading-relaxed text-brand-gray-700">
                {business.aboutExtended || business.description}
              </p>
            </section>

            <section className="mt-12 border-t border-brand-gray-100 pt-12">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-2xl font-bold text-brand-black">Reviews</h2>
                <span className="flex items-center gap-1 text-sm font-bold">
                  <StarIcon className="h-4 w-4 text-amber-400" />
                  {business.rating}
                  <span className="font-semibold text-brand-gray-500">({business.reviewCount})</span>
                </span>
              </div>

              <ul className="mt-5 divide-y divide-brand-gray-100">
                {reviews.map((r) => (
                  <ReviewRow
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
                <button
                  type="button"
                  className="mt-4 text-sm font-bold text-brand-black underline hover:text-brand-primary"
                >
                  See all
                </button>
              )}
            </section>
          </div>

          <div className="w-full">
            <VenuesNearby businesses={nearby} />
          </div>
        </div>
      </main>

      <div className="hidden lg:block">
        <Footer />
      </div>

      {galleryOpen && (
        <BusinessGalleryModal
          images={gallery}
          alt={business.name}
          businessName={business.name}
          initialIndex={galleryIndex}
          onClose={closeGallery}
        />
      )}
    </div>
  )
}

function ServiceRow({ service, businessId }: { service: ServiceItem; businessId: string }) {
  return (
    <li className="flex items-center justify-between gap-4 rounded-xl border border-brand-gray-200 bg-white px-5 py-4 sm:px-6 sm:py-5">
      <div className="min-w-0">
        <h3 className="text-base font-bold text-brand-black">{service.name}</h3>
        <p className="mt-1 text-sm text-brand-gray-500">
          {service.durationMinutes < 60
            ? `${service.durationMinutes} min`
            : `${Math.floor(service.durationMinutes / 60)} hr${service.durationMinutes % 60 ? `, ${service.durationMinutes % 60} min` : ''}`}
        </p>
        <p className="mt-1 hidden text-sm font-bold text-brand-black sm:block">
          {service.price >= 25000 ? `from ${formatPrice(service.price)}` : formatPrice(service.price)}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-4 sm:gap-6">
        <span className="hidden text-sm font-bold text-brand-black tabular-nums sm:block">
          {service.price >= 25000 ? `from ${formatPrice(service.price)}` : formatPrice(service.price)}
        </span>
        <BookButton
          businessId={businessId}
          serviceId={service.id}
          className="rounded-full border border-brand-gray-300 bg-white px-5 py-2.5 text-sm font-bold text-brand-black transition-colors hover:border-brand-black"
        >
          Book
        </BookButton>
      </div>
    </li>
  )
}

function ReviewRow({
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
    <li className="flex gap-4 py-5">
      <div
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-gray-100 text-sm font-bold text-brand-gray-700"
        aria-hidden
      >
        {authorInitial(review.author)}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <span className="font-semibold text-sm text-brand-black">{review.author}</span>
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
            className="mt-1 text-sm font-semibold text-brand-gray-600 hover:text-brand-black"
            onClick={onToggle}
          >
            {expanded ? 'Show less' : 'Read more'}
          </button>
        )}
      </div>
    </li>
  )
}

import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ChevronLeftIcon, CloseIcon, ListViewIcon, PlusIcon } from '../components/icons'
import { api } from '../api/client'
import {
  formatPrice,
  getBusinessDetail,
  getServicesForBusiness,
  type BusinessDetail,
  type ServiceItem,
} from '../data/catalog'
import { bookPath } from '../lib/auth'

function formatServiceDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} mins`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (m === 0) return `${h} hour${h !== 1 ? 's' : ''}`
  return `${h} hour${h !== 1 ? 's' : ''} ${m} mins`
}

function categorySlug(category: string): string {
  return category.replace(/\s+/g, '-').toLowerCase()
}

export function BusinessServicesPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [business, setBusiness] = useState<BusinessDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeCategory, setActiveCategory] = useState('')
  const [selectedIds, setSelectedIds] = useState<string[]>([])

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

  const categories = useMemo(
    () => [...new Set(services.map((s) => s.category))],
    [services],
  )

  const grouped = useMemo(
    () =>
      categories.map((category) => ({
        category,
        items: services.filter((s) => s.category === category),
      })),
    [categories, services],
  )

  useEffect(() => {
    if (categories[0] && !activeCategory) {
      setActiveCategory(categories[0])
    }
  }, [categories, activeCategory])

  const toggleService = (serviceId: string) => {
    setSelectedIds((prev) =>
      prev.includes(serviceId) ? prev.filter((x) => x !== serviceId) : [...prev, serviceId],
    )
  }

  const scrollToCategory = (category: string) => {
    setActiveCategory(category)
    const el = document.getElementById(`bs-cat-${categorySlug(category)}`)
    if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY - 140
    window.scrollTo({ top, behavior: 'smooth' })
  }

  const profilePath = business ? `/business/${business.id}` : '/search'

  if (loading) {
    return (
      <div className="business-services-page flex min-h-screen items-center justify-center">
        <p className="text-sm text-brand-gray-500">Loading…</p>
      </div>
    )
  }

  if (!business) {
    return (
      <div className="business-services-page mx-auto max-w-3xl px-4 py-16 text-center">
        <Link to="/search" className="text-sm font-semibold text-brand-primary">
          Back to search
        </Link>
        <p className="mt-4 font-semibold">Business not found</p>
      </div>
    )
  }

  return (
    <div className="business-services-page">
      <header className="business-services-header">
        <div className="business-services-header__bar">
          <Link
            to={profilePath}
            className="business-services-icon-btn"
            aria-label="Back to business"
          >
            <ChevronLeftIcon />
          </Link>
          <button
            type="button"
            className="business-services-icon-btn"
            aria-label="Close"
            onClick={() => navigate(profilePath)}
          >
            <CloseIcon />
          </button>
        </div>
        <h1 className="business-services-header__title">Select services</h1>
      </header>

      {categories.length > 0 && (
        <div className="business-services-filters-wrap">
          <div className="business-services-filters mx-auto max-w-3xl lg:max-w-5xl">
            <div className="hide-scrollbar flex flex-1 gap-2 overflow-x-auto pb-0.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`business-services-pill shrink-0 ${
                    activeCategory === cat ? 'business-services-pill--active' : ''
                  }`}
                  onClick={() => scrollToCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
            <button
              type="button"
              aria-label="List view"
              className="business-services-pill business-services-pill--icon shrink-0"
            >
              <ListViewIcon className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}

      <main className="business-services-main mx-auto max-w-3xl px-4 pb-28 lg:max-w-5xl lg:px-8 lg:pb-12">
        {grouped.map(({ category, items }) => (
          <section
            key={category}
            id={`bs-cat-${categorySlug(category)}`}
            className="business-services-group scroll-mt-36"
          >
            <h2 className="business-services-group__title">{category}</h2>
            <ul className="business-services-grid">
              {items.map((service) => (
                <ServiceSelectCard
                  key={service.id}
                  service={service}
                  selected={selectedIds.includes(service.id)}
                  onToggle={() => toggleService(service.id)}
                />
              ))}
            </ul>
          </section>
        ))}

        {services.length === 0 && (
          <p className="py-12 text-center text-sm text-brand-gray-500">No services listed yet.</p>
        )}
      </main>

      {selectedIds.length > 0 && (
        <div className="business-services-footer">
          <div className="business-services-footer__inner mx-auto max-w-3xl lg:max-w-5xl">
            <p className="business-services-footer__meta">
              {selectedIds.length} selected ·{' '}
              {formatPrice(
                services
                  .filter((s) => selectedIds.includes(s.id))
                  .reduce((sum, s) => sum + s.price, 0),
              )}
            </p>
            <button
              type="button"
              className="business-services-footer__cta"
              onClick={() => navigate(bookPath(business.id, selectedIds))}
            >
              Continue
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function ServiceSelectCard({
  service,
  selected,
  onToggle,
}: {
  service: ServiceItem
  selected: boolean
  onToggle: () => void
}) {
  const priceLabel =
    service.price >= 25000 ? `from ${formatPrice(service.price)}` : formatPrice(service.price)

  return (
    <li className="business-services-card">
      <div className="business-services-card__content">
        <h3 className="business-services-card__name">{service.name}</h3>
        <p className="business-services-card__duration">{formatServiceDuration(service.durationMinutes)}</p>
        <p className="business-services-card__price">{priceLabel}</p>
      </div>
      <button
        type="button"
        aria-label={selected ? `Remove ${service.name}` : `Add ${service.name}`}
        className={`business-services-card__add ${selected ? 'business-services-card__add--selected' : ''}`}
        onClick={onToggle}
      >
        <PlusIcon className={`h-[18px] w-[18px] ${selected ? 'text-white' : 'text-brand-black'}`} />
      </button>
    </li>
  )
}

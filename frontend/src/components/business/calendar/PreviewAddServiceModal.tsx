import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { Plus, Search, X } from 'lucide-react'
import { useBusiness } from '../../../context/BusinessContext'
import { formatServicePriceRange, serviceBookingPrice, type BusinessService, type ServiceCategoryId } from '../../../data/business'
import type { BookingServiceLine } from '../../../data/catalog'

type PreviewAddServiceModalProps = {
  open: boolean
  onClose: () => void
  onAdd: (line: BookingServiceLine) => void
  existingServiceIds: Set<string>
}

type Tab = 'catalog' | 'new'

function getPortalRoot(): HTMLElement {
  return document.querySelector('.business-theme') ?? document.body
}

export function PreviewAddServiceModal({
  open,
  onClose,
  onAdd,
  existingServiceIds,
}: PreviewAddServiceModalProps) {
  const { services, serviceCategories, addService } = useBusiness()
  const [tab, setTab] = useState<Tab>('catalog')
  const [query, setQuery] = useState('')
  const [name, setName] = useState('')
  const [duration, setDuration] = useState('60')
  const [price, setPrice] = useState('')
  const [category, setCategory] = useState<ServiceCategoryId>('')
  const [saveToCatalog, setSaveToCatalog] = useState(true)

  useEffect(() => {
    if (!open) return
    setTab('catalog')
    setQuery('')
    setName('')
    setDuration('60')
    setPrice('')
    setCategory(serviceCategories[0]?.id ?? '')
    setSaveToCatalog(true)
  }, [open, serviceCategories])

  useEffect(() => {
    if (!open || serviceCategories.length === 0) return
    setCategory((current) =>
      serviceCategories.some((c) => c.id === current) ? current : serviceCategories[0].id,
    )
  }, [open, serviceCategories])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onClose()
      }
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [open, onClose])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return services.filter((s) => {
      if (existingServiceIds.has(s.id)) return false
      if (!q) return true
      return s.name.toLowerCase().includes(q)
    })
  }, [services, query, existingServiceIds])

  if (!open) return null

  const addFromCatalog = (service: BusinessService) => {
    onAdd({
      id: `line-${Date.now()}`,
      serviceId: service.id,
      name: service.name,
      durationMinutes: service.durationMin,
      price: serviceBookingPrice(service),
    })
    onClose()
  }

  const addCustom = () => {
    const trimmed = name.trim()
    const parsedPrice = Number.parseFloat(price)
    const parsedDuration = Number.parseInt(duration, 10) || 30
    if (!trimmed || !Number.isFinite(parsedPrice) || parsedPrice < 0) return

    if (saveToCatalog) {
      addService({
        name: trimmed,
        durationMin: parsedDuration,
        priceMin: parsedPrice,
        priceMax: parsedPrice,
        category,
      })
    }

    onAdd({
      id: `line-${Date.now()}`,
      name: trimmed,
      durationMinutes: parsedDuration,
      price: parsedPrice,
    })
    onClose()
  }

  return createPortal(
    <div
      className="biz-cal__modal-backdrop biz-cal__modal-backdrop--stacked"
      role="dialog"
      aria-modal="true"
      aria-labelledby="preview-add-service-title"
      onClick={onClose}
    >
      <div
        className="biz-cal__modal biz-cal__modal--add-service"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="biz-cal__modal-header biz-cal__modal-header--add-service">
          <div>
            <h2 id="preview-add-service-title" className="biz-cal__modal-title">
              Add service
            </h2>
            <p className="biz-cal__modal-desc">
              Pick from your catalog or create a new service for this appointment.
            </p>
          </div>
          <button
            type="button"
            className="biz-cal__btn biz-cal__btn--close"
            onClick={onClose}
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="biz-cal__client-picker-tabs biz-cal__add-service-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'catalog'}
            className={`biz-cal__client-picker-tab ${tab === 'catalog' ? 'biz-cal__client-picker-tab--active' : ''}`}
            onClick={() => setTab('catalog')}
          >
            Catalog
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'new'}
            className={`biz-cal__client-picker-tab ${tab === 'new' ? 'biz-cal__client-picker-tab--active' : ''}`}
            onClick={() => setTab('new')}
          >
            New service
          </button>
        </div>

        <div className="biz-cal__modal-scroll biz-cal__add-service-scroll">
          {tab === 'catalog' ? (
            <div className="biz-cal__picker-panel biz-cal__picker-panel--search">
              <div className="biz-cal__search-wrap">
                <Search className="biz-cal__search-icon" aria-hidden />
                <input
                  type="search"
                  className="biz-cal__input-lg biz-cal__search-input"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search services…"
                  aria-label="Search services"
                  autoFocus
                />
              </div>
              <ul className="biz-cal__add-service-list">
                {filtered.length === 0 ? (
                  <li className="biz-cal__add-service-empty">
                    {services.length === existingServiceIds.size
                      ? 'All catalog services are already on this appointment.'
                      : 'No services match your search.'}
                  </li>
                ) : (
                  filtered.map((service) => (
                    <li key={service.id}>
                      <button
                        type="button"
                        className="biz-cal__add-service-pick"
                        onClick={() => addFromCatalog(service)}
                      >
                        <span className="biz-cal__add-service-pick-accent" aria-hidden />
                        <span className="biz-cal__add-service-pick-main">
                          <span className="biz-cal__add-service-pick-name">{service.name}</span>
                          <span className="biz-cal__add-service-pick-meta">
                            {service.durationMin} min
                            {formatServicePriceRange(service)
                              ? ` · ${formatServicePriceRange(service)}`
                              : ''}
                          </span>
                        </span>
                        <Plus className="biz-cal__add-service-pick-icon" aria-hidden />
                      </button>
                    </li>
                  ))
                )}
              </ul>
            </div>
          ) : (
            <div className="biz-cal__picker-panel biz-cal__add-service-form">
              <div className="biz-cal__field biz-cal__field--prominent">
                <label htmlFor="preview-new-service-name">Service name</label>
                <input
                  id="preview-new-service-name"
                  className="biz-cal__input-lg"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Wheel alignment"
                  autoFocus
                />
              </div>
              <div className="biz-cal__add-service-form-row">
                <div className="biz-cal__field">
                  <label htmlFor="preview-new-service-duration">Duration (min)</label>
                  <input
                    id="preview-new-service-duration"
                    type="number"
                    min={5}
                    step={5}
                    className="biz-cal__input-lg"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                  />
                </div>
                <div className="biz-cal__field">
                  <label htmlFor="preview-new-service-price">Price (LKR)</label>
                  <input
                    id="preview-new-service-price"
                    type="number"
                    min={0}
                    step={100}
                    className="biz-cal__input-lg"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                  />
                </div>
              </div>
              <div className="biz-cal__field">
                <label htmlFor="preview-new-service-category">Service category</label>
                <select
                  id="preview-new-service-category"
                  className="biz-cal__select-lg"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ServiceCategoryId)}
                >
                  {serviceCategories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
              <label className="biz-cal__add-service-save-catalog">
                <input
                  type="checkbox"
                  checked={saveToCatalog}
                  onChange={(e) => setSaveToCatalog(e.target.checked)}
                />
                Save to service catalog
              </label>
            </div>
          )}
        </div>

        {tab === 'new' && (
          <div className="biz-cal__modal-footer biz-cal__modal-footer--add-service">
            <button
              type="button"
              className="biz-cal__btn biz-cal__btn--primary biz-cal__btn--block"
              onClick={addCustom}
              disabled={!name.trim() || !price}
            >
              Add to appointment
            </button>
          </div>
        )}
      </div>
    </div>,
    getPortalRoot(),
  )
}

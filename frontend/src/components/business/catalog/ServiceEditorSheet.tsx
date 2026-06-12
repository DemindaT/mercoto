import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { ChevronDown, Plus, Trash2, X } from 'lucide-react'
import { useToast } from '../../ui/ToastProvider'
import { useBusiness } from '../../../context/BusinessContext'
import {
  SERVICE_DURATION_PRESETS,
  serviceCategoryColor,
  type BusinessService,
  type ServiceCategoryId,
  type ServicePriceType,
} from '../../../data/business'

export type ServiceEditorValues = Omit<BusinessService, 'id'>

type Props = {
  open: boolean
  mode: 'add' | 'edit'
  service: BusinessService | null
  onClose: () => void
  onSave: (values: ServiceEditorValues) => void
  onDelete?: () => void
}

const NAME_MAX = 255
const INCLUDE_MAX = 200
const INCLUDE_MAX_COUNT = 20

function parsePrice(value: string): number | undefined {
  const trimmed = value.trim()
  if (!trimmed) return undefined
  const parsed = Number.parseFloat(trimmed)
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined
}

function buildPriceFields(
  priceType: ServicePriceType,
  fixedPrice: string,
  priceMin: string,
  priceMax: string,
): Pick<BusinessService, 'priceMin' | 'priceMax'> {
  if (priceType === 'none') return { priceMin: undefined, priceMax: undefined }
  if (priceType === 'fixed') {
    const amount = parsePrice(fixedPrice)
    if (amount == null) return {}
    return { priceMin: amount, priceMax: amount }
  }
  const min = parsePrice(priceMin)
  const max = parsePrice(priceMax)
  if (min == null && max == null) return {}
  if (min != null && max != null) {
    return min <= max ? { priceMin: min, priceMax: max } : { priceMin: max, priceMax: min }
  }
  if (min != null) return { priceMin: min, priceMax: min }
  return { priceMin: max, priceMax: max }
}

export function ServiceEditorSheet({ open, mode, service, onClose, onSave, onDelete }: Props) {
  const { serviceCategories } = useBusiness()
  const toast = useToast()
  const [visible, setVisible] = useState(false)
  const [name, setName] = useState('')
  const [category, setCategory] = useState<ServiceCategoryId>('mechanic')
  const [treatmentType, setTreatmentType] = useState('')
  const [priceType, setPriceType] = useState<ServicePriceType>('none')
  const [fixedPrice, setFixedPrice] = useState('')
  const [priceMin, setPriceMin] = useState('')
  const [priceMax, setPriceMax] = useState('')
  const [durationMin, setDurationMin] = useState(60)
  const [includes, setIncludes] = useState<string[]>([])

  useEffect(() => {
    if (!open) {
      setVisible(false)
      document.documentElement.style.overflow = ''
      return
    }

    document.documentElement.style.overflow = 'hidden'

    if (mode === 'edit' && service) {
      setName(service.name)
      setCategory(service.category)
      setTreatmentType(service.treatmentType ?? service.name)
      setDurationMin(service.durationMin)
      const inferred =
        service.priceMin != null && service.priceMax != null && service.priceMin !== service.priceMax
          ? 'range'
          : service.priceMin != null || service.priceMax != null
            ? 'fixed'
            : 'none'
      setPriceType(inferred)
      const fixed = service.priceMin ?? service.priceMax
      setFixedPrice(fixed != null ? String(fixed) : '')
      setPriceMin(service.priceMin != null ? String(service.priceMin) : '')
      setPriceMax(service.priceMax != null ? String(service.priceMax) : '')
      setIncludes(service.includes?.length ? [...service.includes] : [])
    } else {
      setName('')
      setCategory('mechanic')
      setTreatmentType('')
      setPriceType('none')
      setFixedPrice('')
      setPriceMin('')
      setPriceMax('')
      setDurationMin(60)
      setIncludes([])
    }
    const frame = requestAnimationFrame(() => setVisible(true))
    return () => {
      cancelAnimationFrame(frame)
      document.documentElement.style.overflow = ''
    }
  }, [open, mode, service])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  if (!open) return null

  const durationValue = SERVICE_DURATION_PRESETS.some((p) => p.minutes === durationMin)
    ? String(durationMin)
    : 'custom'

  const normalizedIncludes = includes.map((item) => item.trim()).filter(Boolean)

  const handleSave = () => {
    if (!name.trim()) {
      toast.error('Service name is required', {
        message: 'Give the service a name before saving.',
      })
      return
    }
    if (!category || !serviceCategories.some((c) => c.id === category)) {
      toast.error('Select a category', {
        message: 'Choose a menu category for this service.',
      })
      return
    }
    if (priceType === 'fixed' && parsePrice(fixedPrice) == null) {
      toast.error('Price is missing', {
        message: 'Enter a price, or switch price type to “No price”.',
      })
      return
    }
    if (priceType === 'range' && parsePrice(priceMin) == null && parsePrice(priceMax) == null) {
      toast.error('Price range is missing', {
        message: 'Enter at least one of the From / To amounts.',
      })
      return
    }
    onSave({
      name: name.trim(),
      category,
      treatmentType: treatmentType.trim() || name.trim(),
      includes: normalizedIncludes.length > 0 ? normalizedIncludes : undefined,
      durationMin,
      ...buildPriceFields(priceType, fixedPrice, priceMin, priceMax),
    })
  }

  const addIncludePoint = () => {
    if (includes.length >= INCLUDE_MAX_COUNT) return
    setIncludes((prev) => [...prev, ''])
  }

  const updateIncludePoint = (index: number, value: string) => {
    setIncludes((prev) => prev.map((item, i) => (i === index ? value : item)))
  }

  const removeIncludePoint = (index: number) => {
    setIncludes((prev) => prev.filter((_, i) => i !== index))
  }

  return createPortal(
    <div
      className={`biz-service-sheet ${visible ? 'biz-service-sheet--visible' : ''}`}
      role="presentation"
    >
      <div
        className="biz-service-sheet__scrim"
        onClick={onClose}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') onClose()
        }}
        role="button"
        tabIndex={-1}
        aria-label="Close"
      />
      <div
        className="biz-service-sheet__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="service-sheet-title"
      >
        <header className="biz-service-sheet__head">
          <div className="biz-service-sheet__head-inner">
            <button type="button" className="biz-service-sheet__close" onClick={onClose} aria-label="Close">
              <X className="h-6 w-6" />
            </button>
            <h2 id="service-sheet-title" className="biz-service-sheet__title">
              {mode === 'edit' ? 'Service details' : 'New service'}
            </h2>
            <button type="button" className="biz-service-sheet__save" onClick={handleSave}>
              Save
            </button>
          </div>
        </header>

        <div className="biz-service-sheet__body">
          <div className="biz-service-sheet__content">
          <section className="biz-service-sheet__section">
            <h3 className="biz-service-sheet__section-title">Basic details</h3>

            <div className="biz-service-sheet__field">
              <div className="biz-service-sheet__label-row">
                <label htmlFor="svc-name">Service name</label>
                <span className="biz-service-sheet__count">
                  {name.length}/{NAME_MAX}
                </span>
              </div>
              <input
                id="svc-name"
                className="biz-service-sheet__input"
                value={name}
                maxLength={NAME_MAX}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Full service"
              />
            </div>

            <div className="biz-service-sheet__row biz-service-sheet__row--compact">
              <div className="biz-service-sheet__field">
                <label htmlFor="svc-category">Menu category</label>
                <div className="biz-service-sheet__select-wrap">
                  <span
                    className="biz-service-sheet__cat-dot"
                    style={{ background: serviceCategoryColor(category) }}
                    aria-hidden
                  />
                  <select
                    id="svc-category"
                    className="biz-service-sheet__select"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ServiceCategoryId)}
                  >
                    {serviceCategories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="biz-service-sheet__select-icon" aria-hidden />
                </div>
              </div>

              <div className="biz-service-sheet__field">
                <label htmlFor="svc-type">Service type</label>
                <input
                  id="svc-type"
                  className="biz-service-sheet__input"
                  value={treatmentType}
                  onChange={(e) => setTreatmentType(e.target.value)}
                  placeholder={name.trim() || 'Same as service name'}
                />
              </div>
            </div>
          </section>

          <section className="biz-service-sheet__section">
            <h3 className="biz-service-sheet__section-title">What&apos;s included</h3>
            <p className="biz-service-sheet__section-desc">
              List what this service covers — shown to clients as bullet points.
            </p>

            {includes.length > 0 ? (
              <ul className="biz-service-sheet__includes">
                {includes.map((item, index) => (
                  <li key={index} className="biz-service-sheet__include-row">
                    <span className="biz-service-sheet__include-bullet" aria-hidden />
                    <input
                      className="biz-service-sheet__input biz-service-sheet__include-input"
                      value={item}
                      maxLength={INCLUDE_MAX}
                      onChange={(e) => updateIncludePoint(index, e.target.value)}
                      placeholder="e.g. Oil & filter change"
                      aria-label={`Included item ${index + 1}`}
                    />
                    <button
                      type="button"
                      className="biz-service-sheet__include-remove"
                      onClick={() => removeIncludePoint(index)}
                      aria-label={`Remove item ${index + 1}`}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="biz-service-sheet__includes-empty">
                No items yet. Add bullet points so clients know what is covered.
              </p>
            )}

            <button
              type="button"
              className="biz-service-sheet__chip biz-service-sheet__chip--add-include"
              onClick={addIncludePoint}
              disabled={includes.length >= INCLUDE_MAX_COUNT}
            >
              <Plus className="h-4 w-4" aria-hidden />
              Add bullet point
            </button>
          </section>

          <section className="biz-service-sheet__section">
            <h3 className="biz-service-sheet__section-title">Pricing and duration</h3>

            <div className="biz-service-sheet__row biz-service-sheet__row--pricing">
              <div className="biz-service-sheet__field">
                <label htmlFor="svc-price-type">Price type</label>
                <div className="biz-service-sheet__select-wrap">
                  <select
                    id="svc-price-type"
                    className="biz-service-sheet__select"
                    value={priceType}
                    onChange={(e) => setPriceType(e.target.value as ServicePriceType)}
                  >
                    <option value="none">No price</option>
                    <option value="fixed">Fixed</option>
                    <option value="range">Price range</option>
                  </select>
                  <ChevronDown className="biz-service-sheet__select-icon" aria-hidden />
                </div>
              </div>

              {priceType === 'fixed' && (
                <div className="biz-service-sheet__field">
                  <label htmlFor="svc-price">Price</label>
                  <div className="biz-service-sheet__money">
                    <span>LKR</span>
                    <input
                      id="svc-price"
                      type="number"
                      min={0}
                      step={100}
                      value={fixedPrice}
                      onChange={(e) => setFixedPrice(e.target.value)}
                      placeholder="0.00"
                    />
                  </div>
                </div>
              )}

              {priceType === 'range' && (
                <>
                  <div className="biz-service-sheet__field">
                    <label htmlFor="svc-price-min">From</label>
                    <div className="biz-service-sheet__money">
                      <span>LKR</span>
                      <input
                        id="svc-price-min"
                        type="number"
                        min={0}
                        step={100}
                        value={priceMin}
                        onChange={(e) => setPriceMin(e.target.value)}
                        placeholder="Min"
                      />
                    </div>
                  </div>
                  <div className="biz-service-sheet__field">
                    <label htmlFor="svc-price-max">To</label>
                    <div className="biz-service-sheet__money">
                      <span>LKR</span>
                      <input
                        id="svc-price-max"
                        type="number"
                        min={0}
                        step={100}
                        value={priceMax}
                        onChange={(e) => setPriceMax(e.target.value)}
                        placeholder="Max"
                      />
                    </div>
                  </div>
                </>
              )}

              <div className="biz-service-sheet__field">
                <label htmlFor="svc-duration">Duration</label>
                <div className="biz-service-sheet__select-wrap">
                  <select
                    id="svc-duration"
                    className="biz-service-sheet__select"
                    value={durationValue}
                    onChange={(e) => {
                      const val = e.target.value
                      if (val !== 'custom') setDurationMin(Number.parseInt(val, 10))
                    }}
                  >
                    {SERVICE_DURATION_PRESETS.map((p) => (
                      <option key={p.minutes} value={p.minutes}>
                        {p.label}
                      </option>
                    ))}
                    {!SERVICE_DURATION_PRESETS.some((p) => p.minutes === durationMin) && (
                      <option value="custom">Custom ({durationMin} min)</option>
                    )}
                  </select>
                  <ChevronDown className="biz-service-sheet__select-icon" aria-hidden />
                </div>
              </div>
            </div>
          </section>

          {mode === 'edit' && onDelete && (
            <div className="biz-service-sheet__danger">
              <button type="button" className="biz-service-sheet__delete" onClick={onDelete}>
                Delete service
              </button>
            </div>
          )}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}

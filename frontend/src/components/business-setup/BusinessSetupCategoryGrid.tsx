import {
  BUSINESS_CATEGORIES,
  MAX_RELATED_CATEGORIES,
} from '../../data/businessSetup'

type BusinessSetupCategoryGridProps = {
  primaryId: string
  relatedIds: string[]
  onChange: (primaryId: string, relatedIds: string[]) => void
  error?: string
}

export function BusinessSetupCategoryGrid({
  primaryId,
  relatedIds,
  onChange,
  error,
}: BusinessSetupCategoryGridProps) {
  const atRelatedLimit = relatedIds.length >= MAX_RELATED_CATEGORIES

  const toggle = (id: string) => {
    if (id === primaryId) {
      onChange('', relatedIds)
      return
    }
    if (relatedIds.includes(id)) {
      onChange(primaryId, relatedIds.filter((r) => r !== id))
      return
    }
    if (!primaryId) {
      onChange(id, [])
      return
    }
    if (atRelatedLimit) return
    onChange(primaryId, [...relatedIds, id])
  }

  const makePrimary = (id: string) => {
    if (!relatedIds.includes(id)) return
    const nextRelated = relatedIds.filter((r) => r !== id)
    if (primaryId) nextRelated.unshift(primaryId)
    onChange(id, nextRelated.slice(0, MAX_RELATED_CATEGORIES))
  }

  return (
    <div>
      <div className="bs-setup__category-grid" role="group" aria-label="Business categories">
        {BUSINESS_CATEGORIES.map((cat) => {
          const Icon = cat.icon
          const isPrimary = primaryId === cat.id
          const isRelated = relatedIds.includes(cat.id)
          const isSelected = isPrimary || isRelated
          const disabled =
            !isSelected && Boolean(primaryId) && atRelatedLimit && !isPrimary

          return (
            <button
              key={cat.id}
              type="button"
              disabled={disabled}
              className={`bs-setup__category-card ${isSelected ? 'bs-setup__category-card--selected' : ''} ${isPrimary ? 'bs-setup__category-card--primary' : ''}`}
              aria-pressed={isSelected}
              onClick={() => toggle(cat.id)}
              onDoubleClick={() => makePrimary(cat.id)}
            >
              {isPrimary && <span className="bs-setup__category-badge">Primary</span>}
              {isRelated && <span className="bs-setup__category-badge">Related</span>}
              <Icon className="bs-setup__category-icon" strokeWidth={1.75} aria-hidden />
              <span className="bs-setup__category-label">{cat.label}</span>
            </button>
          )
        })}
      </div>
      {primaryId && (
        <p className="bs-setup__category-hint">
          {relatedIds.length < MAX_RELATED_CATEGORIES
            ? `Add up to ${MAX_RELATED_CATEGORIES - relatedIds.length} more related ${
                MAX_RELATED_CATEGORIES - relatedIds.length === 1 ? 'type' : 'types'
              }. Double-tap a related card to set it as primary.`
            : 'Maximum related categories selected. Double-tap a related card to change primary.'}
        </p>
      )}
      {error && <p className="bs-setup__error mt-3">{error}</p>}
    </div>
  )
}

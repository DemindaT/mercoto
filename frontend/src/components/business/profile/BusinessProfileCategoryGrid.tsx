import { useMemo, useState } from 'react'
import { Pencil } from 'lucide-react'
import {
  BUSINESS_CATEGORIES,
  getCategoryById,
  MAX_RELATED_CATEGORIES,
} from '../../../data/businessSetup'

type Props = {
  primaryId: string
  relatedIds: string[]
  onChange: (primaryId: string, relatedIds: string[]) => void
  error?: string
}

type CategorySnapshot = {
  primaryId: string
  relatedIds: string[]
}

export function BusinessProfileCategoryGrid({
  primaryId,
  relatedIds,
  onChange,
  error,
}: Props) {
  const [editing, setEditing] = useState(false)
  const [snapshot, setSnapshot] = useState<CategorySnapshot | null>(null)

  const primaryCategory = primaryId ? getCategoryById(primaryId) : undefined
  const relatedCategories = useMemo(
    () =>
      relatedIds
        .map((id) => getCategoryById(id))
        .filter((category): category is NonNullable<typeof category> => Boolean(category)),
    [relatedIds],
  )

  const atRelatedLimit = relatedIds.length >= MAX_RELATED_CATEGORIES

  const startEditing = () => {
    setSnapshot({ primaryId, relatedIds })
    setEditing(true)
  }

  const cancelEditing = () => {
    if (snapshot) onChange(snapshot.primaryId, snapshot.relatedIds)
    setSnapshot(null)
    setEditing(false)
  }

  const finishEditing = () => {
    setSnapshot(null)
    setEditing(false)
  }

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

  if (!editing) {
    return (
      <div className="biz-profile-categories">
        <div className="biz-profile-categories__toolbar">
          <button
            type="button"
            className="biz-profile-categories__edit-btn"
            onClick={startEditing}
          >
            <Pencil size={14} aria-hidden />
            Edit
          </button>
        </div>

        {!primaryCategory ? (
          <div className="biz-profile-categories__empty">
            <p>No categories selected yet.</p>
            <button
              type="button"
              className="biz-profile-categories__edit-btn biz-profile-categories__edit-btn--accent"
              onClick={startEditing}
            >
              Choose categories
            </button>
          </div>
        ) : (
          <div className="biz-profile-categories__selected">
            <div className="biz-profile-categories__selected-primary">
              <span className="biz-profile-categories__selected-badge">Primary</span>
              <span className="biz-profile-categories__selected-icon" aria-hidden>
                <primaryCategory.icon
                  className="biz-profile-categories__icon"
                  strokeWidth={1.75}
                />
              </span>
              <span className="biz-profile-categories__selected-label">{primaryCategory.label}</span>
            </div>

            {relatedCategories.length > 0 && (
              <div className="biz-profile-categories__selected-related-wrap">
                <p className="biz-profile-categories__selected-related-title">Also offers</p>
                <ul className="biz-profile-categories__selected-related">
                  {relatedCategories.map((category) => {
                    const Icon = category.icon
                    return (
                      <li key={category.id} className="biz-profile-categories__selected-chip">
                        <span className="biz-profile-categories__selected-chip-icon" aria-hidden>
                          <Icon className="biz-profile-categories__icon" strokeWidth={1.75} />
                        </span>
                        <span>{category.label}</span>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )}
          </div>
        )}

        {error && <p className="biz-profile-page__error mt-3">{error}</p>}
      </div>
    )
  }

  return (
    <div className="biz-profile-categories biz-profile-categories--editing">
      <div className="biz-profile-categories__toolbar">
        <p className="biz-profile-card__hint">
          Tap to select your primary category, then add up to {MAX_RELATED_CATEGORIES} related
          types. Double-tap a related card to make it primary.
        </p>
        <div className="biz-profile-categories__edit-actions">
          <button
            type="button"
            className="biz-profile-categories__edit-btn"
            onClick={cancelEditing}
          >
            Cancel
          </button>
          <button
            type="button"
            className="biz-profile-categories__edit-btn biz-profile-categories__edit-btn--accent"
            onClick={finishEditing}
          >
            Done
          </button>
        </div>
      </div>

      <div className="biz-profile-categories__grid" role="group" aria-label="Business categories">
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
              className={`biz-profile-categories__card ${
                isSelected ? 'biz-profile-categories__card--selected' : ''
              } ${isPrimary ? 'biz-profile-categories__card--primary' : ''}`}
              aria-pressed={isSelected}
              onClick={() => toggle(cat.id)}
              onDoubleClick={() => makePrimary(cat.id)}
            >
              {isPrimary && (
                <span className="biz-profile-categories__badge biz-profile-categories__badge--primary">
                  Primary
                </span>
              )}
              {isRelated && !isPrimary && (
                <span className="biz-profile-categories__badge">Related</span>
              )}
              <span className="biz-profile-categories__icon-wrap" aria-hidden>
                <Icon className="biz-profile-categories__icon" strokeWidth={1.75} />
              </span>
              <span className="biz-profile-categories__label">{cat.label}</span>
            </button>
          )
        })}
      </div>

      {primaryId && (
        <p className="biz-profile-categories__status">
          {relatedIds.length < MAX_RELATED_CATEGORIES
            ? `${relatedIds.length} of ${MAX_RELATED_CATEGORIES} related categories selected`
            : 'Maximum related categories selected'}
        </p>
      )}

      {error && <p className="biz-profile-page__error mt-3">{error}</p>}
    </div>
  )
}

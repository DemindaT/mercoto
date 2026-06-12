import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'

type Props = {
  open: boolean
  onClose: () => void
  onSave: (label: string) => void
  duplicateError?: string
}

const NAME_MAX = 80

export function CategoryEditorSheet({ open, onClose, onSave, duplicateError }: Props) {
  const [visible, setVisible] = useState(false)
  const [label, setLabel] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) {
      setVisible(false)
      document.documentElement.style.overflow = ''
      return
    }

    document.documentElement.style.overflow = 'hidden'
    setLabel('')
    setError('')
    const frame = requestAnimationFrame(() => setVisible(true))
    return () => {
      cancelAnimationFrame(frame)
      document.documentElement.style.overflow = ''
    }
  }, [open])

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

  useEffect(() => {
    if (duplicateError) setError(duplicateError)
  }, [duplicateError])

  if (!open) return null

  const canSave = label.trim().length > 0

  const handleSave = () => {
    const trimmed = label.trim()
    if (!trimmed) return
    setError('')
    onSave(trimmed)
  }

  return createPortal(
    <div
      className={`biz-service-sheet biz-service-sheet--compact ${visible ? 'biz-service-sheet--visible' : ''}`}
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
        className="biz-service-sheet__panel biz-service-sheet__panel--compact"
        role="dialog"
        aria-modal="true"
        aria-labelledby="category-sheet-title"
      >
        <header className="biz-service-sheet__head">
          <div className="biz-service-sheet__head-inner">
            <button type="button" className="biz-service-sheet__close" onClick={onClose} aria-label="Close">
              <X className="h-6 w-6" />
            </button>
            <h2 id="category-sheet-title" className="biz-service-sheet__title">
              New category
            </h2>
            <button
              type="button"
              className="biz-service-sheet__save"
              onClick={handleSave}
              disabled={!canSave}
            >
              Save
            </button>
          </div>
        </header>

        <div className="biz-service-sheet__body">
          <div className="biz-service-sheet__content">
            <section className="biz-service-sheet__section">
              <div className="biz-service-sheet__field">
                <div className="biz-service-sheet__label-row">
                  <label htmlFor="cat-name">Category name</label>
                  <span className="biz-service-sheet__count">
                    {label.length}/{NAME_MAX}
                  </span>
                </div>
                <input
                  id="cat-name"
                  className="biz-service-sheet__input"
                  value={label}
                  maxLength={NAME_MAX}
                  onChange={(e) => {
                    setLabel(e.target.value)
                    if (error) setError('')
                  }}
                  placeholder="e.g. Body work"
                  autoFocus
                />
                {error ? <p className="biz-service-sheet__field-error">{error}</p> : null}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}

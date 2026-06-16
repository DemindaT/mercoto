import { useCallback, useEffect, useState, type ChangeEvent, type DragEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useRequireAuth } from '../../hooks/useRequireAuth'
import { ProgressSteps } from '../../components/sell-parts/ProgressSteps'
import { SellPartsLayout } from '../../components/sell-parts/SellPartsLayout'
import {
  CONDITION_LABELS,
  PART_CATEGORIES,
  type PartCategory,
  type PartCondition,
} from '../../data/sellParts'
import { ProvinceCitySelect } from '../../components/sell-parts/ProvinceCitySelect'
import { formatLocationLabel } from '../../data/sriLankaLocations'
import { useSellParts } from '../../context/SellPartsContext'
import {
  isStoreProfileComplete,
  validateDetailsStep,
  validateMediaStep,
  type FieldErrors,
} from '../../lib/sellPartsValidation'
import { formatPrice } from '../../data/catalog'
import { useApp } from '../../context/AppContext'
import {
  deleteCloudMedia,
  filterCloudMediaUrls,
  isCloudMediaUrl,
  uploadListingPhoto,
} from '../../lib/cloudMedia'

export function SellPartsCreatePage() {
  const navigate = useNavigate()
  const { ready } = useRequireAuth('/sell-parts/create')
  const { user } = useApp()
  const {
    draft,
    updateDraft,
    sellerType,
    storeProfile,
    editingListingId,
    saveListingEdits,
    cancelEditListing,
  } = useSellParts()
  const [step, setStep] = useState<0 | 1 | 2>(0)
  const [saving, setSaving] = useState(false)
  const isEditing = Boolean(editingListingId)

  useEffect(() => {
    if (!ready) return
    if (!isEditing && sellerType === 'store' && !isStoreProfileComplete(storeProfile)) {
      navigate('/sell-parts/store-setup', { replace: true })
    }
  }, [ready, isEditing, sellerType, storeProfile, navigate])
  const [errors, setErrors] = useState<FieldErrors>({})
  const [dragOver, setDragOver] = useState(false)

  const addFiles = useCallback(
    (files: FileList | null) => {
      if (!files?.length || !user?.id) return
      const images = Array.from(files).filter((f) => f.type.startsWith('image/'))
      if (images.length === 0) return

      void (async () => {
        setSaving(true)
        try {
          const uploaded: string[] = []
          for (const file of images) {
            uploaded.push(await uploadListingPhoto(file, user.id))
          }
          updateDraft({
            imagePreviews: filterCloudMediaUrls(
              [...draft.imagePreviews, ...uploaded].slice(0, 8),
            ),
          })
        } catch (err) {
          console.error('[SellPartsCreatePage] image upload failed', err)
        } finally {
          setSaving(false)
        }
      })()
    },
    [draft.imagePreviews, updateDraft, user?.id],
  )

  const onFileInput = (e: ChangeEvent<HTMLInputElement>) => {
    addFiles(e.target.files)
    e.target.value = ''
  }

  const onDrop = (e: DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    addFiles(e.dataTransfer.files)
  }

  const removeImage = (url: string) => {
    void (async () => {
      if (isCloudMediaUrl(url)) {
        try {
          await deleteCloudMedia(url)
        } catch (err) {
          console.error('[SellPartsCreatePage] image delete failed', err)
        }
      }
      updateDraft({ imagePreviews: draft.imagePreviews.filter((u) => u !== url) })
    })()
  }

  const nextFromDetails = () => {
    const errs = validateDetailsStep(draft)
    setErrors(errs)
    if (Object.keys(errs).length > 0) return
    setStep(1)
  }

  const nextFromMedia = () => {
    const errs = validateMediaStep(draft)
    setErrors(errs)
    if (Object.keys(errs).length > 0) return
    setStep(2)
  }

  const goCheckout = () => {
    navigate('/sell-parts/checkout')
  }

  const saveEdits = async () => {
    const detailErrs = validateDetailsStep(draft)
    const mediaErrs = validateMediaStep(draft)
    const errs = { ...detailErrs, ...mediaErrs }
    setErrors(errs)
    if (Object.keys(errs).length > 0) {
      if (detailErrs.category || detailErrs.title || detailErrs.description || detailErrs.price || detailErrs.province || detailErrs.city) {
        setStep(0)
      } else if (mediaErrs.images) {
        setStep(1)
      }
      return
    }
    setSaving(true)
    try {
      await saveListingEdits()
      navigate('/dashboard/my-listings', { state: { updated: true } })
    } finally {
      setSaving(false)
    }
  }

  const categoryLabel = PART_CATEGORIES.find((c) => c.id === draft.category)?.label

  if (!ready) {
    return (
      <SellPartsLayout>
        <div className="flex min-h-[40vh] items-center justify-center">
          <p className="sp-body">Loading…</p>
        </div>
      </SellPartsLayout>
    )
  }

  return (
    <SellPartsLayout>
      <div className="mx-auto max-w-2xl">
        <Link
          to={isEditing ? '/dashboard/my-listings' : '/sell-parts/welcome'}
          className="sp-micro font-semibold hover:text-black"
          onClick={(e) => {
            if (isEditing) {
              e.preventDefault()
              cancelEditListing()
              navigate('/dashboard/my-listings')
            }
          }}
        >
          ← Back
        </Link>
        <h1 className="sp-heading sp-heading--lg mt-4">
          {isEditing ? 'Edit listing' : 'Create your listing'}
        </h1>
        <p className="sp-micro mt-1 capitalize">
          {sellerType === 'store' ? 'Store / company' : 'Individual seller'}
        </p>

        <ProgressSteps current={step} />

        {step === 0 && (
          <div className="sp-card p-6 sm:p-8">
            <h2 className="sp-heading sp-heading--md">Part details</h2>

            <p className="sp-micro mt-4 font-semibold text-[#333]">Category</p>
            <div className="sp-category-grid mt-2">
              {PART_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`sp-chip ${draft.category === cat.id ? 'sp-chip--active' : ''}`}
                  onClick={() => {
                    updateDraft({ category: cat.id as PartCategory })
                    setErrors((e) => ({ ...e, category: undefined }))
                  }}
                >
                  {cat.label}
                </button>
              ))}
            </div>
            {errors.category && <p className="sp-field__error mt-1">{errors.category}</p>}

            <p className="sp-micro mt-6 font-semibold text-[#333]">Condition</p>
            <div className="sp-segment mt-2">
              {(['new', 'recondition'] as PartCondition[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`sp-segment__btn ${draft.condition === c ? 'sp-segment__btn--active' : ''}`}
                  onClick={() => updateDraft({ condition: c })}
                >
                  {CONDITION_LABELS[c]}
                </button>
              ))}
            </div>

            <div className={`sp-field ${errors.title ? 'sp-field--error' : ''}`}>
              <input
                id="title"
                className="sp-field__input"
                placeholder=" "
                value={draft.title}
                onChange={(e) => {
                  updateDraft({ title: e.target.value })
                  if (errors.title) setErrors((x) => ({ ...x, title: undefined }))
                }}
              />
              <label htmlFor="title" className="sp-field__label">
                Part title
              </label>
              {errors.title && <p className="sp-field__error">{errors.title}</p>}
            </div>

            <div className={`sp-field ${errors.description ? 'sp-field--error' : ''}`}>
              <textarea
                id="description"
                className="sp-field__textarea"
                placeholder=" "
                value={draft.description}
                onChange={(e) => {
                  updateDraft({ description: e.target.value })
                  if (errors.description) setErrors((x) => ({ ...x, description: undefined }))
                }}
              />
              <label htmlFor="description" className="sp-field__label">
                Description
              </label>
              {errors.description && <p className="sp-field__error">{errors.description}</p>}
            </div>

            <div className={`sp-static-field ${errors.price ? 'sp-static-field--error' : ''}`}>
              <label htmlFor="price" className="sp-static-field__label">
                Price
              </label>
              <div className="sp-price-wrap">
                <span className="sp-price-wrap__prefix">LKR</span>
                <input
                  id="price"
                  className="sp-static-field__input sp-price-wrap__input"
                  placeholder="0"
                  inputMode="decimal"
                  value={draft.price}
                  onChange={(e) => {
                    updateDraft({ price: e.target.value })
                    if (errors.price) setErrors((x) => ({ ...x, price: undefined }))
                  }}
                />
              </div>
              {errors.price && <p className="sp-field__error">{errors.price}</p>}
            </div>

            <ProvinceCitySelect
              province={draft.province}
              city={draft.city}
              provinceError={errors.province}
              cityError={errors.city}
              onProvinceChange={(p) => {
                updateDraft({ province: p, city: '' })
                setErrors((x) => ({ ...x, province: undefined, city: undefined }))
              }}
              onCityChange={(c) => {
                updateDraft({ city: c })
                if (errors.city) setErrors((x) => ({ ...x, city: undefined }))
              }}
            />

            <button type="button" className="sp-btn-primary mt-8 w-full" onClick={nextFromDetails}>
              Continue to media
            </button>
          </div>
        )}

        {step === 1 && (
          <div className="sp-card p-6 sm:p-8">
            <h2 className="sp-heading sp-heading--md">Photos</h2>
            <p className="sp-body mt-2">Add clear images — buyers decide in seconds.</p>

            <div
              className={`sp-upload-zone mt-6 ${dragOver ? 'sp-upload-zone--drag' : ''}`}
              onDragOver={(e) => {
                e.preventDefault()
                setDragOver(true)
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={onDrop}
              onClick={() => document.getElementById('sp-file-input')?.click()}
              onKeyDown={(e) => {
                if (e.key === 'Enter') document.getElementById('sp-file-input')?.click()
              }}
              role="button"
              tabIndex={0}
            >
              <p className="font-semibold text-[#111]">Drag & drop images here</p>
              <p className="sp-micro mt-1">or click to browse · up to 8 photos</p>
              <input
                id="sp-file-input"
                type="file"
                accept="image/*"
                multiple
                className="sr-only"
                onChange={onFileInput}
              />
            </div>
            {errors.images && <p className="sp-field__error mt-2">{errors.images}</p>}

            {draft.imagePreviews.length > 0 && (
              <div className="sp-thumb-grid">
                {draft.imagePreviews.map((url) => (
                  <div key={url} className="sp-thumb">
                    <img alt="" src={url} />
                    <button
                      type="button"
                      className="absolute right-1 top-1 rounded-full bg-black/70 px-2 py-0.5 text-xs text-white"
                      onClick={(e) => {
                        e.stopPropagation()
                        removeImage(url)
                      }}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-8 flex gap-3">
              <button type="button" className="sp-btn-outline flex-1" onClick={() => setStep(0)}>
                Back
              </button>
              <button type="button" className="sp-btn-primary flex-1" onClick={nextFromMedia}>
                Preview listing
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="sp-card overflow-hidden">
            {draft.imagePreviews[0] && (
              <img
                alt=""
                className="aspect-[16/9] w-full object-cover"
                src={draft.imagePreviews[0]}
              />
            )}
            <div className="p-6 sm:p-8">
              <span className="sp-micro font-semibold uppercase">{categoryLabel}</span>
              <h2 className="sp-heading sp-heading--md mt-1">{draft.title || 'Untitled part'}</h2>
              <p className="mt-2 text-xl font-bold text-black">
                {formatPrice(Number.parseFloat(draft.price.replace(/,/g, '')) || 0)}
              </p>
              <p className="sp-body mt-3">{draft.description}</p>
              <p className="sp-micro mt-2">
                {CONDITION_LABELS[draft.condition]} ·{' '}
                {formatLocationLabel(draft.province, draft.city)}
              </p>
              <div className="mt-8 flex gap-3">
                <button type="button" className="sp-btn-outline flex-1" onClick={() => setStep(1)}>
                  Back
                </button>
                {isEditing ? (
                  <button
                    type="button"
                    className={`sp-btn-primary flex-1 ${saving ? 'sp-btn-primary--loading' : ''}`}
                    disabled={saving}
                    onClick={saveEdits}
                  >
                    Save changes
                  </button>
                ) : (
                  <button type="button" className="sp-btn-primary flex-1" onClick={goCheckout}>
                    Proceed to checkout
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </SellPartsLayout>
  )
}

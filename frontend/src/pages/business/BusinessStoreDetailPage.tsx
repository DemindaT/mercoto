import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Clock, ImageIcon, LayoutGrid, MapPin, Store } from 'lucide-react'
import { api, ApiError } from '../../api/client'
import { useBusinessTenantGuard } from '../../hooks/useBusinessTenantGuard'
import { LoadingScreen } from '../../components/ui/LoadingScreen'
import { OpeningHoursSelector } from '../../components/business/OpeningHoursSelector'
import { BusinessProfileCategoryGrid } from '../../components/business/profile/BusinessProfileCategoryGrid'
import { BusinessProfilePhotoGallery } from '../../components/business/profile/BusinessProfilePhotoGallery'
import { BusinessProfileLogoUpload } from '../../components/business/profile/BusinessProfileLogoUpload'
import { BUSINESS_DASHBOARD_PATH } from '../../data/business'
import { useBusinessSetup } from '../../context/BusinessSetupContext'
import {
  EMPTY_BUSINESS_SETUP,
  normalizeBusinessSetupDraft,
  type BusinessSetupDraft,
} from '../../data/businessSetup'
import { formatOpeningHoursNote, normalizeWeeklyOpeningHours } from '../../data/openingHours'
import { useToast } from '../../components/ui/ToastProvider'
import '../../business/business-profile.css'

export function BusinessStoreDetailPage() {
  const { storeId } = useParams<{ storeId: string }>()
  const { profile: setupProfile, saveProfile } = useBusinessSetup()
  const { checking: checkingAccess, allowed: hasAccess } = useBusinessTenantGuard(storeId)
  const toast = useToast()
  const [form, setForm] = useState<BusinessSetupDraft>(EMPTY_BUSINESS_SETUP)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [categoryError, setCategoryError] = useState('')

  useEffect(() => {
    if (!storeId || !hasAccess) return

    setForm(normalizeBusinessSetupDraft(EMPTY_BUSINESS_SETUP))

    let cancelled = false

    const loadStore = async () => {
      setLoading(true)

      try {
        const remote = await api.business.getProfile(storeId)
        if (cancelled) return

        const localBase =
          setupProfile?.id === storeId
            ? normalizeBusinessSetupDraft(setupProfile)
            : normalizeBusinessSetupDraft(EMPTY_BUSINESS_SETUP)

        setForm(
          normalizeBusinessSetupDraft({
            ...localBase,
            businessName: remote.name || localBase.businessName,
            phone: remote.phone || localBase.phone,
            address: remote.address || localBase.address,
            city: remote.city || localBase.city,
            district: remote.district || localBase.district,
            googleMapsUrl: remote.googleMapsUrl ?? localBase.googleMapsUrl,
            website: remote.website || localBase.website,
            primaryCategoryId: remote.primaryCategoryId || localBase.primaryCategoryId,
            relatedCategoryIds: remote.relatedCategoryIds?.length
              ? remote.relatedCategoryIds
              : localBase.relatedCategoryIds,
            serviceCenterPhotoUrls: remote.photoUrls?.length
              ? remote.photoUrls
              : localBase.serviceCenterPhotoUrls,
            logoUrl: remote.logoUrl || localBase.logoUrl,
            openingHours: normalizeWeeklyOpeningHours(remote.openingHours),
          }),
        )
      } catch (err) {
        console.error('[BusinessStoreDetailPage] Failed to load store:', err)
        if (!cancelled) {
          if (err instanceof ApiError && err.status === 403) {
            toast.error('Access denied', {
              message: 'You do not have permission to view this store.',
            })
          } else {
            toast.error('Could not load store details', {
              message: err instanceof Error ? err.message : 'Please try again.',
            })
          }
          setForm(normalizeBusinessSetupDraft(EMPTY_BUSINESS_SETUP))
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void loadStore()
    return () => {
      cancelled = true
    }
  }, [storeId, setupProfile, hasAccess])

  const patch = (next: Partial<BusinessSetupDraft>) => {
    setForm((prev) => ({ ...prev, ...next }))
    if (next.primaryCategoryId !== undefined || next.relatedCategoryIds !== undefined) {
      setCategoryError('')
    }
  }

  const handleSave = async () => {
    if (!storeId) return

    if (!form.businessName.trim()) {
      toast.error('Business name is required', {
        message: 'Add a name under Business details before saving.',
      })
      return
    }
    if (!form.primaryCategoryId) {
      setCategoryError('Choose your primary business category.')
      toast.error('Select a primary category', {
        message: 'Pick your main service category in the Categories section.',
      })
      return
    }

    setSaving(true)
    try {
      await saveProfile(form, storeId)
      toast.success('Store saved', {
        message: 'Your store profile has been updated.',
      })
    } catch (err) {
      console.error('[BusinessStoreDetailPage] Save failed:', err)
      toast.error('Could not save store', {
        message: err instanceof Error ? err.message : 'Please try again.',
      })
    } finally {
      setSaving(false)
    }
  }

  if (!storeId) {
    return (
      <div className="biz-profile-page">
        <div className="biz-profile-page__inner">
          <p className="biz-profile-page__error">Store not found.</p>
          <Link to={`${BUSINESS_DASHBOARD_PATH}/stores`} className="biz-stores-back">
            <ArrowLeft size={16} aria-hidden />
            Back to stores
          </Link>
        </div>
      </div>
    )
  }

  if (checkingAccess || !hasAccess) {
    return (
      <LoadingScreen variant="business" />
    )
  }

  return (
    <div className="biz-profile-page">
      <div className="biz-profile-page__mesh" aria-hidden />

      <div className="biz-profile-page__inner">
        <Link to={`${BUSINESS_DASHBOARD_PATH}/stores`} className="biz-stores-back">
          <ArrowLeft size={16} aria-hidden />
          Stores
        </Link>

        <header className="biz-profile-page__head">
          <div className="biz-profile-page__head-copy">
            <p className="biz-profile-page__eyebrow">Store profile</p>
            <h1 className="business-page-title">
              {loading ? 'Loading store…' : form.businessName || 'Untitled store'}
            </h1>
          </div>
          <button
            type="button"
            className="biz-btn biz-btn--accent biz-profile-page__save"
            onClick={handleSave}
            disabled={saving || loading}
          >
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        </header>

        {!loading && (
          <>
            <div className="biz-profile-page__layout">
              <div className="biz-profile-page__stack">
                <section className="biz-profile-card">
                  <div className="biz-profile-card__head">
                    <span className="biz-profile-card__icon" aria-hidden>
                      <Store size={18} />
                    </span>
                    <div>
                      <h2 className="biz-profile-card__title">Business details</h2>
                      <p className="biz-profile-card__subtitle">Name, website, and phone</p>
                    </div>
                  </div>
                  <div className="biz-profile-card__fields">
                    <div className="biz-field">
                      <label htmlFor="bp-name">Business name</label>
                      <input
                        id="bp-name"
                        type="text"
                        value={form.businessName}
                        onChange={(e) => patch({ businessName: e.target.value })}
                      />
                    </div>
                    <div className="biz-field">
                      <label htmlFor="bp-website">Website (optional)</label>
                      <input
                        id="bp-website"
                        type="url"
                        placeholder="www.yourgarage.com"
                        value={form.website}
                        onChange={(e) => patch({ website: e.target.value })}
                      />
                    </div>
                    <div className="biz-field">
                      <label htmlFor="bp-phone">Business phone</label>
                      <input
                        id="bp-phone"
                        type="tel"
                        placeholder="+94 77 000 0000"
                        value={form.phone}
                        onChange={(e) => patch({ phone: e.target.value })}
                      />
                    </div>
                  </div>
                </section>

                <section className="biz-profile-card">
                  <div className="biz-profile-card__head">
                    <span className="biz-profile-card__icon" aria-hidden>
                      <MapPin size={18} />
                    </span>
                    <div>
                      <h2 className="biz-profile-card__title">Location</h2>
                      <p className="biz-profile-card__subtitle">Where clients can find you</p>
                    </div>
                  </div>
                  <div className="biz-profile-card__fields">
                    <div className="biz-field">
                      <label htmlFor="bp-address">Street address</label>
                      <input
                        id="bp-address"
                        type="text"
                        value={form.address}
                        onChange={(e) => patch({ address: e.target.value })}
                      />
                    </div>
                    <div className="biz-profile-card__row">
                      <div className="biz-field">
                        <label htmlFor="bp-city">City</label>
                        <input
                          id="bp-city"
                          type="text"
                          value={form.city}
                          onChange={(e) => patch({ city: e.target.value })}
                        />
                      </div>
                      <div className="biz-field">
                        <label htmlFor="bp-district">District</label>
                        <input
                          id="bp-district"
                          type="text"
                          value={form.district}
                          onChange={(e) => patch({ district: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="biz-field">
                      <label htmlFor="bp-maps">Google Maps link (optional)</label>
                      <input
                        id="bp-maps"
                        type="url"
                        placeholder="https://maps.google.com/..."
                        value={form.googleMapsUrl}
                        onChange={(e) => patch({ googleMapsUrl: e.target.value })}
                      />
                    </div>
                  </div>
                </section>
              </div>

              <section className="biz-profile-card biz-profile-card--hours">
                <div className="biz-profile-card__head">
                  <span
                    className="biz-profile-card__icon biz-profile-card__icon--accent"
                    aria-hidden
                  >
                    <Clock size={18} />
                  </span>
                  <div>
                    <h2 className="biz-profile-card__title">Opening hours</h2>
                    <p className="biz-profile-card__subtitle">Shown on your public profile</p>
                  </div>
                </div>
                <div className="biz-profile-card__hours-body">
                  <OpeningHoursSelector
                    variant="profile"
                    value={form.openingHours}
                    onChange={(openingHours) =>
                      patch({
                        openingHours,
                        openingHoursNote: formatOpeningHoursNote(openingHours),
                      })
                    }
                  />
                </div>
              </section>
            </div>

            <section className="biz-profile-card biz-profile-card--wide">
              <div className="biz-profile-card__head">
                <span className="biz-profile-card__icon" aria-hidden>
                  <ImageIcon size={18} />
                </span>
                <div>
                  <h2 className="biz-profile-card__title">Brand & photos</h2>
                  <p className="biz-profile-card__subtitle">
                    Upload your business logo and service center photos separately.
                  </p>
                </div>
              </div>

              <div className="biz-profile-media">
                <div className="biz-profile-media__logo">
                  <div className="biz-profile-media__label">
                    <h3>Business logo</h3>
                    <p>Shown on quotations, invoices, and your public profile.</p>
                  </div>
                  <BusinessProfileLogoUpload
                    businessId={storeId}
                    logoUrl={form.logoUrl}
                    onChange={(logoUrl) => patch({ logoUrl })}
                  />
                </div>

                <div className="biz-profile-media__photos">
                  <div className="biz-profile-media__label">
                    <h3>Service center photos</h3>
                    <p>The first photo is your cover image — add clear exterior or interior shots.</p>
                  </div>
                  <BusinessProfilePhotoGallery
                    businessId={storeId}
                    photoUrls={form.serviceCenterPhotoUrls}
                    onChange={(serviceCenterPhotoUrls) => patch({ serviceCenterPhotoUrls })}
                  />
                </div>
              </div>
            </section>

            <section className="biz-profile-card biz-profile-card--wide">
              <div className="biz-profile-card__head">
                <span className="biz-profile-card__icon" aria-hidden>
                  <LayoutGrid size={18} />
                </span>
                <div>
                  <h2 className="biz-profile-card__title">Categories</h2>
                  <p className="biz-profile-card__subtitle">
                    Choose your primary service and up to three related categories.
                  </p>
                </div>
              </div>
              <BusinessProfileCategoryGrid
                primaryId={form.primaryCategoryId}
                relatedIds={form.relatedCategoryIds}
                error={categoryError}
                onChange={(primaryCategoryId, relatedCategoryIds) =>
                  patch({ primaryCategoryId, relatedCategoryIds })
                }
              />
            </section>
          </>
        )}
      </div>
    </div>
  )
}

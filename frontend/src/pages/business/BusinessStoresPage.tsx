import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight, MapPin, Phone, Store } from 'lucide-react'
import { api, type BusinessAccountDetail } from '../../api/client'
import { BUSINESS_DASHBOARD_PATH } from '../../data/business'
import { useBusinessSetup } from '../../context/BusinessSetupContext'
import { LoadingScreen } from '../../components/ui/LoadingScreen'
import '../../business/business-profile.css'

function formatStoreAddress(store: BusinessAccountDetail): string {
  const parts = [store.address, store.city, store.district].filter((part) => part?.trim())
  return parts.join(', ') || 'No address yet'
}

function storeInitial(name: string): string {
  const trimmed = name.trim()
  return trimmed ? trimmed.charAt(0).toUpperCase() : 'S'
}

export function BusinessStoresPage() {
  const { profile: setupProfile } = useBusinessSetup()
  const [stores, setStores] = useState<BusinessAccountDetail[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    const loadStores = async () => {
      setLoading(true)
      setError('')
      try {
        const owned = await api.business.my()
        if (!cancelled) setStores(owned)
      } catch (err) {
        console.error('[BusinessStoresPage] Failed to load stores:', err)
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Could not load your stores.')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void loadStores()
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div className="biz-profile-page biz-stores-page">
      <div className="biz-profile-page__mesh" aria-hidden />

      <div className="biz-profile-page__inner">
        <header className="biz-profile-page__head">
          <div className="biz-profile-page__head-copy">
            <p className="biz-profile-page__eyebrow">Workspace</p>
            <h1 className="business-page-title">Stores</h1>
          </div>
        </header>

        {error && <p className="biz-profile-page__error">{error}</p>}

        {loading ? (
          <LoadingScreen variant="business" inline fullScreen={false} />
        ) : stores.length === 0 ? (
          <div className="biz-stores-page__empty">
            <Store size={28} aria-hidden />
            <p>No stores yet</p>
            <span>Complete business setup to create your first store profile.</span>
          </div>
        ) : (
          <div className="biz-stores-grid">
            {stores.map((store) => {
              const localProfile = setupProfile?.id === store.id ? setupProfile : null
              const photos = store.photoUrls?.length
                ? store.photoUrls
                : (localProfile?.serviceCenterPhotoUrls ?? [])
              const coverPhoto = photos[0]
              const photoCount = photos.length

              return (
                <Link
                  key={store.id}
                  to={`${BUSINESS_DASHBOARD_PATH}/stores/${store.id}`}
                  className="biz-store-card"
                >
                  <div className="biz-store-card__media">
                    {coverPhoto ? (
                      <img
                        src={coverPhoto}
                        alt=""
                        className="biz-store-card__cover"
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none'
                        }}
                      />
                    ) : (
                      <div className="biz-store-card__cover-fallback" aria-hidden>
                        {storeInitial(store.name)}
                      </div>
                    )}
                    <span className="biz-store-card__role">{store.role}</span>
                  </div>

                  <div className="biz-store-card__body">
                    <h2 className="biz-store-card__name">{store.name || 'Untitled store'}</h2>

                    <p className="biz-store-card__meta">
                      <MapPin size={14} aria-hidden />
                      <span>{formatStoreAddress(store)}</span>
                    </p>

                    {store.phone?.trim() && (
                      <p className="biz-store-card__meta">
                        <Phone size={14} aria-hidden />
                        <span>{store.phone}</span>
                      </p>
                    )}

                    <div className="biz-store-card__footer">
                      <span className="biz-store-card__stat">
                        {photoCount > 0 ? `${photoCount} photos` : 'Add photos'}
                      </span>
                      <span className="biz-store-card__cta">
                        Manage store
                        <ChevronRight size={16} aria-hidden />
                      </span>
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

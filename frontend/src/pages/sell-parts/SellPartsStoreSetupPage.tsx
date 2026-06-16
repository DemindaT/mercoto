import { useEffect, useState, type ChangeEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useRequireAuth } from '../../hooks/useRequireAuth'
import { ProvinceCitySelect } from '../../components/sell-parts/ProvinceCitySelect'
import { SellPartsLayout } from '../../components/sell-parts/SellPartsLayout'
import { useSellParts } from '../../context/SellPartsContext'
import {
  isStoreProfileComplete,
  validateStoreProfile,
  type StoreFieldErrors,
} from '../../lib/sellPartsValidation'
import { useApp } from '../../context/AppContext'
import { isCloudMediaUrl, uploadStoreLogo } from '../../lib/cloudMedia'

export function SellPartsStoreSetupPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const editStore = Boolean((location.state as { editStore?: boolean } | null)?.editStore)
  const { ready } = useRequireAuth('/sell-parts/store-setup')
  const { user } = useApp()
  const { saveStoreProfile, setSellerType, storeProfile } = useSellParts()
  const isEditing = editStore || isStoreProfileComplete(storeProfile)

  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [logoPreview, setLogoPreview] = useState('')
  const [province, setProvince] = useState('')
  const [city, setCity] = useState('')
  const [googleMapsUrl, setGoogleMapsUrl] = useState('')
  const [errors, setErrors] = useState<StoreFieldErrors>({})
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!ready) return
    setSellerType('store')
  }, [setSellerType, ready])

  useEffect(() => {
    if (!ready || !storeProfile) return
    setName(storeProfile.name)
    setPhone(storeProfile.phone)
    setLogoPreview(
      storeProfile.logoUrl && isCloudMediaUrl(storeProfile.logoUrl) ? storeProfile.logoUrl : '',
    )
    setProvince(storeProfile.province)
    setCity(storeProfile.city)
    setGoogleMapsUrl(storeProfile.googleMapsUrl)
  }, [ready, storeProfile])

  useEffect(() => {
    if (!ready || editStore) return
    if (isStoreProfileComplete(storeProfile)) {
      navigate('/sell-parts/create', { replace: true })
    }
  }, [ready, editStore, storeProfile, navigate])

  const onLogo = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file?.type.startsWith('image/') || !user?.id) return

    void (async () => {
      setLoading(true)
      try {
        const url = await uploadStoreLogo(file, user.id)
        setLogoPreview(url)
        setErrors((x) => ({ ...x, logo: undefined }))
      } catch (err) {
        console.error('[SellPartsStoreSetupPage] logo upload failed', err)
        setErrors((x) => ({ ...x, logo: 'Logo upload failed. Try again.' }))
      } finally {
        setLoading(false)
      }
    })()
  }

  const submit = async () => {
    const fieldErrors = validateStoreProfile({
      name,
      phone,
      logoUrl: logoPreview,
      province,
      city,
      googleMapsUrl,
    })
    setErrors(fieldErrors)
    if (Object.keys(fieldErrors).length > 0) return

    setLoading(true)
    await new Promise((r) => setTimeout(r, 800))
    saveStoreProfile({
      name: name.trim(),
      phone: phone.trim(),
      logoUrl: logoPreview,
      province,
      city,
      googleMapsUrl: googleMapsUrl.trim(),
    })
    setLoading(false)
    navigate(editStore ? '/dashboard/my-listings' : '/sell-parts/create', {
      state: editStore ? { storeUpdated: true } : undefined,
    })
  }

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
      <div className="mx-auto max-w-lg">
        <h1 className="sp-heading sp-heading--lg">
          {isEditing ? 'Edit your storefront' : 'Set up your storefront'}
        </h1>

        <div className="sp-card mt-8 p-6 sm:p-8">
          <div className="flex flex-col items-center">
            <p className="sp-micro font-semibold text-[#333]">Profile picture (optional)</p>
            <label
              htmlFor="store-logo"
              className="relative mt-2 flex h-24 w-24 cursor-pointer items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-[#d4d4d4] bg-[#fafafa] transition-all hover:border-black"
            >
              {logoPreview ? (
                <img alt="" className="h-full w-full object-cover" src={logoPreview} />
              ) : (
                <span className="sp-micro text-center px-2">Add photo</span>
              )}
              <input
                id="store-logo"
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={onLogo}
              />
            </label>
          </div>

          <div className={`sp-field mt-6 ${errors.name ? 'sp-field--error' : ''}`}>
            <input
              id="store-name"
              className="sp-field__input"
              placeholder=" "
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                if (errors.name) setErrors((x) => ({ ...x, name: undefined }))
              }}
            />
            <label htmlFor="store-name" className="sp-field__label">
              Store / company name
            </label>
            {errors.name && <p className="sp-field__error">{errors.name}</p>}
          </div>

          <div className={`sp-field ${errors.phone ? 'sp-field--error' : ''}`}>
            <input
              id="store-phone"
              className="sp-field__input"
              placeholder=" "
              type="tel"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value)
                if (errors.phone) setErrors((x) => ({ ...x, phone: undefined }))
              }}
            />
            <label htmlFor="store-phone" className="sp-field__label">
              Phone number
            </label>
            {errors.phone && <p className="sp-field__error">{errors.phone}</p>}
          </div>

          <ProvinceCitySelect
            province={province}
            city={city}
            provinceId="store-province"
            cityId="store-city"
            provinceError={errors.province}
            cityError={errors.city}
            onProvinceChange={(p) => {
              setProvince(p)
              if (errors.province) setErrors((x) => ({ ...x, province: undefined }))
            }}
            onCityChange={(c) => {
              setCity(c)
              if (errors.city) setErrors((x) => ({ ...x, city: undefined }))
            }}
          />

          <div className={`sp-static-field ${errors.googleMapsUrl ? 'sp-static-field--error' : ''}`}>
            <label htmlFor="store-maps" className="sp-static-field__label">
              Google Maps link
            </label>
            <input
              id="store-maps"
              className="sp-static-field__input"
              placeholder="https://maps.google.com/…"
              type="url"
              value={googleMapsUrl}
              onChange={(e) => {
                setGoogleMapsUrl(e.target.value)
                if (errors.googleMapsUrl) setErrors((x) => ({ ...x, googleMapsUrl: undefined }))
              }}
            />
            {errors.googleMapsUrl && <p className="sp-field__error">{errors.googleMapsUrl}</p>}
          </div>

          <button
            type="button"
            className={`sp-btn-primary mt-8 w-full ${loading ? 'sp-btn-primary--loading' : ''}`}
            disabled={loading}
            onClick={submit}
          >
            {isEditing ? 'Save store details' : 'Continue to ad creation'}
          </button>
          <button
            type="button"
            className="sp-btn-outline mt-3 w-full"
            onClick={() =>
              navigate(isEditing ? '/dashboard/my-listings' : '/sell-parts/welcome')
            }
          >
            Back
          </button>
        </div>
      </div>
    </SellPartsLayout>
  )
}

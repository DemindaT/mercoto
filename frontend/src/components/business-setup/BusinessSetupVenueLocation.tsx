import { useMemo } from 'react'
import type { BusinessSetupDraft } from '../../data/businessSetup'
import type { SetupStepErrors } from '../../data/businessSetup'
import { buildAddressQuery, getMapEmbedSrc } from '../../lib/businessSetupMaps'
import { BusinessSetupRegionSelect } from './BusinessSetupRegionSelect'

type Props = {
  draft: Pick<
    BusinessSetupDraft,
    'city' | 'district' | 'province' | 'googleMapsUrl'
  >
  errors: SetupStepErrors
  variant: 'physical' | 'mobile'
  onUpdate: (patch: Partial<BusinessSetupDraft>) => void
  onClearError: (key: keyof SetupStepErrors) => void
}

export function BusinessSetupVenueLocation({
  draft,
  errors,
  variant,
  onUpdate,
  onClearError,
}: Props) {
  const addressQuery = useMemo(
    () => buildAddressQuery(draft),
    [draft.province, draft.district, draft.city],
  )

  const embedSrc = useMemo(
    () => getMapEmbedSrc(draft.googleMapsUrl, addressQuery),
    [draft.googleMapsUrl, addressQuery],
  )

  const title =
    variant === 'physical'
      ? "Set your venue's physical location"
      : 'Set your base location'

  return (
    <div className="bs-setup__venue">
      <p className="bs-setup__eyebrow">Account setup</p>
      <h1 className="bs-setup__title">{title}</h1>

      <div className="bs-setup__venue-section">
        <h2 className="bs-setup__venue-heading">Business location</h2>

        <div
          className={`bs-setup__field ${errors.googleMapsUrl ? 'bs-setup__field--error' : ''}`}
        >
          <label htmlFor="bs-google-maps">Google Maps link</label>
          <input
            id="bs-google-maps"
            type="url"
            placeholder="https://maps.google.com/…"
            value={draft.googleMapsUrl}
            onChange={(e) => {
              onUpdate({ googleMapsUrl: e.target.value })
              onClearError('googleMapsUrl')
            }}
          />
          {errors.googleMapsUrl && <p className="bs-setup__error">{errors.googleMapsUrl}</p>}
          <p className="bs-setup__field-hint">
            Paste your Google Maps share link, then choose your province, district, and city.
          </p>
        </div>

        <BusinessSetupRegionSelect
          province={draft.province}
          district={draft.district}
          city={draft.city}
          provinceError={errors.province}
          districtError={errors.district}
          cityError={errors.city}
          onProvinceChange={(province) => {
            onUpdate({ province })
            onClearError('province')
          }}
          onDistrictChange={(district) => {
            onUpdate({ district })
            onClearError('district')
          }}
          onCityChange={(city) => {
            onUpdate({ city })
            onClearError('city')
          }}
        />

        <div className="bs-setup__map-wrap">
          <iframe
            title="Map preview"
            className="bs-setup__map-frame"
            src={embedSrc}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>
      </div>
    </div>
  )
}

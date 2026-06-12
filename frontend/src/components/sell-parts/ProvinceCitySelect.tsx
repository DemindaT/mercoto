import { useSriLankaLocations } from '../../hooks/useSriLankaLocations'
import { getCitiesForProvince, getProvinces } from '../../data/sriLankaLocations'

type Props = {
  province: string
  city: string
  onProvinceChange: (province: string) => void
  onCityChange: (city: string) => void
  provinceError?: string
  cityError?: string
  provinceId?: string
  cityId?: string
}

function LocationSelect({
  id,
  label,
  value,
  disabled,
  placeholder,
  options,
  onChange,
  error,
}: {
  id: string
  label: string
  value: string
  disabled?: boolean
  placeholder: string
  options: { value: string; label: string }[]
  onChange: (value: string) => void
  error?: string
}) {
  const filled = Boolean(value)

  return (
    <div className={`sp-location-field ${error ? 'sp-location-field--error' : ''}`}>
      <label htmlFor={id} className="sp-location-field__label">
        {label}
      </label>
      <div className={`sp-location-field__wrap ${filled ? 'sp-location-field__wrap--filled' : ''}`}>
        <select
          id={id}
          className="sp-location-field__select"
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
        >
          <option value="">{placeholder}</option>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <span className="sp-location-field__chevron" aria-hidden>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path
              d="M5 7.5L10 12.5L15 7.5"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </div>
      {error && <p className="sp-field__error">{error}</p>}
    </div>
  )
}

export function ProvinceCitySelect({
  province,
  city,
  onProvinceChange,
  onCityChange,
  provinceError,
  cityError,
  provinceId = 'sp-province',
  cityId = 'sp-city',
}: Props) {
  const { map, loading } = useSriLankaLocations()
  const provinces = getProvinces(map)
  const cities = province ? getCitiesForProvince(map, province) : []

  return (
    <div className="sp-location-grid">
      <LocationSelect
        id={provinceId}
        label="Province"
        value={province}
        disabled={loading}
        placeholder={loading ? 'Loading provinces…' : 'Select province'}
        options={provinces.map((p) => ({
          value: p,
          label: p.replace(/\s+Province$/, ''),
        }))}
        onChange={(p) => {
          onProvinceChange(p)
          onCityChange('')
        }}
        error={provinceError}
      />

      <LocationSelect
        id={cityId}
        label="City / town"
        value={city}
        disabled={loading || !province}
        placeholder={province ? 'Select city or town' : 'Choose a province first'}
        options={cities.map((c) => ({ value: c, label: c }))}
        onChange={onCityChange}
        error={cityError}
      />

      {loading && <p className="sp-micro sp-location-grid__hint">Updating Sri Lanka locations…</p>}
    </div>
  )
}

import { ChevronDown } from 'lucide-react'
import {
  getDistrictsForProvince,
  getProvinces,
  getTownsForDistrict,
} from '../../data/sriLankaLocations'
import { useSriLankaLocations } from '../../hooks/useSriLankaLocations'

type Props = {
  province: string
  district: string
  city: string
  onProvinceChange: (province: string) => void
  onDistrictChange: (district: string) => void
  onCityChange: (city: string) => void
  provinceError?: string
  districtError?: string
  cityError?: string
}

function SetupSelect({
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
  return (
    <div className={`bs-setup__field ${error ? 'bs-setup__field--error' : ''}`}>
      <label htmlFor={id}>{label}</label>
      <div className={`bs-setup__select-wrap ${disabled ? 'bs-setup__select-wrap--disabled' : ''}`}>
        <select
          id={id}
          value={value}
          disabled={disabled}
          className="bs-setup__select"
          onChange={(e) => onChange(e.target.value)}
        >
          <option value="">{placeholder}</option>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown className="bs-setup__select-chevron" strokeWidth={2} aria-hidden />
      </div>
      {error && <p className="bs-setup__error">{error}</p>}
    </div>
  )
}

export function BusinessSetupRegionSelect({
  province,
  district,
  city,
  onProvinceChange,
  onDistrictChange,
  onCityChange,
  provinceError,
  districtError,
  cityError,
}: Props) {
  const { map, loading } = useSriLankaLocations()
  const provinces = getProvinces(map)
  const districts = province ? getDistrictsForProvince(map, province) : []
  const towns = district ? getTownsForDistrict(district) : []

  return (
    <div className="bs-setup__region-grid">
      <SetupSelect
        id="bs-province"
        label="Province"
        value={province}
        disabled={loading}
        placeholder={loading ? 'Loading provinces…' : 'Select province'}
        options={provinces.map((p) => ({
          value: p,
          label: p.replace(/\s+Province$/, ''),
        }))}
        error={provinceError}
        onChange={(p) => {
          onProvinceChange(p)
          onDistrictChange('')
          onCityChange('')
        }}
      />

      <SetupSelect
        id="bs-district"
        label="District"
        value={district}
        disabled={loading || !province}
        placeholder={province ? 'Select district' : 'Select province first'}
        options={districts.map((d) => ({ value: d, label: d }))}
        error={districtError}
        onChange={(d) => {
          onDistrictChange(d)
          onCityChange('')
        }}
      />

      <SetupSelect
        id="bs-city"
        label="City"
        value={city}
        disabled={!district}
        placeholder={district ? 'Select city' : 'Select district first'}
        options={towns.map((t) => ({ value: t, label: t }))}
        error={cityError}
        onChange={onCityChange}
      />
    </div>
  )
}

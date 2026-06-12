import { getCitiesForProvince, getProvinces } from '../../data/sriLankaLocations'
import { useSriLankaLocations } from '../../hooks/useSriLankaLocations'

type Props = {
  province: string
  city: string
  onProvinceChange: (province: string) => void
  onCityChange: (city: string) => void
  provinceError?: string
  cityError?: string
}

export function BusinessSetupLocationFields({
  province,
  city,
  onProvinceChange,
  onCityChange,
  provinceError,
  cityError,
}: Props) {
  const { map, loading } = useSriLankaLocations()
  const provinces = getProvinces(map)
  const cities = province ? getCitiesForProvince(map, province) : []

  return (
    <>
      <div className={`bs-setup__field ${provinceError ? 'bs-setup__field--error' : ''}`}>
        <label htmlFor="bs-province">Province</label>
        <select
          id="bs-province"
          value={province}
          disabled={loading}
          onChange={(e) => {
            onProvinceChange(e.target.value)
            onCityChange('')
          }}
        >
          <option value="">{loading ? 'Loading provinces…' : 'Select province'}</option>
          {provinces.map((p) => (
            <option key={p} value={p}>
              {p.replace(/\s+Province$/, '')}
            </option>
          ))}
        </select>
        {provinceError && <p className="bs-setup__error">{provinceError}</p>}
      </div>

      <div className={`bs-setup__field ${cityError ? 'bs-setup__field--error' : ''}`}>
        <label htmlFor="bs-city">City / town</label>
        <select
          id="bs-city"
          value={city}
          disabled={loading || !province}
          onChange={(e) => onCityChange(e.target.value)}
        >
          <option value="">
            {province ? 'Select city or town' : 'Choose a province first'}
          </option>
          {cities.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        {cityError && <p className="bs-setup__error">{cityError}</p>}
      </div>
    </>
  )
}

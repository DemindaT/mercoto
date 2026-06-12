/** Sri Lanka provinces and districts (towns). Districts act as city/town selectors. */

export type SriLankaLocationMap = Record<string, string[]>

/** Official 9 provinces → districts (fallback when web fetch unavailable) */
export const SRI_LANKA_LOCATIONS_STATIC: SriLankaLocationMap = {
  'Western Province': ['Colombo', 'Gampaha', 'Kalutara'],
  'Central Province': ['Kandy', 'Matale', 'Nuwara Eliya'],
  'Southern Province': ['Galle', 'Matara', 'Hambantota'],
  'Northern Province': ['Jaffna', 'Kilinochchi', 'Mannar', 'Mullaitivu', 'Vavuniya'],
  'Eastern Province': ['Ampara', 'Batticaloa', 'Trincomalee'],
  'North Western Province': ['Kurunegala', 'Puttalam'],
  'North Central Province': ['Anuradhapura', 'Polonnaruwa'],
  'Uva Province': ['Badulla', 'Monaragala'],
  'Sabaragamuwa Province': ['Ratnapura', 'Kegalle'],
}

const CACHE_KEY = 'mercoto_sri_lanka_locations_v1'

/** Remote JSON — districts grouped by province (community dataset) */
const REMOTE_URL =
  'https://raw.githubusercontent.com/chanuka-deeplink/sri-lanka-locations/main/locations.json'

function normalizeProvinceName(name: string): string {
  const trimmed = name.trim()
  if (trimmed.endsWith(' Province')) return trimmed
  return `${trimmed} Province`
}

function parseRemotePayload(data: unknown): SriLankaLocationMap | null {
  if (!data || typeof data !== 'object') return null
  const record = data as Record<string, unknown>
  if (record.provinces && typeof record.provinces === 'object') {
    const out: SriLankaLocationMap = {}
    for (const [prov, cities] of Object.entries(record.provinces as Record<string, unknown>)) {
      if (Array.isArray(cities)) {
        out[normalizeProvinceName(prov)] = cities.filter((c) => typeof c === 'string') as string[]
      }
    }
    return Object.keys(out).length ? out : null
  }
  const out: SriLankaLocationMap = {}
  for (const [key, val] of Object.entries(record)) {
    if (Array.isArray(val)) {
      out[normalizeProvinceName(key)] = val.filter((c) => typeof c === 'string') as string[]
    }
  }
  return Object.keys(out).length ? out : null
}

/** Try to load locations from the web; falls back to static map */
export async function fetchSriLankaLocations(): Promise<SriLankaLocationMap> {
  const cached = readCachedLocations()
  if (cached) return cached

  try {
    const res = await fetch(REMOTE_URL, { signal: AbortSignal.timeout(8000) })
    if (res.ok) {
      const json: unknown = await res.json()
      const parsed = parseRemotePayload(json)
      if (parsed && Object.keys(parsed).length >= 5) {
        writeCachedLocations(parsed)
        return parsed
      }
    }
  } catch {
    /* use static */
  }

  try {
    const res = await fetch(
      'https://countriesnow.space/api/v0.1/countries/states/q?country=Sri%20Lanka',
      { signal: AbortSignal.timeout(8000) },
    )
    if (res.ok) {
      const body = (await res.json()) as {
        data?: { states?: { name: string }[] }
      }
      const states = body.data?.states ?? []
      const districts = states
        .map((s) => s.name)
        .filter((n) => n.includes('District') || !n.includes('Province'))
        .map((n) => n.replace(/\s+district$/i, '').replace(/\s+District$/, '').trim())

      if (districts.length >= 15) {
        const grouped: SriLankaLocationMap = { ...SRI_LANKA_LOCATIONS_STATIC }
        for (const d of districts) {
          const prov = inferProvinceForDistrict(d)
          if (!grouped[prov]) grouped[prov] = []
          if (!grouped[prov].includes(d)) grouped[prov].push(d)
        }
        writeCachedLocations(grouped)
        return grouped
      }
    }
  } catch {
    /* use static */
  }

  return SRI_LANKA_LOCATIONS_STATIC
}

function inferProvinceForDistrict(district: string): string {
  const map: Record<string, string> = {
    Colombo: 'Western Province',
    Gampaha: 'Western Province',
    Kalutara: 'Western Province',
    Kandy: 'Central Province',
    Matale: 'Central Province',
    'Nuwara Eliya': 'Central Province',
    Galle: 'Southern Province',
    Matara: 'Southern Province',
    Hambantota: 'Southern Province',
    Jaffna: 'Northern Province',
    Kilinochchi: 'Northern Province',
    Mannar: 'Northern Province',
    Mullaitivu: 'Northern Province',
    Vavuniya: 'Northern Province',
    Ampara: 'Eastern Province',
    Batticaloa: 'Eastern Province',
    Trincomalee: 'Eastern Province',
    Kurunegala: 'North Western Province',
    Puttalam: 'North Western Province',
    Anuradhapura: 'North Central Province',
    Polonnaruwa: 'North Central Province',
    Badulla: 'Uva Province',
    Monaragala: 'Uva Province',
    Ratnapura: 'Sabaragamuwa Province',
    Kegalle: 'Sabaragamuwa Province',
  }
  return map[district] ?? 'Western Province'
}

function readCachedLocations(): SriLankaLocationMap | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    if (!raw) return null
    return JSON.parse(raw) as SriLankaLocationMap
  } catch {
    return null
  }
}

function writeCachedLocations(map: SriLankaLocationMap) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(map))
  } catch {
    /* ignore */
  }
}

export function formatLocationLabel(province: string, city: string): string {
  if (!province && !city) return ''
  if (!province) return city
  if (!city) return province
  return `${city}, ${province.replace(/\s+Province$/, '')}`
}

export function getProvinces(map: SriLankaLocationMap): string[] {
  return Object.keys(map).sort((a, b) => a.localeCompare(b))
}

export function getCitiesForProvince(map: SriLankaLocationMap, province: string): string[] {
  return [...(map[province] ?? [])].sort((a, b) => a.localeCompare(b))
}

/** Districts within a province (administrative district level). */
export function getDistrictsForProvince(map: SriLankaLocationMap, province: string): string[] {
  return getCitiesForProvince(map, province)
}

/** Major towns / areas within a district for the third dropdown. */
export const SRI_LANKA_TOWNS_BY_DISTRICT: Record<string, string[]> = {
  Colombo: ['Colombo', 'Dehiwala-Mount Lavinia', 'Moratuwa', 'Battaramulla', 'Nugegoda', 'Maharagama'],
  Gampaha: ['Gampaha', 'Negombo', 'Ja-Ela', 'Wattala', 'Katunayake', 'Yakkala', 'Minuwangoda'],
  Kalutara: ['Kalutara', 'Panadura', 'Horana', 'Beruwala', 'Aluthgama'],
  Kandy: ['Kandy', 'Peradeniya', 'Katugastota', 'Gampola'],
  Matale: ['Matale', 'Dambulla', 'Sigiriya'],
  'Nuwara Eliya': ['Nuwara Eliya', 'Hatton', 'Ginigathena'],
  Galle: ['Galle', 'Hikkaduwa', 'Ambalangoda'],
  Matara: ['Matara', 'Weligama', 'Dikwella'],
  Hambantota: ['Hambantota', 'Tangalle', 'Tissamaharama'],
  Jaffna: ['Jaffna', 'Nallur', 'Chavakachcheri'],
  Kurunegala: ['Kurunegala', 'Polgahawela', 'Kuliyapitiya'],
  Puttalam: ['Puttalam', 'Chilaw', 'Anamaduwa'],
  Anuradhapura: ['Anuradhapura', 'Medawachchiya'],
  Polonnaruwa: ['Polonnaruwa', 'Hingurakgoda'],
  Badulla: ['Badulla', 'Bandarawela', 'Haputale'],
  Monaragala: ['Monaragala', 'Wellawaya', 'Bibile'],
  Ratnapura: ['Ratnapura', 'Balangoda', 'Embilipitiya'],
  Kegalle: ['Kegalle', 'Mawanella', 'Warakapola'],
  Ampara: ['Ampara', 'Kalmunai', 'Sainthamaruthu'],
  Batticaloa: ['Batticaloa', 'Kattankudy'],
  Trincomalee: ['Trincomalee', 'Kinniya'],
  Kilinochchi: ['Kilinochchi'],
  Mannar: ['Mannar'],
  Mullaitivu: ['Mullaitivu'],
  Vavuniya: ['Vavuniya'],
}

export function getTownsForDistrict(district: string): string[] {
  if (!district) return []
  const towns = SRI_LANKA_TOWNS_BY_DISTRICT[district]
  if (towns?.length) return [...towns].sort((a, b) => a.localeCompare(b))
  return [district]
}

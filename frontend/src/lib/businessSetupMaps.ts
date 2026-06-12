/** Helpers for business setup map preview & Google Maps URLs */

export function isValidHttpUrl(value: string): boolean {
  try {
    const u = new URL(value.trim())
    return u.protocol === 'http:' || u.protocol === 'https:'
  } catch {
    return false
  }
}

export function validateGoogleMapsUrl(value: string): string | undefined {
  const trimmed = value.trim()
  if (!trimmed) return 'Google Maps link is required'
  if (!isValidHttpUrl(trimmed)) return 'Enter a valid URL (https://…)'
  if (!/google\.com\/maps|maps\.app\.goo\.gl|goo\.gl\/maps/i.test(trimmed)) {
    return 'Paste a link from Google Maps'
  }
  return undefined
}

export function buildAddressQuery(parts: {
  city: string
  district: string
  province: string
}): string {
  return [parts.city, parts.district, parts.province, 'Sri Lanka'].filter(Boolean).join(', ')
}

/** Embed URL for map preview iframe (no API key). */
export function getMapEmbedSrc(googleMapsUrl: string, addressQuery: string): string {
  const url = googleMapsUrl.trim()
  if (url && isValidHttpUrl(url)) {
    if (url.includes('output=embed') || url.includes('/maps/embed')) return url
    if (/google\.com\/maps/i.test(url)) {
      return url.includes('?') ? `${url}&output=embed` : `${url}?output=embed`
    }
    if (/maps\.app\.goo\.gl|goo\.gl\/maps/i.test(url)) {
      return `https://maps.google.com/maps?q=${encodeURIComponent(url)}&output=embed`
    }
  }
  const q = addressQuery.trim() || 'Colombo, Sri Lanka'
  return `https://www.google.com/maps?q=${encodeURIComponent(q)}&hl=en&z=15&output=embed`
}

export function formatRegionLabel(parts: {
  city: string
  district: string
  province: string
}): string {
  return [parts.city, parts.district, parts.province.replace(/\s+Province$/, '')]
    .filter(Boolean)
    .join(', ')
}

import type { SparePartShop } from '../data/spareparts'

export function directionsUrlForShop(shop: SparePartShop): string {
  const query = `${shop.name}, ${shop.location}, Sri Lanka`
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
}

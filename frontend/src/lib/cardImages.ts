import { getBusinessGallery } from '../data/catalog'
import { SPARE_PART_LISTINGS, SPARE_PART_SHOPS, type SparePartListing, type SparePartShop } from '../data/spareparts'

const AUTO_STOCK = [
  'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=800&q=80',
  'https://images.unsplash.com/photo-1583121274602-3e2820dae71b?w=800&q=80',
  'https://images.unsplash.com/photo-1619642751034-765dfdf9c0e7?w=800&q=80',
]

function uniqueImages(urls: string[]): string[] {
  return urls.filter((url, i) => url && urls.indexOf(url) === i)
}

export function getCardImages(businessId: string, fallback: string): string[] {
  const gallery = getBusinessGallery(businessId)
  const list = gallery.length > 0 ? gallery : [fallback]
  return uniqueImages(list)
}

export function getPartCardImages(part: SparePartListing): string[] {
  const shop = SPARE_PART_SHOPS.find((s) => s.id === part.shopId)
  const related = SPARE_PART_LISTINGS.filter((p) => p.shopId === part.shopId && p.id !== part.id)
    .slice(0, 2)
    .map((p) => p.imageUrl)

  return uniqueImages([part.imageUrl, shop?.imageUrl ?? '', ...related, ...AUTO_STOCK]).slice(0, 5)
}

export function getShopCardImages(shop: SparePartShop): string[] {
  const related = SPARE_PART_LISTINGS.filter((p) => p.shopId === shop.id)
    .slice(0, 3)
    .map((p) => p.imageUrl)

  return uniqueImages([shop.imageUrl, ...related, ...AUTO_STOCK]).slice(0, 5)
}

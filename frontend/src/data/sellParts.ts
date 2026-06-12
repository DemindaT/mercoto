export type SellerType = 'individual' | 'store'

export type PartCategory = 'engine' | 'electrical' | 'body' | 'wheels' | 'other'

export type PartCondition = 'new' | 'recondition'

export type ListingStatus = 'draft' | 'pending_approval' | 'live' | 'rejected'

export type PaymentMethod = 'card' | 'koko' | 'frimi'

export const LISTING_FEE_LKR = 2000

export const PART_CATEGORIES: { id: PartCategory; label: string }[] = [
  { id: 'engine', label: 'Engine' },
  { id: 'electrical', label: 'Electrical' },
  { id: 'body', label: 'Body' },
  { id: 'wheels', label: 'Wheels' },
  { id: 'other', label: 'Other' },
]

export type PartListingDraft = {
  category: PartCategory | ''
  condition: PartCondition
  title: string
  description: string
  price: string
  province: string
  city: string
  imagePreviews: string[]
}

export const EMPTY_DRAFT: PartListingDraft = {
  category: '',
  condition: 'new',
  title: '',
  description: '',
  price: '',
  province: '',
  city: '',
  imagePreviews: [],
}

export type SellerStoreProfile = {
  id: string
  name: string
  phone: string
  logoUrl: string
  province: string
  city: string
  googleMapsUrl: string
}

export const EMPTY_STORE_PROFILE: Omit<SellerStoreProfile, 'id'> = {
  name: '',
  phone: '',
  logoUrl: '',
  province: '',
  city: '',
  googleMapsUrl: '',
}

/** @deprecated use SellerStoreProfile */
export type SellerStore = {
  id: string
  name: string
  logoUrl: string
}

export const CONDITION_LABELS: Record<PartCondition, string> = {
  new: 'Brand New',
  recondition: 'Recondition',
}

export type PartListing = {
  id: string
  title: string
  description: string
  price: number
  category: PartCategory
  condition: PartCondition
  /** @deprecated use province + city */
  location?: string
  imageUrls: string[]
  sellerType: SellerType
  status: ListingStatus
  submittedAt: string
  rejectionReason?: string
  sellerName?: string
  sellerPhone?: string
  province?: string
  city?: string
  store?: SellerStoreProfile
}

export function listingToDraft(listing: PartListing): PartListingDraft {
  return {
    category: listing.category,
    condition: listing.condition,
    title: listing.title,
    description: listing.description,
    price: String(listing.price),
    province: listing.province ?? '',
    city: listing.city ?? '',
    imagePreviews: [...(listing.imageUrls ?? [])],
  }
}

export function listingLocation(listing: PartListing): string {
  if (listing.city && listing.province) {
    return `${listing.city}, ${listing.province.replace(/\s+Province$/, '')}`
  }
  if (listing.location) return listing.location
  return listing.city ?? listing.province ?? ''
}

export const DEMO_STORE: SellerStore = {
  id: 'store-1',
  name: 'Lanka Auto Spares',
  logoUrl: 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=120&h=120&fit=crop',
}

export const DEMO_LISTINGS: PartListing[] = [
  {
    id: 'listing-demo-1',
    title: 'Toyota Corolla alternator — rebuilt',
    description: 'Tested unit, 6-month shop warranty. Fits 2014–2018 models.',
    price: 28500,
    category: 'electrical',
    condition: 'recondition',
    province: 'Western Province',
    city: 'Colombo',
    imageUrls: [
      'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=400&h=300&fit=crop',
    ],
    sellerType: 'individual',
    status: 'pending_approval',
    submittedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    sellerName: 'Alex Morgan',
    sellerPhone: '+94 77 123 4567',
  },
]

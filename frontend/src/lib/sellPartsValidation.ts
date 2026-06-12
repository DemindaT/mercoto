import type { PartListingDraft, SellerStoreProfile } from '../data/sellParts'

export type FieldErrors = Partial<Record<keyof PartListingDraft | 'images', string>>

export type StoreFieldErrors = Partial<
  Record<keyof Omit<SellerStoreProfile, 'id'> | 'logo', string>
>

export function validateDetailsStep(draft: PartListingDraft): FieldErrors {
  const errors: FieldErrors = {}
  if (!draft.category) errors.category = 'Select a category'
  if (!draft.title.trim()) errors.title = 'Title is required'
  else if (draft.title.trim().length < 4) errors.title = 'Title must be at least 4 characters'
  if (!draft.description.trim()) errors.description = 'Description is required'
  else if (draft.description.trim().length < 20)
    errors.description = 'Add at least 20 characters'
  const price = Number.parseFloat(draft.price.replace(/,/g, ''))
  if (!draft.price.trim()) errors.price = 'Price is required'
  else if (Number.isNaN(price) || price <= 0) errors.price = 'Enter a valid price'
  if (!draft.province) errors.province = 'Select a province'
  if (!draft.city) errors.city = 'Select a city or town'
  return errors
}

export function validateMediaStep(draft: PartListingDraft): FieldErrors {
  const errors: FieldErrors = {}
  if (draft.imagePreviews.length === 0) errors.images = 'Add at least one photo'
  return errors
}

export function isStoreProfileComplete(
  profile: Omit<SellerStoreProfile, 'id'> | null | undefined,
): boolean {
  if (!profile) return false
  return Boolean(
    profile.name.trim() &&
      profile.phone.trim() &&
      profile.province &&
      profile.city &&
      profile.googleMapsUrl.trim(),
  )
}

export function validateStoreProfile(profile: Omit<SellerStoreProfile, 'id'>): StoreFieldErrors {
  const errors: StoreFieldErrors = {}
  if (!profile.name.trim()) errors.name = 'Store name is required'
  if (!profile.phone.trim()) errors.phone = 'Phone number is required'
  else if (profile.phone.replace(/\D/g, '').length < 9)
    errors.phone = 'Enter a valid phone number'
  if (!profile.province) errors.province = 'Select a province'
  if (!profile.city) errors.city = 'Select a city or town'
  if (!profile.googleMapsUrl.trim()) errors.googleMapsUrl = 'Google Maps link is required'
  else if (!/^https?:\/\/.+/i.test(profile.googleMapsUrl.trim()))
    errors.googleMapsUrl = 'Enter a valid URL (https://…)'
  return errors
}

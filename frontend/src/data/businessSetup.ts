/** Partner account setup — draft & step config */

import {
  createDefaultWeeklyOpeningHours,
  formatOpeningHoursNote,
  normalizeWeeklyOpeningHours,
  validateOpeningHours,
  type WeeklyOpeningHours,
} from './openingHours'
import { validateGoogleMapsUrl } from '../lib/businessSetupMaps'
import { normalizeMediaUrl } from '../lib/cloudMedia'
import type { LucideIcon } from 'lucide-react'
import {
  Activity,
  BatteryCharging,
  CarFront,
  CircleDot,
  Droplets,
  LayoutGrid,
  Package,
  Paintbrush,
  ClipboardCheck,
  ScanLine,
  Sparkles,
  Truck,
  Waves,
  Wrench,
  Zap,
} from 'lucide-react'

export const BUSINESS_SETUP_STEP_COUNT = 8

/** Shown on the full-screen success step after setup completes */
export const BUSINESS_SETUP_SUCCESS = {
  title: 'Your business is set up!',
  subtitle: 'Enjoy 7 days free of using Mercoto for business',
} as const

export const BUSINESS_SETUP_SUCCESS_STEP = 9

export const REFERRAL_SOURCE_OPTIONS = [
  { id: 'friend', label: 'Recommended by a friend' },
  { id: 'search', label: 'Search engine (e.g. Google, Bing)' },
  { id: 'social', label: 'Social media' },
  { id: 'mail', label: 'Advert in the mail' },
  { id: 'magazine', label: 'Magazine ad' },
  { id: 'ratings', label: 'Ratings website (e.g. Capterra, Trustpilot)' },
  { id: 'ai', label: 'AI chatbot (e.g. ChatGPT, Gemini, DeepSeek)' },
  { id: 'other', label: 'Other' },
] as const

export type ReferralSourceId = (typeof REFERRAL_SOURCE_OPTIONS)[number]['id']

export function getReferralSourceLabel(id: ReferralSourceId | ''): string {
  return REFERRAL_SOURCE_OPTIONS.find((o) => o.id === id)?.label ?? '—'
}
export const MAX_RELATED_CATEGORIES = 3
export const MAX_SERVICE_CENTER_PHOTOS = 8

export type ServiceLocationType = 'physical' | 'mobile' | 'virtual'

export const SERVICE_LOCATION_OPTIONS = [
  {
    id: 'physical' as const,
    label: 'Clients come to me at a physical location',
  },
  {
    id: 'mobile' as const,
    label: 'I visit my clients as a mobile operator',
  },
  {
    id: 'virtual' as const,
    label: 'I provide virtual services online',
  },
] as const

export function getServiceLocationLabel(id: ServiceLocationType | ''): string {
  return SERVICE_LOCATION_OPTIONS.find((o) => o.id === id)?.label ?? '—'
}

export type BusinessCategory = {
  id: string
  label: string
  icon: LucideIcon
}

export const BUSINESS_CATEGORIES: readonly BusinessCategory[] = [
  { id: 'garage', label: 'Garage / workshop', icon: Wrench },
  { id: 'parts', label: 'Parts store', icon: Package },
  { id: 'mobile', label: 'Mobile mechanic', icon: CarFront },
  { id: 'tyres', label: 'Tyres & wheels', icon: CircleDot },
  { id: 'detailing', label: 'Detailing & care', icon: Sparkles },
  { id: 'body-paint', label: 'Body & paint', icon: Paintbrush },
  { id: 'ev', label: 'EV service', icon: BatteryCharging },
  { id: 'quick-service', label: 'Oil & quick service', icon: Droplets },
  { id: 'diagnostics', label: 'Diagnostics', icon: ScanLine },
  { id: 'car-wash', label: 'Car wash', icon: Waves },
  { id: 'towing', label: 'Towing & recovery', icon: Truck },
  { id: 'electrical-ac', label: 'Electrical & A/C', icon: Zap },
  { id: 'performance', label: 'Performance tuning', icon: Activity },
  { id: 'inspection', label: 'Inspection & compliance', icon: ClipboardCheck },
  { id: 'fleet', label: 'Fleet servicing', icon: Truck },
  { id: 'other', label: 'Other', icon: LayoutGrid },
] as const

export type BusinessSetupDraft = {
  businessName: string
  website: string
  primaryCategoryId: string
  relatedCategoryIds: string[]
  serviceLocationType: ServiceLocationType | ''
  address: string
  googleMapsUrl: string
  province: string
  district: string
  city: string
  serviceCenterPhotoUrls: string[]
  logoUrl: string
  referralSource: ReferralSourceId | ''
  phone: string
  openingHours: WeeklyOpeningHours
  openingHoursNote: string
}

export const EMPTY_BUSINESS_SETUP: BusinessSetupDraft = {
  businessName: '',
  website: '',
  primaryCategoryId: '',
  relatedCategoryIds: [],
  serviceLocationType: '',
  address: '',
  googleMapsUrl: '',
  province: '',
  district: '',
  city: '',
  serviceCenterPhotoUrls: [],
  logoUrl: '',
  referralSource: '',
  phone: '',
  openingHours: createDefaultWeeklyOpeningHours(),
  openingHoursNote: '',
}

export type BusinessSetupProfile = BusinessSetupDraft & {
  id: string
  completedAt: string
}

export type SetupStepErrors = Partial<
  Record<keyof BusinessSetupDraft | 'categories' | 'serviceLocationType', string>
>

export function getCategoryById(id: string): BusinessCategory | undefined {
  return BUSINESS_CATEGORIES.find((c) => c.id === id)
}

export function formatCategorySelection(
  primaryId: string,
  relatedIds: string[],
): string {
  const primary = getCategoryById(primaryId)?.label ?? '—'
  if (relatedIds.length === 0) return primary
  const related = relatedIds
    .map((id) => getCategoryById(id)?.label)
    .filter(Boolean)
    .join(', ')
  return `${primary} · ${related}`
}

function validateGoogleMapsUrlForSetup(url: string): string | undefined {
  return validateGoogleMapsUrl(url)
}

export function validateBusinessSetupStep(
  step: number,
  draft: BusinessSetupDraft,
): SetupStepErrors {
  const errors: SetupStepErrors = {}
  if (step === 1) {
    if (!draft.businessName.trim()) errors.businessName = 'Enter your business name'
  }
  if (step === 2) {
    if (!draft.primaryCategoryId) {
      errors.categories = 'Choose your primary business category'
    }
  }
  if (step === 3) {
    if (!draft.serviceLocationType) {
      errors.serviceLocationType = 'Select how you provide your services'
    }
  }
  if (step === 4) {
    if (draft.serviceLocationType === 'virtual') return errors
    const mapsError = validateGoogleMapsUrlForSetup(draft.googleMapsUrl)
    if (mapsError) errors.googleMapsUrl = mapsError
    if (!draft.province) errors.province = 'Select a province'
    if (!draft.district) errors.district = 'Select a district'
    if (!draft.city.trim()) errors.city = 'Select a city'
  }
  if (step === 5) {
    if (draft.serviceCenterPhotoUrls.length < 1) {
      errors.serviceCenterPhotoUrls = 'Add at least one photo of your service center to continue'
    }
  }
  if (step === 6) {
    if (!draft.referralSource) {
      errors.referralSource = 'Select how you heard about Mercoto'
    }
  }
  if (step === 7) {
    if (!draft.phone.trim()) errors.phone = 'Enter a contact phone number'
    const hoursError = validateOpeningHours(draft.openingHours)
    if (hoursError) errors.openingHours = hoursError
  }
  return errors
}

export function isBusinessSetupComplete(
  profile: BusinessSetupProfile | null | undefined,
): boolean {
  return Boolean(profile?.businessName?.trim() && profile?.completedAt)
}

/** Normalize legacy drafts that used `businessType` (string). */
export function normalizeBusinessSetupDraft(
  raw: Partial<BusinessSetupDraft> & {
    businessType?: string
    /** @deprecated migrated to serviceCenterPhotoUrls */
    serviceCenterPhotoUrl?: string
  },
): BusinessSetupDraft {
  const base = { ...EMPTY_BUSINESS_SETUP, ...raw }
  if (!base.primaryCategoryId && raw.businessType) {
    return {
      ...base,
      primaryCategoryId: raw.businessType,
      relatedCategoryIds: [],
    }
  }
  const district = base.district || ''

  let serviceCenterPhotoUrls = Array.isArray(base.serviceCenterPhotoUrls)
    ? base.serviceCenterPhotoUrls.filter(
        (url) =>
          typeof url === 'string' &&
          url.trim().startsWith('https://') &&
          !url.startsWith('blob:') &&
          !url.startsWith('data:'),
      )
    : []
  const legacyUrl = raw.serviceCenterPhotoUrl?.trim()
  if (serviceCenterPhotoUrls.length === 0 && legacyUrl) {
    serviceCenterPhotoUrls = [legacyUrl]
  }

  const openingHours = normalizeWeeklyOpeningHours(
    (raw as Partial<BusinessSetupDraft>).openingHours ?? base.openingHours,
  )
  const openingHoursNote =
    typeof base.openingHoursNote === 'string' && base.openingHoursNote.trim()
      ? base.openingHoursNote.trim()
      : formatOpeningHoursNote(openingHours)

  return {
    ...base,
    district,
    relatedCategoryIds: Array.isArray(base.relatedCategoryIds)
      ? base.relatedCategoryIds.slice(0, MAX_RELATED_CATEGORIES)
      : [],
    serviceCenterPhotoUrls: serviceCenterPhotoUrls.slice(0, MAX_SERVICE_CENTER_PHOTOS),
    logoUrl: normalizeMediaUrl(typeof base.logoUrl === 'string' ? base.logoUrl : ''),
    openingHours,
    openingHoursNote,
  }
}

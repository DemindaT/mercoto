import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  EMPTY_BUSINESS_SETUP,
  isBusinessSetupComplete,
  normalizeBusinessSetupDraft,
  type BusinessSetupDraft,
  type BusinessSetupProfile,
} from '../data/businessSetup'
import { api } from '../api/client'
import { formatOpeningHoursNote } from '../data/openingHours'
import {
  getStoredBusinesses,
  setBusinessSetupRequired,
  setStoredBusinesses,
} from '../lib/authSession'
import { readJson, writeJson } from '../lib/storage'

const DRAFT_KEY = 'mercoto_business_setup_draft'
const PROFILE_KEY = 'mercoto_business_setup_profile'

type BusinessSetupContextValue = {
  draft: BusinessSetupDraft
  profile: BusinessSetupProfile | null
  setupComplete: boolean
  updateDraft: (patch: Partial<BusinessSetupDraft>) => void
  resetDraft: () => void
  resetSetupProgress: () => void
  completeSetup: () => Promise<BusinessSetupProfile>
  saveProfile: (
    patch: Partial<BusinessSetupDraft>,
    businessId?: string,
  ) => Promise<BusinessSetupProfile>
}

const BusinessSetupContext = createContext<BusinessSetupContextValue | null>(null)

export function BusinessSetupProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<BusinessSetupDraft>(() =>
    normalizeBusinessSetupDraft(readJson(DRAFT_KEY, EMPTY_BUSINESS_SETUP)),
  )
  const [profile, setProfile] = useState<BusinessSetupProfile | null>(() => {
    const saved = readJson<BusinessSetupProfile | null>(PROFILE_KEY, null)
    if (!saved) return null
    return { ...normalizeBusinessSetupDraft(saved), id: saved.id, completedAt: saved.completedAt }
  })

  const updateDraft = useCallback((patch: Partial<BusinessSetupDraft>) => {
    setDraft((prev) => {
      const next = { ...prev, ...patch }
      writeJson(DRAFT_KEY, next)
      return next
    })
  }, [])

  const resetDraft = useCallback(() => {
    setDraft(EMPTY_BUSINESS_SETUP)
    writeJson(DRAFT_KEY, EMPTY_BUSINESS_SETUP)
  }, [])

  const resetSetupProgress = useCallback(() => {
    setProfile(null)
    writeJson(PROFILE_KEY, null)
    setDraft(EMPTY_BUSINESS_SETUP)
    writeJson(DRAFT_KEY, EMPTY_BUSINESS_SETUP)
  }, [])

  const resolveBusinessId = useCallback(async (): Promise<string> => {
    let businessId = getStoredBusinesses()[0]?.id
    if (businessId) return businessId

    const owned = await api.business.my()
    if (owned.length === 0) {
      throw new Error('No business account found for this user.')
    }

    setStoredBusinesses(
      owned.map((item) => ({
        id: item.id,
        name: item.name,
        role: item.role,
      })),
    )
    return owned[0].id
  }, [])

  const saveProfile = useCallback(
    async (patch: Partial<BusinessSetupDraft>, businessId?: string) => {
      const merged = normalizeBusinessSetupDraft({
        ...(profile ?? draft),
        ...patch,
      })

      const resolvedBusinessId = businessId ?? (await resolveBusinessId())

      const saved: BusinessSetupProfile = {
        id: resolvedBusinessId,
        ...merged,
        businessName: merged.businessName.trim(),
        website: merged.website.trim(),
        address: merged.address.trim(),
        city: merged.city.trim(),
        phone: merged.phone.trim(),
        openingHours: merged.openingHours,
        openingHoursNote: formatOpeningHoursNote(merged.openingHours),
        googleMapsUrl: merged.googleMapsUrl.trim(),
        serviceCenterPhotoUrls: merged.serviceCenterPhotoUrls,
        logoUrl: merged.logoUrl,
        completedAt: profile?.completedAt ?? new Date().toISOString(),
      }

      await api.business.updateProfile(resolvedBusinessId, {
        name: saved.businessName,
        address: saved.address,
        city: saved.city,
        district: saved.district || saved.city,
        phone: saved.phone,
        googleMapsUrl: saved.googleMapsUrl || undefined,
        website: saved.website,
        primaryCategoryId: saved.primaryCategoryId,
        relatedCategoryIds: saved.relatedCategoryIds,
        photoUrls: saved.serviceCenterPhotoUrls,
        logoUrl: saved.logoUrl || undefined,
        openingHours: saved.openingHours.map((day) => ({
          day: day.day,
          isOpen: day.isOpen,
          slots: day.slots.map((slot) => ({ start: slot.start, end: slot.end })),
        })),
      })

      setProfile(saved)
      writeJson(PROFILE_KEY, saved)
      return saved
    },
    [profile, draft, resolveBusinessId],
  )

  const completeSetup = useCallback(async () => {
    const saved: BusinessSetupProfile = {
      id: profile?.id ?? `biz-${Date.now()}`,
      ...draft,
      businessName: draft.businessName.trim(),
      website: draft.website.trim(),
      address: draft.address.trim(),
      city: draft.city.trim(),
      phone: draft.phone.trim(),
      openingHours: draft.openingHours,
      openingHoursNote: formatOpeningHoursNote(draft.openingHours),
      googleMapsUrl: draft.googleMapsUrl.trim(),
      serviceCenterPhotoUrls: draft.serviceCenterPhotoUrls,
      logoUrl: draft.logoUrl,
      completedAt: new Date().toISOString(),
    }

    const businessId = await resolveBusinessId()

    await api.business.updateProfile(businessId, {
      name: saved.businessName,
      address: saved.address,
      city: saved.city,
      district: saved.district || saved.city,
      phone: saved.phone,
      googleMapsUrl: saved.googleMapsUrl || undefined,
      website: saved.website,
      primaryCategoryId: saved.primaryCategoryId,
      relatedCategoryIds: saved.relatedCategoryIds,
      photoUrls: saved.serviceCenterPhotoUrls,
      logoUrl: saved.logoUrl || undefined,
      openingHours: saved.openingHours.map((day) => ({
        day: day.day,
        isOpen: day.isOpen,
        slots: day.slots.map((slot) => ({ start: slot.start, end: slot.end })),
      })),
    })

    setProfile(saved)
    writeJson(PROFILE_KEY, saved)
    writeJson(DRAFT_KEY, EMPTY_BUSINESS_SETUP)
    setDraft(EMPTY_BUSINESS_SETUP)
    setBusinessSetupRequired(false)
    return saved
  }, [draft, profile?.id, resolveBusinessId])

  const value = useMemo(
    () => ({
      draft,
      profile,
      setupComplete: isBusinessSetupComplete(profile),
      updateDraft,
      resetDraft,
      resetSetupProgress,
      completeSetup,
      saveProfile,
    }),
    [draft, profile, updateDraft, resetDraft, resetSetupProgress, completeSetup, saveProfile],
  )

  return (
    <BusinessSetupContext.Provider value={value}>{children}</BusinessSetupContext.Provider>
  )
}

export function useBusinessSetup() {
  const ctx = useContext(BusinessSetupContext)
  if (!ctx) throw new Error('useBusinessSetup must be used within BusinessSetupProvider')
  return ctx
}

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  DEMO_LISTINGS,
  EMPTY_DRAFT,
  LISTING_FEE_LKR,
  listingToDraft,
  type PartListing,
  type PartListingDraft,
  type PaymentMethod,
  type SellerStoreProfile,
  type SellerType,
} from '../data/sellParts'
import { isStoreProfileComplete } from '../lib/sellPartsValidation'
import { readJson, writeJson } from '../lib/storage'
import { useApp } from './AppContext'

const DRAFT_KEY = 'mercoto_sell_parts_draft'
const LISTINGS_KEY = 'mercoto_sell_parts_listings'
const SELLER_TYPE_KEY = 'mercoto_sell_parts_seller_type'
const HAS_STORE_KEY = 'mercoto_sell_parts_has_store'
const STORE_PROFILE_KEY = 'mercoto_sell_parts_store_profile'

type SellPartsContextValue = {
  sellerType: SellerType | null
  setSellerType: (type: SellerType) => void
  hasStore: boolean
  storeProfile: SellerStoreProfile | null
  saveStoreProfile: (profile: Omit<SellerStoreProfile, 'id'>) => void
  draft: PartListingDraft
  editingListingId: string | null
  updateDraft: (patch: Partial<PartListingDraft>) => void
  resetDraft: () => void
  startEditListing: (id: string) => boolean
  cancelEditListing: () => void
  listings: PartListing[]
  pendingListings: PartListing[]
  submitListing: (payment: PaymentMethod) => Promise<PartListing>
  saveListingEdits: () => Promise<PartListing | null>
  approveListing: (id: string) => void
  rejectListing: (id: string, reason: string) => void
  listingFee: number
}

const SellPartsContext = createContext<SellPartsContextValue | null>(null)

export function SellPartsProvider({ children }: { children: ReactNode }) {
  const { user } = useApp()
  const [sellerType, setSellerTypeState] = useState<SellerType | null>(
    () => readJson<SellerType | null>(SELLER_TYPE_KEY, null),
  )
  const [storeProfile, setStoreProfile] = useState<SellerStoreProfile | null>(
    () => readJson(STORE_PROFILE_KEY, null),
  )
  const [hasStore, setHasStoreState] = useState(() => {
    const profile = readJson<SellerStoreProfile | null>(STORE_PROFILE_KEY, null)
    return isStoreProfileComplete(profile)
  })
  const [editingListingId, setEditingListingId] = useState<string | null>(null)
  const [draft, setDraft] = useState<PartListingDraft>(() => {
    const saved = readJson<PartListingDraft & { location?: string }>(DRAFT_KEY, EMPTY_DRAFT)
    if (!saved.province && saved.location) {
      return { ...EMPTY_DRAFT, ...saved, province: '', city: saved.location }
    }
    return { ...EMPTY_DRAFT, ...saved }
  })
  const [listings, setListings] = useState<PartListing[]>(() => {
    const saved = readJson<PartListing[]>(LISTINGS_KEY, DEMO_LISTINGS)
    return saved.map((l) => {
      const legacyCondition = (l as { condition?: string }).condition
      return {
        ...l,
        imageUrls: l.imageUrls?.length ? l.imageUrls : [],
        condition:
          legacyCondition === 'used'
            ? ('recondition' as const)
            : l.condition,
      }
    })
  })

  const setSellerType = useCallback((type: SellerType) => {
    setSellerTypeState(type)
    writeJson(SELLER_TYPE_KEY, type)
  }, [])

  const saveStoreProfile = useCallback((profile: Omit<SellerStoreProfile, 'id'>) => {
    const saved: SellerStoreProfile = {
      id: storeProfile?.id ?? `store-${Date.now()}`,
      ...profile,
    }
    setStoreProfile(saved)
    setHasStoreState(true)
    writeJson(STORE_PROFILE_KEY, saved)
    writeJson(HAS_STORE_KEY, true)
    setListings((prev) => {
      const next = prev.map((l) =>
        l.sellerType === 'store' ? { ...l, store: saved } : l,
      )
      writeJson(LISTINGS_KEY, next)
      return next
    })
  }, [storeProfile?.id])

  const updateDraft = useCallback((patch: Partial<PartListingDraft>) => {
    setDraft((prev) => {
      const next = { ...prev, ...patch }
      writeJson(DRAFT_KEY, next)
      return next
    })
  }, [])

  const resetDraft = useCallback(() => {
    setEditingListingId(null)
    setDraft(EMPTY_DRAFT)
    writeJson(DRAFT_KEY, EMPTY_DRAFT)
  }, [])

  const cancelEditListing = useCallback(() => {
    resetDraft()
  }, [resetDraft])

  const startEditListing = useCallback(
    (id: string) => {
      const listing = listings.find((l) => l.id === id)
      if (!listing) return false
      setEditingListingId(id)
      setSellerTypeState(listing.sellerType)
      writeJson(SELLER_TYPE_KEY, listing.sellerType)
      const nextDraft = listingToDraft(listing)
      setDraft(nextDraft)
      writeJson(DRAFT_KEY, nextDraft)
      return true
    },
    [listings],
  )

  const saveListingEdits = useCallback(async () => {
    if (!editingListingId) return null
    const existing = listings.find((l) => l.id === editingListingId)
    if (!existing) return null

    await new Promise((r) => setTimeout(r, 600))

    const price = Number.parseFloat(draft.price.replace(/,/g, '')) || 0
    const storeSnapshot =
      existing.sellerType === 'store' &&
      isStoreProfileComplete(storeProfile) &&
      storeProfile
        ? storeProfile
        : existing.store

    const updated: PartListing = {
      ...existing,
      title: draft.title.trim(),
      description: draft.description.trim(),
      price,
      category: draft.category || 'other',
      condition: draft.condition,
      province: draft.province,
      city: draft.city,
      imageUrls:
        draft.imagePreviews.length > 0 ? draft.imagePreviews : existing.imageUrls,
      store: storeSnapshot,
      rejectionReason: undefined,
      status: existing.status === 'rejected' ? 'pending_approval' : existing.status,
    }

    setListings((prev) => {
      const next = prev.map((l) => (l.id === editingListingId ? updated : l))
      writeJson(LISTINGS_KEY, next)
      return next
    })

    resetDraft()
    return updated
  }, [draft, editingListingId, listings, resetDraft, storeProfile])

  const submitListing = useCallback(
    async (payment: PaymentMethod) => {
      void payment
      await new Promise((r) => setTimeout(r, 900))

      const price = Number.parseFloat(draft.price.replace(/,/g, '')) || 0
      const listing: PartListing = {
        id: `listing-${Date.now()}`,
        title: draft.title.trim(),
        description: draft.description.trim(),
        price,
        category: draft.category || 'other',
        condition: draft.condition,
        province: draft.province,
        city: draft.city,
        imageUrls:
          draft.imagePreviews.length > 0
            ? draft.imagePreviews
            : ['https://images.unsplash.com/photo-1619642751034-765dfed7b880?w=400&h=300&fit=crop'],
        sellerType: sellerType ?? 'individual',
        status: 'pending_approval',
        submittedAt: new Date().toISOString(),
        sellerName: user?.name ?? 'Seller',
        sellerPhone: user?.phone,
        store:
          sellerType === 'store' && isStoreProfileComplete(storeProfile) && storeProfile
            ? storeProfile
            : undefined,
      }

      setListings((prev) => {
        const next = [listing, ...prev]
        writeJson(LISTINGS_KEY, next)
        return next
      })
      resetDraft()
      return listing
    },
    [draft, sellerType, storeProfile, user, resetDraft],
  )

  const approveListing = useCallback((id: string) => {
    setListings((prev) => {
      const next = prev.map((l) =>
        l.id === id ? { ...l, status: 'live' as const, rejectionReason: undefined } : l,
      )
      writeJson(LISTINGS_KEY, next)
      return next
    })
  }, [])

  const rejectListing = useCallback((id: string, reason: string) => {
    setListings((prev) => {
      const next = prev.map((l) =>
        l.id === id ? { ...l, status: 'rejected' as const, rejectionReason: reason } : l,
      )
      writeJson(LISTINGS_KEY, next)
      return next
    })
  }, [])

  const pendingListings = useMemo(
    () => listings.filter((l) => l.status === 'pending_approval'),
    [listings],
  )

  const value = useMemo(
    () => ({
      sellerType,
      setSellerType,
      hasStore,
      storeProfile,
      saveStoreProfile,
      draft,
      editingListingId,
      updateDraft,
      resetDraft,
      startEditListing,
      cancelEditListing,
      listings,
      pendingListings,
      submitListing,
      saveListingEdits,
      approveListing,
      rejectListing,
      listingFee: LISTING_FEE_LKR,
    }),
    [
      sellerType,
      setSellerType,
      hasStore,
      storeProfile,
      saveStoreProfile,
      draft,
      editingListingId,
      updateDraft,
      resetDraft,
      startEditListing,
      cancelEditListing,
      listings,
      pendingListings,
      submitListing,
      saveListingEdits,
      approveListing,
      rejectListing,
    ],
  )

  return <SellPartsContext.Provider value={value}>{children}</SellPartsContext.Provider>
}

export function useSellParts() {
  const ctx = useContext(SellPartsContext)
  if (!ctx) throw new Error('useSellParts must be used within SellPartsProvider')
  return ctx
}

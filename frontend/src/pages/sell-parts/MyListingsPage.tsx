import { useMemo, useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { AccountLayout } from '../../components/layout/AccountLayout'
import { SearchIcon } from '../../components/icons'
import { useSellParts } from '../../context/SellPartsContext'
import { useRequireAuth } from '../../hooks/useRequireAuth'
import { formatPrice } from '../../data/catalog'
import { formatLocationLabel } from '../../data/sriLankaLocations'
import {
  PART_CATEGORIES,
  listingLocation,
  type ListingStatus,
  type PartListing,
  type SellerStoreProfile,
} from '../../data/sellParts'
import { isStoreProfileComplete } from '../../lib/sellPartsValidation'

const PLACEHOLDER_IMG =
  'https://images.unsplash.com/photo-1619642751034-765dfed7b880?w=240&h=240&fit=crop'

function PencilIcon({ className }: { className?: string }) {
  return (
    <svg className={className} width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 20h9"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function PlusIcon({ className }: { className?: string }) {
  return (
    <svg className={className} width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 5v14M5 12h14"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
      />
    </svg>
  )
}

function listingStatusLabel(status: ListingStatus): string {
  if (status === 'live') return 'Live'
  if (status === 'pending_approval') return 'Pending approval'
  if (status === 'rejected') return 'Rejected'
  return 'Draft'
}

function matchesAdsSearch(listing: PartListing, query: string): boolean {
  const q = query.trim().toLowerCase()
  if (!q) return true
  const categoryLabel =
    PART_CATEGORIES.find((c) => c.id === listing.category)?.label ?? ''
  const haystack = [
    listing.title,
    listing.description,
    categoryLabel,
    listingLocation(listing),
    formatPrice(listing.price),
    listing.status.replace('_', ' '),
  ]
    .join(' ')
    .toLowerCase()
  return haystack.includes(q)
}

function SectionHeading({
  title,
  action,
}: {
  title: string
  action?: ReactNode
}) {
  return (
    <div className="sp-my-listings-section__head">
      <h2 className="sp-my-listings-section__title">{title}</h2>
      {action}
    </div>
  )
}

function StoreBlock({ store }: { store: SellerStoreProfile }) {
  return (
    <div className="sp-my-listings-store-card">
      {store.logoUrl ? (
        <img alt="" className="sp-my-listings-store-card__logo" src={store.logoUrl} />
      ) : (
        <span className="sp-my-listings-store-card__logo sp-my-listings-store-card__logo--placeholder">
          {store.name.charAt(0)}
        </span>
      )}
      <div className="sp-my-listings-store-card__info min-w-0 flex-1">
        <p className="sp-my-listings-store-card__name">{store.name}</p>
        <p className="sp-micro mt-1">{store.phone}</p>
        <p className="sp-micro mt-0.5">{formatLocationLabel(store.province, store.city)}</p>
      </div>
    </div>
  )
}

function ListingRow({
  listing,
  onOpen,
  onEdit,
}: {
  listing: PartListing
  onOpen: (id: string) => void
  onEdit: (id: string) => void
}) {
  const thumb = listing.imageUrls?.[0] ?? PLACEHOLDER_IMG
  const categoryLabel =
    PART_CATEGORIES.find((c) => c.id === listing.category)?.label ?? ''
  const detailLine = [formatPrice(listing.price), categoryLabel, listingLocation(listing)]
    .filter(Boolean)
    .join(' · ')

  return (
    <li className="sp-my-ad-list-item">
      <button
        type="button"
        className="activity-list-item"
        onClick={() => onOpen(listing.id)}
      >
        <div className="activity-list-item__media">
          <img alt="" className="activity-list-item__thumb" src={thumb} />
        </div>
        <div className="activity-list-item__content">
          <p className="activity-list-item__title">{listing.title}</p>
          <p className="activity-list-item__meta">{listingStatusLabel(listing.status)}</p>
          <p className="activity-list-item__meta">{detailLine}</p>
          <span className="activity-list-item__link">View listing</span>
        </div>
      </button>
      <button
        type="button"
        className="sp-my-ad-list-item__edit"
        aria-label="Edit listing"
        onClick={() => onEdit(listing.id)}
      >
        <PencilIcon />
      </button>
    </li>
  )
}

export function MyListingsPage() {
  const { ready } = useRequireAuth('/dashboard/my-listings')
  const { listings, startEditListing, sellerType, storeProfile } = useSellParts()
  const navigate = useNavigate()
  const location = useLocation()
  const state = location.state as {
    submitted?: boolean
    updated?: boolean
    storeUpdated?: boolean
  } | null
  const justSubmitted = Boolean(state?.submitted)
  const justUpdated = Boolean(state?.updated)
  const storeJustUpdated = Boolean(state?.storeUpdated)

  const isStoreSeller = sellerType === 'store' && isStoreProfileComplete(storeProfile)
  const [adsSearch, setAdsSearch] = useState('')

  const visibleListings = isStoreSeller
    ? listings.filter((l) => l.sellerType === 'store')
    : listings.filter((l) => l.sellerType !== 'store')

  const filteredListings = useMemo(
    () => visibleListings.filter((l) => matchesAdsSearch(l, adsSearch)),
    [visibleListings, adsSearch],
  )

  const handleOpen = (id: string) => {
    navigate(`/dashboard/my-listings/${id}`)
  }

  const handleEdit = (id: string) => {
    if (!startEditListing(id)) return
    navigate('/sell-parts/create')
  }

  const handleNewListing = () => {
    if (isStoreSeller) {
      navigate('/sell-parts/create')
      return
    }
    navigate('/sell-parts/welcome')
  }

  const handleEditStore = () => {
    navigate('/sell-parts/store-setup', { state: { editStore: true } })
  }

  if (!ready) {
    return (
      <AccountLayout contentWide>
        <div className="flex min-h-[40vh] items-center justify-center">
          <p className="text-sm text-brand-gray-500">Loading…</p>
        </div>
      </AccountLayout>
    )
  }

  return (
    <AccountLayout contentWide>
      <div className="sp-my-listings-page pb-8">
        <header className="sp-my-listings-header">
          <h1 className="sp-my-listings-header__title">My listings</h1>
          <button
            type="button"
            className="sp-my-listings-header__add-icon"
            aria-label="New listing"
            onClick={handleNewListing}
          >
            <PlusIcon />
          </button>
          <button
            type="button"
            className="sp-btn-primary sp-my-listings-header__new"
            onClick={handleNewListing}
          >
            + New listing
          </button>
        </header>

        {justSubmitted && (
          <div className="sp-card mt-4 border-[#fed7aa] bg-[#fff7ed] p-4">
            <p className="text-sm font-semibold text-[#c2410c]">
              Payment received — your listing is pending approval (typically 2–4 hours).
            </p>
          </div>
        )}

        {justUpdated && (
          <div className="sp-card mt-4 border-[#bbf7d0] bg-[#f0fdf4] p-4">
            <p className="text-sm font-semibold text-[#166534]">
              Your listing was updated successfully.
            </p>
          </div>
        )}

        {storeJustUpdated && (
          <div className="sp-card mt-4 border-[#bbf7d0] bg-[#f0fdf4] p-4">
            <p className="text-sm font-semibold text-[#166534]">
              Store details saved — shown on all your listings.
            </p>
          </div>
        )}

        {isStoreSeller && storeProfile && (
          <section className="sp-my-listings-section sp-my-listings-section--store">
            <SectionHeading
              title="My store"
              action={
                <button
                  type="button"
                  className="sp-icon-btn sp-icon-btn--outline"
                  aria-label="Edit store"
                  onClick={handleEditStore}
                >
                  <PencilIcon />
                </button>
              }
            />
            <StoreBlock store={storeProfile} />
          </section>
        )}

        <section
          className={`sp-my-listings-section sp-my-listings-section--ads ${
            isStoreSeller && storeProfile ? 'sp-my-listings-section--after-store' : ''
          }`}
        >
          <SectionHeading title="My ads" />

          {visibleListings.length > 0 && (
            <div className="chat-inbox__search sp-my-listings-search">
              <SearchIcon className="chat-inbox__search-icon" aria-hidden />
              <input
                type="search"
                value={adsSearch}
                onChange={(e) => setAdsSearch(e.target.value)}
                placeholder="Search your ads…"
                className="chat-inbox__search-input"
                aria-label="Search your ads"
              />
            </div>
          )}

          {visibleListings.length === 0 ? (
            <div className="sp-my-listings-empty">
              <p className="sp-body text-center">You have not listed any parts yet.</p>
              <button
                type="button"
                className="sp-btn-primary mt-4 w-full sm:w-auto"
                onClick={handleNewListing}
              >
                Sell your first part
              </button>
            </div>
          ) : filteredListings.length === 0 ? (
            <div className="sp-my-listings-empty sp-my-listings-empty--search">
              <p className="sp-body text-center">No ads match your search.</p>
              <button
                type="button"
                className="sp-btn-outline mt-4"
                onClick={() => setAdsSearch('')}
              >
                Clear search
              </button>
            </div>
          ) : (
            <ul className="activity-list">
              {filteredListings.map((l) => (
                <ListingRow key={l.id} listing={l} onOpen={handleOpen} onEdit={handleEdit} />
              ))}
            </ul>
          )}
        </section>
      </div>
    </AccountLayout>
  )
}

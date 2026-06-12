import { Link, useNavigate, useParams } from 'react-router-dom'
import { AccountLayout } from '../../components/layout/AccountLayout'
import { LocationIcon } from '../../components/icons'
import { useSellParts } from '../../context/SellPartsContext'
import { useRequireAuth } from '../../hooks/useRequireAuth'
import { formatPrice } from '../../data/catalog'
import {
  CONDITION_LABELS,
  PART_CATEGORIES,
  listingLocation,
  type ListingStatus,
} from '../../data/sellParts'
import { isStoreProfileComplete } from '../../lib/sellPartsValidation'

const PLACEHOLDER_IMG =
  'https://images.unsplash.com/photo-1619642751034-765dfed7b880?w=800&h=600&fit=crop'

function StatusBadge({ status }: { status: ListingStatus }) {
  if (status === 'live') return <span className="sp-badge sp-badge--live">● Live</span>
  if (status === 'pending_approval') {
    return <span className="sp-badge sp-badge--pending">🕒 Pending Approval</span>
  }
  if (status === 'rejected') return <span className="sp-badge sp-badge--rejected">Rejected</span>
  return null
}

export function SellPartListingDetailPage() {
  const { listingId } = useParams<{ listingId: string }>()
  const navigate = useNavigate()
  const { ready } = useRequireAuth('/dashboard/my-listings')
  const { listings, startEditListing, storeProfile } = useSellParts()

  const listing = listings.find((l) => l.id === listingId)
  const categoryLabel = PART_CATEGORIES.find((c) => c.id === listing?.category)?.label
  const thumb = listing?.imageUrls?.[0] ?? PLACEHOLDER_IMG
  const store =
    listing?.sellerType === 'store'
      ? (isStoreProfileComplete(storeProfile) ? storeProfile : null) ?? listing.store
      : undefined

  const handleEdit = () => {
    if (!listing || !startEditListing(listing.id)) return
    navigate('/sell-parts/create')
  }

  if (!ready) {
    return (
      <AccountLayout contentWide>
        <div className="flex min-h-[40vh] items-center justify-center text-sm text-brand-gray-500">
          Loading…
        </div>
      </AccountLayout>
    )
  }

  if (!listing) {
    return (
      <AccountLayout contentWide>
        <div className="py-16 text-center">
          <p className="text-lg font-semibold text-brand-black">Listing not found</p>
          <Link to="/dashboard/my-listings" className="btn-primary mt-6 inline-block">
            Back to My listings
          </Link>
        </div>
      </AccountLayout>
    )
  }

  return (
    <AccountLayout contentWide>
      <div className="pb-10">
        <Link
          to="/dashboard/my-listings"
          className="text-sm font-semibold text-brand-gray-600 hover:text-brand-black"
        >
          ← My listings
        </Link>

        <div className="mt-6 grid gap-8 lg:grid-cols-2">
          <div className="sp-listing-detail__media relative overflow-hidden rounded-2xl border border-brand-gray-200 bg-brand-gray-50">
            <img alt="" className="sp-listing-detail__image aspect-square w-full object-cover" src={thumb} />
            <button
              type="button"
              className="sp-listing-detail__edit-fab"
              aria-label="Edit listing"
              onClick={handleEdit}
            >
              Edit
            </button>
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={listing.status} />
              {categoryLabel && (
                <span className="text-xs font-semibold uppercase tracking-wide text-brand-primary">
                  {categoryLabel}
                </span>
              )}
            </div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-brand-black sm:text-3xl">
              {listing.title}
            </h1>
            <p className="mt-3 text-2xl font-bold text-brand-primary">
              {formatPrice(listing.price)}
            </p>
            <p className="mt-2 text-sm text-brand-gray-600">
              {CONDITION_LABELS[listing.condition]} · {listingLocation(listing)}
            </p>

            {listing.description && (
              <p className="mt-4 text-sm leading-relaxed text-brand-gray-600">
                {listing.description}
              </p>
            )}

            {listing.status === 'rejected' && listing.rejectionReason && (
              <p className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
                {listing.rejectionReason}
              </p>
            )}

            <div className="mt-8 rounded-2xl border border-brand-gray-200 bg-white p-5 shadow-sm">
              <h2 className="text-sm font-bold uppercase tracking-wide text-brand-gray-500">
                {store ? 'Sold by your store' : 'Seller'}
              </h2>
              {store ? (
                <>
                  <div className="mt-3 flex items-center gap-3">
                    {store.logoUrl ? (
                      <img
                        alt=""
                        className="h-12 w-12 rounded-lg object-cover"
                        src={store.logoUrl}
                      />
                    ) : (
                      <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-brand-gray-100 text-sm font-bold">
                        {store.name.charAt(0)}
                      </span>
                    )}
                    <div>
                      <p className="font-semibold text-brand-black">{store.name}</p>
                      <p className="text-sm text-brand-gray-600">{store.phone}</p>
                    </div>
                  </div>
                  {store.googleMapsUrl && (
                    <a
                      href={store.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary mt-5 inline-flex w-full items-center justify-center gap-2 sm:w-auto"
                    >
                      <LocationIcon className="h-4 w-4" />
                      View on map
                    </a>
                  )}
                </>
              ) : (
                <>
                  <p className="mt-2 text-lg font-semibold text-brand-black">
                    {listing.sellerName ?? 'Individual seller'}
                  </p>
                  {listing.sellerPhone && (
                    <p className="mt-1 text-sm text-brand-gray-600">{listing.sellerPhone}</p>
                  )}
                </>
              )}
            </div>

            <button type="button" className="btn-primary mt-6 hidden w-full sm:inline-flex sm:w-auto" onClick={handleEdit}>
              Edit listing
            </button>
          </div>
        </div>
      </div>
    </AccountLayout>
  )
}

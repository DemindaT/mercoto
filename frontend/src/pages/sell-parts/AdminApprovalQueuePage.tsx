import { useState } from 'react'
import { SellPartsLayout } from '../../components/sell-parts/SellPartsLayout'
import { RejectModal } from '../../components/sell-parts/RejectModal'
import { useSellParts } from '../../context/SellPartsContext'
import { formatPrice } from '../../data/catalog'
import { CONDITION_LABELS, PART_CATEGORIES, listingLocation } from '../../data/sellParts'

export function AdminApprovalQueuePage() {
  const { pendingListings, approveListing, rejectListing } = useSellParts()
  const [rejectId, setRejectId] = useState<string | null>(null)
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  const rejectTarget = pendingListings.find((l) => l.id === rejectId)

  const handleApprove = async (id: string) => {
    setActionLoading(id)
    await new Promise((r) => setTimeout(r, 500))
    approveListing(id)
    setActionLoading(null)
  }

  const handleReject = async (reason: string) => {
    if (!rejectId) return
    setActionLoading(rejectId)
    await new Promise((r) => setTimeout(r, 500))
    rejectListing(rejectId, reason)
    setRejectId(null)
    setActionLoading(null)
  }

  return (
    <SellPartsLayout minimal>
      <div className="sp-surface-panel border-b border-[#e8e8e8] px-4 py-5 sm:px-8">
        <div className="sell-parts-page__inner !max-w-none !py-0">
          <p className="sp-micro font-semibold uppercase tracking-widest">Operations</p>
          <h1 className="sp-heading sp-heading--lg mt-1">Approval queue</h1>
          <p className="sp-body mt-1">
            {pendingListings.length} listing{pendingListings.length !== 1 ? 's' : ''} awaiting
            review
          </p>
        </div>
      </div>

      <div className="sell-parts-page__inner !max-w-5xl">
        {pendingListings.length === 0 ? (
          <div className="sp-card mt-8 p-12 text-center">
            <p className="sp-body">No pending listings — queue is clear.</p>
          </div>
        ) : (
          <ul className="mt-8 flex flex-col gap-6">
            {pendingListings.map((listing) => {
              const cat = PART_CATEGORIES.find((c) => c.id === listing.category)?.label
              const busy = actionLoading === listing.id

              return (
                <li key={listing.id} className="sp-card sp-admin-item">
                  <div>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {listing.imageUrls.slice(0, 3).map((url) => (
                        <img
                          key={url}
                          alt=""
                          className="aspect-square w-full rounded-lg object-cover"
                          src={url}
                        />
                      ))}
                    </div>
                    <h2 className="sp-heading sp-heading--md mt-4">{listing.title}</h2>
                    <p className="mt-1 text-xl font-bold">{formatPrice(listing.price)}</p>
                    <p className="sp-body mt-3">{listing.description}</p>
                    <dl className="mt-4 grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <dt className="sp-micro">Category</dt>
                        <dd className="font-semibold">{cat}</dd>
                      </div>
                      <div>
                        <dt className="sp-micro">Condition</dt>
                        <dd className="font-semibold">{CONDITION_LABELS[listing.condition]}</dd>
                      </div>
                      <div>
                        <dt className="sp-micro">Location</dt>
                        <dd className="font-semibold">{listingLocation(listing)}</dd>
                      </div>
                      <div>
                        <dt className="sp-micro">Seller</dt>
                        <dd className="font-semibold">
                          {listing.store?.name ?? listing.sellerName}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="flex flex-col justify-center gap-3 lg:pl-4">
                    <button
                      type="button"
                      className={`sp-btn-primary w-full ${busy ? 'sp-btn-primary--loading' : ''}`}
                      disabled={busy}
                      onClick={() => handleApprove(listing.id)}
                    >
                      Approve & publish
                    </button>
                    <button
                      type="button"
                      className="sp-btn-outline w-full"
                      disabled={busy}
                      onClick={() => setRejectId(listing.id)}
                    >
                      Reject listing
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>

      <RejectModal
        open={Boolean(rejectId && rejectTarget)}
        listingTitle={rejectTarget?.title ?? ''}
        onClose={() => setRejectId(null)}
        onConfirm={handleReject}
        loading={Boolean(rejectId && actionLoading === rejectId)}
      />
    </SellPartsLayout>
  )
}

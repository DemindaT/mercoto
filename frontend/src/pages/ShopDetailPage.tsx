import { Link, useParams } from 'react-router-dom'
import {
  formatPartPrice,
  getPartsByShop,
  getShopById,
} from '../data/spareparts'
import { LocationIcon, StarIcon } from '../components/icons'
import { PageLayout } from '../components/layout/PageLayout'
import { BackLink } from '../components/ui/BackLink'
import { directionsUrlForShop } from '../lib/directions'

export function ShopDetailPage() {
  const { shopId } = useParams<{ shopId: string }>()
  const shop = shopId ? getShopById(shopId) : undefined
  const parts = shopId ? getPartsByShop(shopId) : []

  if (!shop) {
    return (
      <PageLayout>
        <div className="mx-auto max-w-4xl px-4 py-16 text-center">
          <BackLink to="/shops" label="All items" className="!flex justify-center" />
          <p className="mt-4 text-lg font-semibold">Location not found</p>
        </div>
      </PageLayout>
    )
  }

  const mapsUrl = directionsUrlForShop(shop)

  return (
    <PageLayout>
      <div className="relative h-48 overflow-hidden bg-brand-gray-100 sm:h-56">
        <img alt="" className="h-full w-full object-cover" src={shop.imageUrl} />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
      </div>

      <div className="mx-auto max-w-5xl px-4 pb-10 pt-4 sm:px-6">
        <BackLink to="/shops" label="All items" />
        <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold sm:text-3xl">{shop.name}</h1>
              {shop.verified && (
                <span className="rounded-full bg-brand-primary px-2 py-0.5 text-xs font-bold text-white">
                  Verified
                </span>
              )}
            </div>
            <p className="mt-1 flex flex-wrap items-center gap-1 text-sm text-brand-gray-500">
              <StarIcon className="text-brand-primary" />
              <span>{shop.rating}</span>
              <span>·</span>
              <span>{shop.reviewCount} reviews</span>
              <span>·</span>
              <span className="flex items-center gap-1">
                <LocationIcon className="h-3.5 w-3.5 text-brand-primary" />
                {shop.location}
              </span>
            </p>
            <p className="mt-3 max-w-2xl text-sm text-brand-gray-600">{shop.description}</p>
          </div>
          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary inline-flex items-center gap-2"
          >
            <LocationIcon className="h-4 w-4" />
            Get directions
          </a>
        </div>

        <h2 className="mb-4 mt-10 text-lg font-bold">Items at this location</h2>
        {parts.length === 0 ? (
          <p className="text-brand-gray-500">No items listed right now.</p>
        ) : (
          <ul className="divide-y divide-brand-gray-100 rounded-2xl border border-brand-gray-200 bg-white">
            {parts.map((part) => (
              <li key={part.id}>
                <Link
                  to={`/shops/part/${part.id}`}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 hover:bg-brand-gray-50 sm:flex-nowrap"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <img
                      alt=""
                      className="h-14 w-14 shrink-0 rounded-lg object-cover"
                      src={part.imageUrl}
                    />
                    <div className="min-w-0">
                      <p className="font-semibold text-brand-black">{part.name}</p>
                      <p className="text-xs text-brand-gray-500">
                        {part.category} · {part.condition}
                        {!part.inStock && ' · Out of stock'}
                      </p>
                    </div>
                  </div>
                  <span className="font-bold text-brand-primary">{formatPartPrice(part.price)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </PageLayout>
  )
}

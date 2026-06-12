import { useParams } from 'react-router-dom'
import {
  formatPartPrice,
  getPartById,
  getShopById,
} from '../data/spareparts'
import { LocationIcon } from '../components/icons'
import { PageLayout } from '../components/layout/PageLayout'
import { BackLink } from '../components/ui/BackLink'
import { directionsUrlForShop } from '../lib/directions'

export function PartDetailPage() {
  const { partId } = useParams<{ partId: string }>()
  const part = partId ? getPartById(partId) : undefined
  const shop = part ? getShopById(part.shopId) : undefined

  if (!part || !shop) {
    return (
      <PageLayout>
        <div className="mx-auto max-w-4xl px-4 py-16 text-center">
          <BackLink to="/shops" label="All items" className="!flex justify-center" />
          <p className="mt-4 text-lg font-semibold">Item not found</p>
        </div>
      </PageLayout>
    )
  }

  const mapsUrl = directionsUrlForShop(shop)

  return (
    <PageLayout>
      <div className="mx-auto max-w-5xl px-4 pb-10 pt-4 sm:px-6">
        <BackLink to="/shops" label="All items" />

        <div className="mt-6 grid gap-8 lg:grid-cols-2">
          <div className="overflow-hidden rounded-2xl border border-brand-gray-200 bg-brand-gray-50">
            <img
              alt=""
              className="aspect-square w-full object-cover"
              src={part.imageUrl}
            />
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-brand-primary">
              {part.category}
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-brand-black sm:text-3xl">
              {part.name}
            </h1>
            <p className="mt-3 text-2xl font-bold text-brand-primary">{formatPartPrice(part.price)}</p>
            <p className="mt-2 text-sm text-brand-gray-600">
              {part.condition} · {part.inStock ? 'Listed as in stock' : 'Currently out of stock'}
            </p>
            {part.fits && (
              <p className="mt-2 text-sm text-brand-gray-600">
                <span className="font-medium text-brand-black">Compatibility:</span> {part.fits}
              </p>
            )}

            <div className="mt-8 rounded-2xl border border-brand-gray-200 bg-white p-5 shadow-sm">
              <h2 className="text-sm font-bold uppercase tracking-wide text-brand-gray-500">
                Pick up at
              </h2>
              <p className="mt-2 text-lg font-semibold text-brand-black">{shop.name}</p>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-brand-gray-600">
                <LocationIcon className="h-4 w-4 shrink-0 text-brand-primary" />
                {shop.location}
              </p>
              <p className="mt-3 text-sm text-brand-gray-500">
                Visit this seller to buy in person. Mercoto only helps you find the item and where it
                is — purchases happen at the shop.
              </p>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary mt-5 inline-flex w-full items-center justify-center gap-2 sm:w-auto"
              >
                <LocationIcon className="h-4 w-4" />
                Get directions
              </a>
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  )
}

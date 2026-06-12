import { Link } from 'react-router-dom'
import { HeartIcon } from '../components/icons'
import { BusinessCard } from '../components/business/BusinessCard'
import { AccountLayout } from '../components/layout/AccountLayout'
import { useApp } from '../context/AppContext'
import { getAllBusinesses } from '../data/catalog'

export function FavoritesPage() {
  const { favoriteIds } = useApp()
  const favorites = getAllBusinesses().filter((b) => favoriteIds.has(b.id))

  return (
    <AccountLayout>
      <div className="favorites-page pb-8">
        <h1 className="text-2xl font-bold tracking-tight text-brand-black">Favorites</h1>
        <p className="mt-1 text-sm text-brand-gray-500">Garages you have saved for later</p>

        {favorites.length === 0 ? (
          <div className="empty-state mt-8">
            <HeartIcon className="mx-auto mb-3 h-10 w-10 text-brand-gray-300" />
            <p className="text-lg font-semibold text-brand-black">No favorites yet</p>
            <p className="mt-2 text-sm text-brand-gray-500">
              Tap the heart on any venue to save it here.
            </p>
            <Link to="/search" className="btn-primary mt-6 inline-block">
              Discover venues
            </Link>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-2.5 sm:mt-8 sm:gap-6 lg:grid-cols-3">
            {favorites.map((b) => (
              <BusinessCard key={b.id} business={b} layout="grid" />
            ))}
          </div>
        )}
      </div>
    </AccountLayout>
  )
}

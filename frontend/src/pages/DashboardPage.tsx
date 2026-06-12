import { Link } from 'react-router-dom'
import { PageLayout } from '../components/layout/PageLayout'
import { BackLink } from '../components/ui/BackLink'
import { PathCard } from '../components/flow/PathCard'
import { useApp } from '../context/AppContext'
import { DASHBOARD_NAV_ITEMS } from '../data/dashboardNav'
import { useRequireAuth } from '../hooks/useRequireAuth'
import { vehicleLabel } from '../data/vehicles'

export function DashboardPage() {
  const { ready } = useRequireAuth('/dashboard')
  const { user, vehicles, bookings, quotes } = useApp()

  if (!ready) {
    return (
      <PageLayout>
        <div className="flex min-h-[40vh] items-center justify-center text-sm text-brand-gray-500">
          Loading…
        </div>
      </PageLayout>
    )
  }

  const upcoming = bookings.filter((b) => b.status === 'upcoming' || b.status === 'in_progress')

  return (
    <PageLayout>
      <div className="mx-auto max-w-3xl px-4 pb-16 pt-4 sm:px-6">
        <BackLink to="/" label="Home" />
        <h1 className="text-2xl font-bold text-brand-black">
          Hello, {user?.name?.split(' ')[0] ?? 'there'}
        </h1>
        <p className="mt-1 text-sm text-brand-gray-600">
          Comparison and custom quotes are in your profile menu under Services.
        </p>

        {vehicles.length > 0 && (
          <div className="mt-6 rounded-xl border border-brand-gray-200 bg-brand-gray-50/80 p-4">
            <p className="text-xs font-semibold uppercase text-brand-gray-500">Your glovebox</p>
            <ul className="mt-2 space-y-1">
              {vehicles.map((v) => (
                <li key={v.id} className="text-sm font-medium text-brand-black">
                  {vehicleLabel(v)}
                </li>
              ))}
            </ul>
          </div>
        )}

        {upcoming.length > 0 && (
          <div className="mt-4 rounded-xl border border-brand-primary/20 bg-brand-primary/5 p-4">
            <p className="text-sm font-semibold text-brand-black">
              {upcoming.length} upcoming appointment{upcoming.length > 1 ? 's' : ''}
            </p>
            <Link to="/appointments" className="mt-1 text-sm font-semibold text-brand-primary hover:underline">
              View appointments →
            </Link>
          </div>
        )}

        <div className="mt-8 space-y-4">
          {DASHBOARD_NAV_ITEMS.map((item, i) => (
            <PathCard
              key={item.path}
              step={i + 1}
              to={item.path}
              title={item.label}
              description={item.description ?? ''}
              icon={<item.Icon className="h-6 w-6" />}
            />
          ))}
        </div>

        {quotes.filter((q) => q.status === 'bid_received').length > 0 && (
          <Link
            to="/quotes"
            className="mt-6 block rounded-xl border border-brand-gray-200 bg-white p-4 text-sm font-semibold text-brand-primary hover:bg-brand-gray-50"
          >
            You have quotation bids waiting for review →
          </Link>
        )}
      </div>
    </PageLayout>
  )
}

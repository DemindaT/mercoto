import { Link } from 'react-router-dom'
import { AccountLayout } from '../components/layout/AccountLayout'
import { BackLink } from '../components/ui/BackLink'
import { useApp } from '../context/AppContext'
import { useRequireAuth } from '../hooks/useRequireAuth'
import { formatPrice } from '../data/catalog'
import { getQuoteJobTypeLabel } from '../data/flows'

export function QuotesPage() {
  const { ready } = useRequireAuth('/quotes')
  const { quotes } = useApp()

  if (!ready) return null

  return (
    <AccountLayout>
      <div className="pb-16">
        <BackLink to="/appointments?tab=quotations" label="Requested quotations" />
        <div className="mt-2 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-brand-black">Quotation requests</h1>
          <Link to="/quote/new" className="btn-primary px-4 py-2 text-sm">
            New request
          </Link>
        </div>
        {quotes.length === 0 ? (
          <p className="mt-8 text-center text-sm text-brand-gray-500">No quotation requests yet.</p>
        ) : (
          <ul className="mt-6 space-y-3">
            {quotes.map((q) => (
              <li key={q.id}>
                <Link
                  to={`/appointments?tab=quotations&quote=${q.id}`}
                  className="block rounded-xl border border-brand-gray-200 bg-white p-4 hover:border-brand-primary/30"
                >
                  <div className="flex justify-between gap-2">
                    <p className="font-bold text-brand-black">{q.businessName}</p>
                    <span className="text-xs font-semibold capitalize text-brand-primary">
                      {q.status.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-brand-gray-500">
                    {getQuoteJobTypeLabel(q.jobType)} · {q.vehicleLabel}
                  </p>
                  <p className="mt-1 line-clamp-2 text-sm text-brand-gray-600">{q.description}</p>
                  {q.bidAmount && (
                    <p className="mt-2 text-sm font-bold">{formatPrice(q.bidAmount)} bid</p>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </AccountLayout>
  )
}

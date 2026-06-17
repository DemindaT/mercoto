import { useMemo } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowRight, FileText, Inbox, Plus } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { useBusiness } from '../../context/BusinessContext'
import { BUSINESS_DASHBOARD_PATH, formatLKR } from '../../data/business'
import {
  filterQuotesByInbox,
  formatQuoteRelativeTime,
  isQuoteSent,
  mergePartnerQuotes,
  partnerStatusMeta,
  type QuoteInboxFilter,
} from '../../data/businessQuotes'
import { getQuoteJobTypeLabel } from '../../data/flows'
import { mergeQuoteSources } from '../../lib/businessApiMappers'
import { lineItemTotal } from '../../lib/businessBilling'
import { QuoteRequestPhotos } from '../../components/business/quotes/QuoteRequestPhotos'
import '../../business/business-quotes.css'

const FILTERS: { id: QuoteInboxFilter; label: string }[] = [
  { id: 'pending', label: 'Needs quote' },
  { id: 'sent', label: 'Sent' },
  { id: 'all', label: 'All' },
]

export function BusinessQuotesPage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const { quotes } = useApp()
  const { profile, quoteRequests } = useBusiness()

  const businessId = profile?.id ?? ''
  const filterParam = searchParams.get('filter') as QuoteInboxFilter | null
  const filter: QuoteInboxFilter = filterParam ?? 'pending'
  const selectedId = searchParams.get('quote')

  const allQuotes = useMemo(
    () => mergeQuoteSources(quoteRequests, mergePartnerQuotes(quotes, businessId)),
    [quoteRequests, quotes, businessId],
  )
  const filtered = useMemo(
    () => filterQuotesByInbox(allQuotes, filter),
    [allQuotes, filter],
  )

  const selected =
    filtered.find((q) => q.id === selectedId) ??
    filtered.find((q) => q.status === 'pending') ??
    filtered[0]

  const setFilter = (next: QuoteInboxFilter) => {
    setSearchParams((prev) => {
      const p = new URLSearchParams(prev)
      p.set('filter', next)
      p.delete('quote')
      return p
    })
  }

  const selectQuote = (id: string) => {
    setSearchParams((prev) => {
      const p = new URLSearchParams(prev)
      p.set('filter', filter)
      p.set('quote', id)
      return p
    })
  }

  const openQuote = (quoteId: string, sent: boolean) => {
    navigate(
      sent
        ? `${BUSINESS_DASHBOARD_PATH}/quotes/${quoteId}`
        : `${BUSINESS_DASHBOARD_PATH}/quotes/${quoteId}/build`,
    )
  }

  return (
    <div className="biz-quotes biz-quotes--simple">
      <div className="biz-quotes__mesh" aria-hidden />

      <header className="biz-quotes__header biz-quotes__header--simple">
        <h1 className="biz-quotes__title">Quotes</h1>
        <Link to={`${BUSINESS_DASHBOARD_PATH}/quotes/new`} className="biz-quotes__cta">
          <Plus className="h-4 w-4" aria-hidden />
          Create quote
        </Link>
      </header>

      <div className="biz-quotes__filters" role="tablist" aria-label="Filter quotes">
        {FILTERS.map((f) => {
          const count = filterQuotesByInbox(allQuotes, f.id).length
          return (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={filter === f.id}
              className={`biz-quotes__filter ${filter === f.id ? 'biz-quotes__filter--active' : ''}`}
              onClick={() => setFilter(f.id)}
            >
              {f.label}
              <span className="biz-quotes__filter-count">{count}</span>
            </button>
          )
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="biz-quotes__empty">
          <Inbox className="h-9 w-9" strokeWidth={1.25} aria-hidden />
          <p>Nothing here yet.</p>
        </div>
      ) : (
        <div className="biz-quotes__layout">
          <section className="biz-quotes__list-panel" aria-label="Requests">
            <ul className="biz-quotes__list">
              {filtered.map((quote) => {
                const meta = partnerStatusMeta(quote.status)
                const sent = isQuoteSent(quote.status)
                return (
                  <li key={quote.id} className="biz-quotes__list-item">
                    <button
                      type="button"
                      className={`biz-quotes__card biz-quotes__card--simple ${selected?.id === quote.id ? 'biz-quotes__card--active' : ''}`}
                      onClick={() => {
                        if (window.innerWidth < 1024) {
                          openQuote(quote.id, sent)
                          return
                        }
                        selectQuote(quote.id)
                      }}
                    >
                      <span className="biz-quotes__card-vehicle">{quote.vehicleLabel}</span>
                      <span className="biz-quotes__card-row">
                        <span className={`biz-quotes__badge biz-quotes__badge--${meta.tone}`}>
                          {meta.label}
                        </span>
                        <span className="biz-quotes__chip">{getQuoteJobTypeLabel(quote.jobType)}</span>
                        <span className="biz-quotes__card-time">
                          {formatQuoteRelativeTime(quote.createdAt)}
                        </span>
                      </span>
                      {quote.bidAmount != null && sent && (
                        <span className="biz-quotes__card-price">{formatLKR(quote.bidAmount)}</span>
                      )}
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>

          <section className="biz-quotes__detail-panel" aria-label="Preview">
            {!selected ? (
              <div className="biz-quotes__detail-empty">
                <FileText className="h-8 w-8" strokeWidth={1.25} aria-hidden />
                <p>Select a request</p>
              </div>
            ) : (
              <>
                <div className="biz-quotes__detail-head biz-quotes__detail-head--simple">
                  <h2>{selected.vehicleLabel}</h2>
                  <span className={`biz-quotes__badge biz-quotes__badge--${partnerStatusMeta(selected.status).tone}`}>
                    {partnerStatusMeta(selected.status).label}
                  </span>
                </div>

                <div className="biz-quotes__detail-body">
                  <p className="biz-quotes__detail-text biz-quotes__detail-text--clamp">
                    {selected.description}
                  </p>
                  <p className="biz-quotes__detail-mini">
                    {getQuoteJobTypeLabel(selected.jobType)}
                  </p>

                  {selected.photoUrls.length > 0 && (
                    <QuoteRequestPhotos
                      photoUrls={selected.photoUrls}
                      size="sm"
                      className="biz-quotes__detail-photos"
                    />
                  )}

                  {isQuoteSent(selected.status) && selected.digitalQuote?.lineItems?.length ? (
                    <div className="biz-quotes__detail-lines">
                      <p className="biz-quotes__detail-lines-title">Line items sent</p>
                      <ul className="biz-quotes__detail-lines-list">
                        {selected.digitalQuote.lineItems
                          .filter((row) => row.description.trim())
                          .map((row, index) => (
                            <li key={row.id}>
                              <div>
                                <span className="biz-quotes__detail-line-label">Item {index + 1}</span>
                                <span>{row.description.trim()}</span>
                                <span className="biz-quotes__detail-line-meta">
                                  {row.quantity} × {formatLKR(row.unitPrice)}
                                </span>
                              </div>
                              <span>{formatLKR(lineItemTotal(row))}</span>
                            </li>
                          ))}
                      </ul>
                      <p className="biz-quotes__detail-price">
                        Total {formatLKR(selected.digitalQuote.grandTotal)}
                      </p>
                    </div>
                  ) : selected.bidAmount != null && isQuoteSent(selected.status) ? (
                    <p className="biz-quotes__detail-price">{formatLKR(selected.bidAmount)}</p>
                  ) : null}
                </div>

                <div className="biz-quotes__detail-actions">
                  {isQuoteSent(selected.status) ? (
                    <Link
                      to={`${BUSINESS_DASHBOARD_PATH}/quotes/${selected.id}`}
                      className="biz-quotes__cta"
                    >
                      View sent quote
                      <ArrowRight className="h-4 w-4" aria-hidden />
                    </Link>
                  ) : (
                    <Link
                      to={`${BUSINESS_DASHBOARD_PATH}/quotes/${selected.id}/build`}
                      className="biz-quotes__cta"
                    >
                      Build quote
                      <ArrowRight className="h-4 w-4" aria-hidden />
                    </Link>
                  )}
                </div>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  )
}

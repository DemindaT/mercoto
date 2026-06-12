import type { QuoteRequest, QuoteStatus } from '../../data/flows'
import { QUOTE_STATUS_LABELS, getQuoteJobTypeLabel } from '../../data/flows'
import { formatPrice } from '../../data/catalog'

type Props = {
  quotes: QuoteRequest[]
  selectedId?: string
  onSelect: (quoteId: string) => void
  emptyMessage?: string
}

export function QuoteRequestList({ quotes, selectedId, onSelect, emptyMessage }: Props) {
  if (quotes.length === 0) {
    return (
      <p className="text-sm text-brand-gray-500">
        {emptyMessage ?? 'No quotation requests yet.'}
      </p>
    )
  }

  const sorted = [...quotes].sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  return (
    <ul className="activity-list">
      {sorted.map((q) => (
        <QuoteListItem
          key={q.id}
          quote={q}
          selected={q.id === selectedId}
          onSelect={() => onSelect(q.id)}
        />
      ))}
    </ul>
  )
}

function QuoteListItem({
  quote,
  selected,
  onSelect,
}: {
  quote: QuoteRequest
  selected: boolean
  onSelect: () => void
}) {
  const meta = QUOTE_STATUS_LABELS[quote.status as QuoteStatus]
  const dateLine = new Date(quote.createdAt).toLocaleDateString('en-LK', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
  const detailLine =
    quote.bidAmount != null
      ? `${formatPrice(quote.bidAmount)} · ${meta?.label ?? quote.status}`
      : `${meta?.label ?? quote.status}`

  return (
    <li>
      <button
        type="button"
        onClick={onSelect}
        className={`activity-list-item ${selected ? 'activity-list-item--selected' : ''}`}
      >
        <div className="activity-list-item__media">
          <img alt="" className="activity-list-item__thumb" src={quote.businessImageUrl} />
        </div>
        <div className="activity-list-item__content">
          <p className="activity-list-item__title">{quote.businessName}</p>
          <p className="activity-list-item__meta">{dateLine}</p>
          <p className="activity-list-item__meta">
            {getQuoteJobTypeLabel(quote.jobType)} · {detailLine}
          </p>
          <span className="activity-list-item__link">View quote</span>
        </div>
      </button>
    </li>
  )
}

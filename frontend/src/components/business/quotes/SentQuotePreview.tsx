import { formatLKR } from '../../../data/business'
import type { QuoteRequest } from '../../../data/flows'
import { getQuoteJobTypeLabel } from '../../../data/flows'
import { lineItemTotal } from '../../../lib/businessBilling'
import { formatQuoteRelativeTime } from '../../../data/businessQuotes'

type Props = {
  quote: QuoteRequest
  workshopName?: string
  compact?: boolean
}

export function SentQuotePreview({ quote, workshopName, compact = false }: Props) {
  const digital = quote.digitalQuote
  const sentAt = digital?.sentAt ?? quote.createdAt
  const grandTotal = digital?.grandTotal ?? quote.bidAmount ?? 0
  const subtotal = digital?.subtotal ?? grandTotal
  const tax = digital?.tax ?? 0
  const lineItems = (digital?.lineItems ?? []).filter((row) => row.description.trim())

  return (
    <article className={`biz-quote-preview ${compact ? 'biz-quote-preview--compact' : ''}`}>
      <header className="biz-quote-preview__head">
        <div>
          <p className="biz-quote-preview__label">Digital quotation</p>
          <h2 className="biz-quote-preview__vehicle">{quote.vehicleLabel}</h2>
          <p className="biz-quote-preview__meta">
            {getQuoteJobTypeLabel(quote.jobType)}
            {workshopName ? ` · ${workshopName}` : ''}
          </p>
        </div>
        <div className="biz-quote-preview__stamp">
          <span className="biz-quote-preview__sent-badge">Sent</span>
          <time className="biz-quote-preview__date" dateTime={sentAt}>
            {formatQuoteRelativeTime(sentAt)}
          </time>
        </div>
      </header>

      <section className="biz-quote-preview__lines">
        {lineItems.length > 0 ? (
          <ul className="biz-quote-preview__items">
            {lineItems.map((row, index) => (
              <li key={row.id} className="biz-quote-preview__item">
                <div className="biz-quote-preview__item-main">
                  <p className="biz-quote-preview__item-label">Item {index + 1}</p>
                  <p className="biz-quote-preview__item-name">{row.description.trim()}</p>
                  <p className="biz-quote-preview__item-meta">
                    {row.quantity} × {formatLKR(row.unitPrice)}
                  </p>
                </div>
                <p className="biz-quote-preview__item-total">{formatLKR(lineItemTotal(row))}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="biz-quote-preview__fallback">
            Quote total sent — line item detail not stored for this quote.
          </p>
        )}
      </section>

      <dl className="biz-quote-preview__totals">
        <div>
          <dt>Subtotal</dt>
          <dd>{formatLKR(subtotal)}</dd>
        </div>
        {tax > 0 && (
          <div>
            <dt>Tax</dt>
            <dd>{formatLKR(tax)}</dd>
          </div>
        )}
        <div className="biz-quote-preview__grand">
          <dt>Total</dt>
          <dd>{formatLKR(grandTotal)}</dd>
        </div>
      </dl>

      {digital?.invoiceNotes?.trim() && (
        <section className="biz-quote-preview__notes">
          <h3>Special notes</h3>
          <p>{digital.invoiceNotes.trim()}</p>
        </section>
      )}
    </article>
  )
}

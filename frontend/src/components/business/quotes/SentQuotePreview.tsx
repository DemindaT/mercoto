import { formatLKR } from '../../../data/business'
import type { QuoteRequest } from '../../../data/flows'
import { getQuoteJobTypeLabel } from '../../../data/flows'
import { lineItemTotal } from '../../../lib/businessBilling'
import type { QuoteWorkshopBranding } from '../../../lib/quoteDocument'
import { QuoteLetterhead } from './QuoteLetterhead'

type Props = {
  quote: QuoteRequest
  branding?: QuoteWorkshopBranding
  workshopName?: string
  compact?: boolean
}

function quoteRef(id: string): string {
  return id.replace(/-/g, '').slice(0, 8).toUpperCase()
}

export function SentQuotePreview({ quote, branding, workshopName, compact = false }: Props) {
  const digital = quote.digitalQuote
  const sentAt = digital?.sentAt ?? quote.createdAt
  const grandTotal = digital?.grandTotal ?? quote.bidAmount ?? 0
  const subtotal = digital?.subtotal ?? grandTotal
  const tax = digital?.tax ?? 0
  const taxRate = digital?.taxRate
  const discountAmount = digital?.discountAmount ?? 0
  const lineItems = (digital?.lineItems ?? []).filter((row) => row.description.trim())

  const letterhead: QuoteWorkshopBranding = branding ?? {
    name: workshopName ?? quote.businessName ?? 'Workshop',
    logoUrl: quote.businessImageUrl,
  }

  const sentLabel = new Date(sentAt).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
  const validUntilLabel = digital?.validUntil
    ? new Date(digital.validUntil).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : undefined

  return (
    <article className={`biz-quote-preview ${compact ? 'biz-quote-preview--compact' : ''}`}>
      <QuoteLetterhead
        branding={letterhead}
        quoteRef={quoteRef(quote.id)}
        sentLabel={sentLabel}
        validUntilLabel={validUntilLabel}
      />

      <div className="biz-quote-preview__body">
        <div className="biz-quote-preview__meta-grid">
          <div>
            <p className="biz-quote-preview__meta-label">Vehicle / plate</p>
            <p className="biz-quote-preview__meta-value">{quote.vehicleLabel}</p>
          </div>
          <div>
            <p className="biz-quote-preview__meta-label">Service type</p>
            <p className="biz-quote-preview__meta-value">{getQuoteJobTypeLabel(quote.jobType)}</p>
          </div>
          <div className="biz-quote-preview__meta-wide">
            <p className="biz-quote-preview__meta-label">Work description</p>
            <p className="biz-quote-preview__meta-value">{quote.description}</p>
          </div>
        </div>

        <section className="biz-quote-preview__lines">
          {lineItems.length > 0 ? (
            <table className="biz-quote-preview__table">
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Qty</th>
                  <th>Unit</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {lineItems.map((row, index) => (
                  <tr key={row.id}>
                    <td>
                      <span className="biz-quote-preview__item-index">{index + 1}.</span>{' '}
                      {row.description.trim()}
                    </td>
                    <td>{row.quantity}</td>
                    <td>{formatLKR(row.unitPrice)}</td>
                    <td>{formatLKR(lineItemTotal(row))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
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
          {discountAmount > 0 && (
            <div className="biz-quote-preview__totals-row--discount">
              <dt>
                Discount
                {digital?.discountType === 'percent' && digital.discountValue != null
                  ? ` (${digital.discountValue}%)`
                  : ''}
              </dt>
              <dd>−{formatLKR(discountAmount)}</dd>
            </div>
          )}
          {tax > 0 && (
            <div>
              <dt>Tax{taxRate != null ? ` (${Math.round(taxRate * 100)}%)` : ''}</dt>
              <dd>{formatLKR(tax)}</dd>
            </div>
          )}
          <div className="biz-quote-preview__grand">
            <dt>Total due</dt>
            <dd>{formatLKR(grandTotal)}</dd>
          </div>
        </dl>

        {digital?.invoiceNotes?.trim() && (
          <section className="biz-quote-preview__notes">
            <h3>Notes</h3>
            <p>{digital.invoiceNotes.trim()}</p>
          </section>
        )}
      </div>
    </article>
  )
}

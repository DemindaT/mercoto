import { useMemo, useState } from 'react'
import { ImageIcon, Plus, Send, Trash2 } from 'lucide-react'
import { QuoteRequestPhotos } from '../quotes/QuoteRequestPhotos'
import { formatLKR } from '../../../data/business'
import {
  calcQuoteTotals,
  createEmptyLineItem,
  BUSINESS_VAT_RATE,
  lineItemTotal,
  type QuoteLineItem,
} from '../../../lib/businessBilling'

export type QuoteBuilderRequest = {
  customerName?: string
  vehicleLabel?: string
  jobTypeLabel?: string
  description: string
  photoUrls: string[]
}

export type DigitalQuotePayload = {
  lineItems: QuoteLineItem[]
  subtotal: number
  tax: number
  grandTotal: number
  invoiceNotes?: string
}

type Props = {
  request: QuoteBuilderRequest
  taxRate?: number
  onSend?: (payload: DigitalQuotePayload) => void
}

export function QuoteBuilder({ request, taxRate = BUSINESS_VAT_RATE, onSend }: Props) {
  const [lineItems, setLineItems] = useState<QuoteLineItem[]>([createEmptyLineItem()])
  const [invoiceNotes, setInvoiceNotes] = useState('')
  const [sending, setSending] = useState(false)

  const totals = useMemo(() => calcQuoteTotals(lineItems, taxRate), [lineItems, taxRate])

  const updateRow = (id: string, patch: Partial<QuoteLineItem>) => {
    setLineItems((rows) => rows.map((r) => (r.id === id ? { ...r, ...patch } : r)))
  }

  const addRow = () => setLineItems((rows) => [...rows, createEmptyLineItem()])

  const removeRow = (id: string) => {
    setLineItems((rows) => (rows.length <= 1 ? rows : rows.filter((r) => r.id !== id)))
  }

  const canSend =
    lineItems.some((r) => r.description.trim() && lineItemTotal(r) > 0) && totals.grandTotal > 0

  const handleSend = () => {
    if (!canSend || sending) return
    setSending(true)
    const payload: DigitalQuotePayload = {
      lineItems: lineItems.filter((r) => r.description.trim()),
      ...totals,
      invoiceNotes: invoiceNotes.trim() || undefined,
    }
    onSend?.(payload)
  }

  return (
    <div className="biz-quote-builder">
      <section className="biz-quote-builder__request">
        <div className="biz-quote-builder__scroll">
          <p className="biz-quotes__detail-text">{request.description}</p>
          {request.photoUrls.length > 0 ? (
            <QuoteRequestPhotos photoUrls={request.photoUrls} size="sm" className="biz-quote-builder__photos" />
          ) : (
            <div className="biz-quote-builder__no-photos">
              <ImageIcon className="h-7 w-7" strokeWidth={1.25} aria-hidden />
              <p>No photos attached</p>
            </div>
          )}
        </div>
      </section>

      <section className="biz-quote-builder__compose">
        <div className="biz-quote-builder__section-head">
          <h2>Line items</h2>
        </div>

        <div className="biz-quote-builder__scroll">
          <div className="biz-quote-builder__line-table">
            <div className="biz-quote-builder__line-head">
              <span>Description</span>
              <span>Qty</span>
              <span>Unit</span>
              <span>Total</span>
              <span />
            </div>
            {lineItems.map((row) => (
              <div key={row.id} className="biz-quote-builder__line-row">
                <input
                  type="text"
                  value={row.description}
                  onChange={(e) => updateRow(row.id, { description: e.target.value })}
                  placeholder="Labour, parts…"
                  className="biz-quote-builder__input"
                />
                <input
                  type="number"
                  min={0}
                  step={1}
                  value={row.quantity || ''}
                  onChange={(e) =>
                    updateRow(row.id, { quantity: Number.parseFloat(e.target.value) || 0 })
                  }
                  className="biz-quote-builder__input biz-quote-builder__input--num"
                />
                <input
                  type="number"
                  min={0}
                  step={100}
                  value={row.unitPrice || ''}
                  onChange={(e) =>
                    updateRow(row.id, { unitPrice: Number.parseFloat(e.target.value) || 0 })
                  }
                  className="biz-quote-builder__input biz-quote-builder__input--money"
                />
                <p className="biz-quote-builder__line-total">{formatLKR(lineItemTotal(row))}</p>
                <button
                  type="button"
                  onClick={() => removeRow(row.id)}
                  className="biz-quote-builder__remove"
                  disabled={lineItems.length <= 1}
                  aria-label="Remove line"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          <button type="button" onClick={addRow} className="biz-quote-builder__add-row">
            <Plus className="h-4 w-4" aria-hidden />
            Add line
          </button>

          <label className="biz-quote-builder__notes-field">
            <span>Special notes for customer</span>
            <textarea
              value={invoiceNotes}
              onChange={(e) => setInvoiceNotes(e.target.value)}
              placeholder="Warranty, pickup time, parts lead time…"
              className="biz-quote-builder__notes-input"
              rows={3}
            />
          </label>
        </div>

        <div className="biz-quote-builder__footer">
          <dl className="biz-quote-builder__totals">
            <div>
              <dt>Subtotal</dt>
              <dd>{formatLKR(totals.subtotal)}</dd>
            </div>
            <div>
              <dt>Tax ({Math.round(taxRate * 100)}%)</dt>
              <dd>{formatLKR(totals.tax)}</dd>
            </div>
            <div>
              <dt>Total</dt>
              <dd>{formatLKR(totals.grandTotal)}</dd>
            </div>
          </dl>

          <button
            type="button"
            disabled={!canSend || sending}
            onClick={handleSend}
            className="biz-quote-builder__send"
          >
            <Send className="h-5 w-5" aria-hidden />
            {sending ? 'Sending…' : 'Send quote'}
          </button>
        </div>
      </section>
    </div>
  )
}

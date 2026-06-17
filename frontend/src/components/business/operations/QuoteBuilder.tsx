import { useMemo, useState } from 'react'
import { CalendarDays, ImageIcon, Percent, Plus, Send, Tag, Trash2 } from 'lucide-react'
import { QuoteRequestPhotos } from '../quotes/QuoteRequestPhotos'
import { formatLKR } from '../../../data/business'
import {
  calcQuoteTotals,
  createEmptyLineItem,
  BUSINESS_VAT_RATE,
  lineItemTotal,
  type QuoteDiscountType,
  type QuoteLineItem,
  type QuotePricingInput,
} from '../../../lib/businessBilling'
import {
  activeValidityPreset,
  dateInputToUtcIso,
  defaultValidUntilInputValue,
  minValidUntilInputValue,
  VALIDITY_PRESETS,
  validityFromPreset,
} from '../../../lib/quoteValidity'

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
  discountAmount: number
  discountType?: QuoteDiscountType
  discountValue?: number
  tax: number
  taxRate: number
  grandTotal: number
  invoiceNotes?: string
  validUntil: string
}

type Props = {
  request: QuoteBuilderRequest
  compact?: boolean
  showSummary?: boolean
  showPricingControls?: boolean
  sendLabel?: string
  onSend?: (payload: DigitalQuotePayload) => void
}

const TAX_PRESETS = [0, 8, 15, 18]

export function QuoteBuilder({
  request,
  compact = false,
  showSummary = true,
  showPricingControls = true,
  sendLabel = 'Send quote',
  onSend,
}: Props) {
  const [lineItems, setLineItems] = useState<QuoteLineItem[]>([createEmptyLineItem()])
  const [invoiceNotes, setInvoiceNotes] = useState('')
  const [sending, setSending] = useState(false)
  const [taxEnabled, setTaxEnabled] = useState(true)
  const [taxPercent, setTaxPercent] = useState(Math.round(BUSINESS_VAT_RATE * 100))
  const [discountEnabled, setDiscountEnabled] = useState(false)
  const [discountType, setDiscountType] = useState<QuoteDiscountType>('fixed')
  const [discountValue, setDiscountValue] = useState(0)
  const [validUntil, setValidUntil] = useState(defaultValidUntilInputValue)

  const activePreset = useMemo(() => activeValidityPreset(validUntil), [validUntil])

  const pricing = useMemo<QuotePricingInput>(
    () => ({
      taxEnabled: showPricingControls ? taxEnabled : true,
      taxRate: taxPercent / 100,
      discountEnabled: showPricingControls && discountEnabled,
      discountType,
      discountValue,
    }),
    [showPricingControls, taxEnabled, taxPercent, discountEnabled, discountType, discountValue],
  )

  const totals = useMemo(() => calcQuoteTotals(lineItems, pricing), [lineItems, pricing])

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
      subtotal: totals.subtotal,
      discountAmount: totals.discountAmount,
      discountType: totals.discountType,
      discountValue: totals.discountValue,
      tax: totals.tax,
      taxRate: totals.taxRate,
      grandTotal: totals.grandTotal,
      invoiceNotes: invoiceNotes.trim() || undefined,
      validUntil: dateInputToUtcIso(validUntil),
    }
    onSend?.(payload)
  }

  return (
    <div className={`biz-quote-builder ${compact ? 'biz-quote-builder--compact' : ''}`}>
      {!compact && (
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
      )}

      {compact && showSummary && (
        <section className="biz-quote-builder__summary">
          <p className="biz-quote-builder__summary-vehicle">{request.vehicleLabel}</p>
          <p className="biz-quote-builder__summary-meta">{request.jobTypeLabel}</p>
          <p className="biz-quote-builder__summary-desc">{request.description}</p>
        </section>
      )}

      <section className="biz-quote-builder__compose">
        <div className="biz-quote-builder__section-head">
          <h2>Line items</h2>
          <p>Add labour, parts, and services. Adjust tax or discounts below.</p>
        </div>

        <div className="biz-quote-builder__scroll">
          <div className="biz-quote-builder__line-table">
            <div className="biz-quote-builder__line-head">
              <span>Description</span>
              <span>Qty</span>
              <span>Unit price</span>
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
                  aria-label="Quantity"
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
                  aria-label="Unit price"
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
            Add line item
          </button>

          {showPricingControls && (
            <section className="biz-quote-pricing" aria-label="Tax and discount">
              <div className={`biz-quote-pricing__block ${taxEnabled ? 'biz-quote-pricing__block--on' : ''}`}>
                <div className="biz-quote-pricing__head">
                  <label className="biz-quote-pricing__toggle">
                    <input
                      type="checkbox"
                      className="biz-quote-pricing__checkbox"
                      checked={taxEnabled}
                      onChange={(e) => setTaxEnabled(e.target.checked)}
                    />
                    <span className="biz-quote-pricing__switch" aria-hidden />
                    <span className="biz-quote-pricing__toggle-text">Apply tax</span>
                  </label>
                  {taxEnabled && (
                    <div className="biz-quote-pricing__rate">
                      <input
                        type="number"
                        min={0}
                        max={100}
                        step={0.5}
                        value={taxPercent}
                        onChange={(e) =>
                          setTaxPercent(
                            Math.max(0, Math.min(100, Number.parseFloat(e.target.value) || 0)),
                          )
                        }
                        className="biz-quote-pricing__input biz-quote-pricing__input--rate"
                        aria-label="Tax percentage"
                      />
                      <span className="biz-quote-pricing__suffix">%</span>
                    </div>
                  )}
                </div>
                {taxEnabled && (
                  <div className="biz-quote-pricing__presets">
                    {TAX_PRESETS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        className={`biz-quote-pricing__preset ${taxPercent === preset ? 'biz-quote-pricing__preset--active' : ''}`}
                        onClick={() => {
                          setTaxPercent(preset)
                          setTaxEnabled(preset > 0)
                        }}
                      >
                        {preset}%
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className={`biz-quote-pricing__block ${discountEnabled ? 'biz-quote-pricing__block--on' : ''}`}>
                <div className="biz-quote-pricing__head">
                  <label className="biz-quote-pricing__toggle">
                    <input
                      type="checkbox"
                      className="biz-quote-pricing__checkbox"
                      checked={discountEnabled}
                      onChange={(e) => setDiscountEnabled(e.target.checked)}
                    />
                    <span className="biz-quote-pricing__switch" aria-hidden />
                    <Tag className="h-4 w-4 biz-quote-pricing__toggle-icon" aria-hidden />
                    <span className="biz-quote-pricing__toggle-text">Add discount</span>
                  </label>
                </div>
                {discountEnabled && (
                  <div className="biz-quote-pricing__discount">
                    <div className="biz-quote-pricing__discount-type" role="group" aria-label="Discount type">
                      <button
                        type="button"
                        className={`biz-quote-pricing__type-btn ${discountType === 'fixed' ? 'biz-quote-pricing__type-btn--active' : ''}`}
                        onClick={() => setDiscountType('fixed')}
                      >
                        LKR amount
                      </button>
                      <button
                        type="button"
                        className={`biz-quote-pricing__type-btn ${discountType === 'percent' ? 'biz-quote-pricing__type-btn--active' : ''}`}
                        onClick={() => setDiscountType('percent')}
                      >
                        <Percent className="h-3.5 w-3.5" aria-hidden />
                        Percent
                      </button>
                    </div>
                    <div className="biz-quote-pricing__discount-value">
                      {discountType === 'fixed' && (
                        <span className="biz-quote-pricing__prefix">LKR</span>
                      )}
                      <input
                        type="number"
                        min={0}
                        max={discountType === 'percent' ? 100 : undefined}
                        step={discountType === 'percent' ? 1 : 100}
                        value={discountValue || ''}
                        onChange={(e) =>
                          setDiscountValue(Math.max(0, Number.parseFloat(e.target.value) || 0))
                        }
                        className={`biz-quote-pricing__input ${discountType === 'fixed' ? 'biz-quote-pricing__input--wide' : 'biz-quote-pricing__input--rate'}`}
                        placeholder={discountType === 'percent' ? '10' : '5000'}
                        aria-label="Discount value"
                      />
                      {discountType === 'percent' && (
                        <span className="biz-quote-pricing__suffix">%</span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}

          <section className="biz-quote-validity" aria-label="Quote validity">
            <div className="biz-quote-validity__head">
              <CalendarDays className="h-4 w-4" aria-hidden />
              <div>
                <h3>Valid until</h3>
                <p>How long this quotation stays open for the customer.</p>
              </div>
            </div>
            <input
              type="date"
              value={validUntil}
              min={minValidUntilInputValue()}
              onChange={(e) => setValidUntil(e.target.value)}
              className="biz-quote-validity__date"
              aria-label="Quote valid until date"
            />
            <div className="biz-quote-validity__presets" role="group" aria-label="Quick validity periods">
              {VALIDITY_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  className={`biz-quote-validity__preset ${activePreset === preset.id ? 'biz-quote-validity__preset--active' : ''}`}
                  onClick={() => setValidUntil(validityFromPreset(preset.id))}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </section>

          <label className="biz-quote-builder__notes-field">
            <span>Notes for customer</span>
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
            {totals.discountAmount > 0 && (
              <div className="biz-quote-builder__totals-row--discount">
                <dt>
                  Discount
                  {totals.discountType === 'percent' && totals.discountValue != null
                    ? ` (${totals.discountValue}%)`
                    : ''}
                </dt>
                <dd>−{formatLKR(totals.discountAmount)}</dd>
              </div>
            )}
            {showPricingControls && taxEnabled && (
              <div>
                <dt>Tax ({Math.round(totals.taxRate * 100)}%)</dt>
                <dd>{formatLKR(totals.tax)}</dd>
              </div>
            )}
            {!showPricingControls && totals.tax > 0 && (
              <div>
                <dt>Tax ({Math.round(totals.taxRate * 100)}%)</dt>
                <dd>{formatLKR(totals.tax)}</dd>
              </div>
            )}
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
            {sending ? 'Sending…' : sendLabel}
          </button>
        </div>
      </section>
    </div>
  )
}

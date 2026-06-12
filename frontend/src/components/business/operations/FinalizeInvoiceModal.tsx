import { useEffect, useMemo, useState } from 'react'
import { Lock, Plus, Trash2, X } from 'lucide-react'
import { formatPrice } from '../../../data/catalog'
import {
  calcQuoteTotals,
  createEmptyLineItem,
  formatEstimateRange,
  BUSINESS_VAT_RATE,
  lineItemTotal,
  type QuoteLineItem,
} from '../../../lib/businessBilling'

type Props = {
  open: boolean
  onClose: () => void
  jobLabel: string
  estimatedMin: number
  estimatedMax: number
  initialLineItems?: QuoteLineItem[]
  onLock?: (payload: {
    lineItems: QuoteLineItem[]
    subtotal: number
    tax: number
    grandTotal: number
  }) => void
}

export function FinalizeInvoiceModal({
  open,
  onClose,
  jobLabel,
  estimatedMin,
  estimatedMax,
  initialLineItems,
  onLock,
}: Props) {
  const [lineItems, setLineItems] = useState<QuoteLineItem[]>(() =>
    initialLineItems?.length ? initialLineItems : [createEmptyLineItem()],
  )
  const [locking, setLocking] = useState(false)

  useEffect(() => {
    if (!open) return
    setLineItems(
      initialLineItems?.length
        ? initialLineItems.map((r) => ({ ...r }))
        : [
            {
              ...createEmptyLineItem(),
              description: 'Labour & parts (final)',
              quantity: 1,
              unitPrice: Math.round((estimatedMin + estimatedMax) / 2),
            },
          ],
    )
  }, [open, estimatedMin, estimatedMax, initialLineItems])

  const totals = useMemo(() => calcQuoteTotals(lineItems, BUSINESS_VAT_RATE), [lineItems])

  if (!open) return null

  const updateRow = (id: string, patch: Partial<QuoteLineItem>) => {
    setLineItems((rows) => rows.map((r) => (r.id === id ? { ...r, ...patch } : r)))
  }

  const addRow = () => setLineItems((rows) => [...rows, createEmptyLineItem()])
  const removeRow = (id: string) => {
    setLineItems((rows) => (rows.length <= 1 ? rows : rows.filter((r) => r.id !== id)))
  }

  const canLock = lineItems.some((r) => r.description.trim() && lineItemTotal(r) > 0)

  const handleLock = () => {
    if (!canLock) return
    setLocking(true)
    const payload = {
      lineItems: lineItems.filter((r) => r.description.trim()),
      ...totals,
    }
    onLock?.(payload)
    setTimeout(() => {
      setLocking(false)
      onClose()
    }, 500)
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-black/70 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="finalize-invoice-title"
    >
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl border border-white/10 bg-[#14181f] text-white shadow-2xl sm:rounded-2xl">
        <header className="flex items-start justify-between gap-4 border-b border-white/10 px-5 py-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-amber-400">
              Ready for QC — finalize invoice
            </p>
            <h2 id="finalize-invoice-title" className="mt-1 text-lg font-bold">
              {jobLabel}
            </h2>
            <p className="mt-1 text-sm text-white/60">
              Original estimate:{' '}
              <span className="font-semibold text-white">
                {formatEstimateRange(estimatedMin, estimatedMax, formatPrice)}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-white/60 hover:bg-white/10 hover:text-white"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          <p className="text-sm text-white/70">
            Enter exact quantities and final prices used on the job card. This locks the invoice
            sent to the customer.
          </p>

          <div className="mt-4 overflow-hidden rounded-xl border border-white/10 bg-white/5">
            <div className="grid grid-cols-[1fr_3.5rem_5.5rem_5rem_2rem] gap-2 border-b border-white/10 px-3 py-2 text-[0.65rem] font-bold uppercase tracking-wider text-white/45">
              <span>Item</span>
              <span className="text-center">Qty</span>
              <span className="text-right">Unit</span>
              <span className="text-right">Total</span>
              <span />
            </div>
            <ul className="divide-y divide-white/10">
              {lineItems.map((row) => (
                <li
                  key={row.id}
                  className="grid grid-cols-[1fr_3.5rem_5.5rem_5rem_2rem] items-center gap-2 px-3 py-2.5"
                >
                  <input
                    type="text"
                    value={row.description}
                    onChange={(e) => updateRow(row.id, { description: e.target.value })}
                    className="min-w-0 rounded-lg border border-white/15 bg-[#0f1419] px-2 py-1.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                  />
                  <input
                    type="number"
                    min={0}
                    value={row.quantity || ''}
                    onChange={(e) =>
                      updateRow(row.id, {
                        quantity: Number.parseFloat(e.target.value) || 0,
                      })
                    }
                    className="w-full rounded-lg border border-white/15 bg-[#0f1419] px-1 py-1.5 text-center text-sm tabular-nums text-white focus:border-violet-500 focus:outline-none"
                  />
                  <input
                    type="number"
                    min={0}
                    step={100}
                    value={row.unitPrice || ''}
                    onChange={(e) =>
                      updateRow(row.id, {
                        unitPrice: Number.parseFloat(e.target.value) || 0,
                      })
                    }
                    className="w-full rounded-lg border border-white/15 bg-[#0f1419] px-2 py-1.5 text-right text-sm tabular-nums text-white focus:border-violet-500 focus:outline-none"
                  />
                  <span className="text-right text-sm font-semibold tabular-nums">
                    {formatPrice(lineItemTotal(row))}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeRow(row.id)}
                    disabled={lineItems.length <= 1}
                    className="text-white/40 hover:text-red-400 disabled:opacity-30"
                    aria-label="Remove"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <button
            type="button"
            onClick={addRow}
            className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-violet-300 hover:text-violet-200"
          >
            <Plus className="h-4 w-4" />
            Add final line
          </button>

          <dl className="mt-5 space-y-1.5 rounded-xl border border-white/10 bg-white/5 p-4 text-sm">
            <div className="flex justify-between text-white/70">
              <dt>Subtotal</dt>
              <dd className="font-semibold tabular-nums text-white">
                {formatPrice(totals.subtotal)}
              </dd>
            </div>
            <div className="flex justify-between text-white/70">
              <dt>Tax</dt>
              <dd className="font-semibold tabular-nums text-white">{formatPrice(totals.tax)}</dd>
            </div>
            <div className="flex justify-between border-t border-white/10 pt-2 text-base">
              <dt className="font-bold">Final total</dt>
              <dd className="text-lg font-extrabold tabular-nums text-emerald-400">
                {formatPrice(totals.grandTotal)}
              </dd>
            </div>
          </dl>
        </div>

        <footer className="border-t border-white/10 p-5">
          <button
            type="button"
            disabled={!canLock || locking}
            onClick={handleLock}
            className="flex min-h-[3rem] w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 font-bold text-[#0f1419] transition hover:bg-emerald-400 disabled:opacity-50"
          >
            <Lock className="h-5 w-5" />
            {locking ? 'Locking…' : 'Lock invoice & notify customer'}
          </button>
        </footer>
      </div>
    </div>
  )
}

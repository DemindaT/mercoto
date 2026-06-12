import { Building2, CreditCard, Store } from 'lucide-react'
import { formatPrice } from '../../../data/catalog'
import type { QuoteLineItem } from '../../../lib/businessBilling'
import { lineItemTotal } from '../../../lib/businessBilling'

export type CustomerInvoiceViewProps = {
  garageName: string
  vehicleLabel?: string
  invoiceDate?: string
  lineItems: QuoteLineItem[]
  subtotal: number
  tax: number
  grandTotal: number
  /** When true, show Pay Now; when false, show front-desk badge */
  isOnlinePaymentEnabled: boolean
}

export function CustomerInvoiceView({
  garageName,
  vehicleLabel,
  invoiceDate,
  lineItems,
  subtotal,
  tax,
  grandTotal,
  isOnlinePaymentEnabled,
}: CustomerInvoiceViewProps) {
  const visibleItems = lineItems.filter((r) => r.description.trim())

  return (
    <article className="mx-auto w-full max-w-md overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xl shadow-zinc-900/10">
      <header className="border-b border-zinc-100 bg-gradient-to-br from-zinc-50 to-white px-5 py-5">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
            <Building2 className="h-6 w-6" strokeWidth={1.75} />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wider text-zinc-500">
              Digital invoice
            </p>
            <h2 className="truncate text-lg font-bold text-zinc-900">{garageName}</h2>
            {vehicleLabel && (
              <p className="text-sm text-zinc-600">{vehicleLabel}</p>
            )}
          </div>
        </div>
        {invoiceDate && (
          <p className="mt-3 text-xs text-zinc-500">Issued {invoiceDate}</p>
        )}
      </header>

      <div className="px-5 py-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500">
          Line items
        </h3>
        <ul className="mt-3 divide-y divide-zinc-100">
          {visibleItems.map((item) => (
            <li key={item.id} className="flex justify-between gap-3 py-3 text-sm">
              <div className="min-w-0">
                <p className="font-medium text-zinc-900">{item.description}</p>
                <p className="mt-0.5 text-xs text-zinc-500">
                  {item.quantity} × {formatPrice(item.unitPrice)}
                </p>
              </div>
              <span className="shrink-0 font-semibold tabular-nums text-zinc-900">
                {formatPrice(lineItemTotal(item))}
              </span>
            </li>
          ))}
        </ul>

        <dl className="mt-4 space-y-2 border-t border-zinc-100 pt-4 text-sm">
          <div className="flex justify-between text-zinc-600">
            <dt>Subtotal</dt>
            <dd className="tabular-nums font-medium text-zinc-900">
              {formatPrice(subtotal)}
            </dd>
          </div>
          <div className="flex justify-between text-zinc-600">
            <dt>Tax</dt>
            <dd className="tabular-nums font-medium text-zinc-900">{formatPrice(tax)}</dd>
          </div>
          <div className="flex justify-between pt-1 text-base">
            <dt className="font-bold text-zinc-900">Total due</dt>
            <dd className="text-xl font-extrabold tabular-nums text-zinc-900">
              {formatPrice(grandTotal)}
            </dd>
          </div>
        </dl>
      </div>

      <footer className="border-t border-zinc-100 bg-zinc-50 px-5 py-5">
        {isOnlinePaymentEnabled ? (
          <button
            type="button"
            className="flex min-h-[3rem] w-full items-center justify-center gap-2 rounded-xl bg-blue-600 text-base font-bold text-white shadow-md shadow-blue-600/25 transition hover:bg-blue-700"
          >
            <CreditCard className="h-5 w-5" />
            Pay now via card
          </button>
        ) : (
          <div className="flex flex-col items-center gap-2 rounded-xl border-2 border-emerald-500/30 bg-emerald-50 px-4 py-4 text-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-4 py-2 text-sm font-bold text-white">
              <Store className="h-4 w-4" />
              Vehicle ready — pay at front desk
            </span>
            <p className="text-xs leading-relaxed text-emerald-800/90">
              Show this invoice at reception. We accept cash and physical card.
            </p>
          </div>
        )}
      </footer>
    </article>
  )
}

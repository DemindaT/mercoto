import { Link } from 'react-router-dom'
import { CustomerInvoiceView } from '../../components/business/operations/CustomerInvoiceView'
import { BUSINESS_DASHBOARD_PATH } from '../../data/business'
import { useBusiness } from '../../context/BusinessContext'
import { useBusinessPaymentSettings } from '../../lib/businessPaymentSettings'
import {
  BUSINESS_VAT_RATE,
  calcQuoteTotals,
  type QuoteLineItem,
} from '../../lib/businessBilling'

const DEMO_ITEMS: QuoteLineItem[] = [
  {
    id: 'd1',
    description: 'Front brake pad replacement (OEM)',
    quantity: 1,
    unitPrice: 12500,
  },
  {
    id: 'd2',
    description: 'Brake disc skim — pair',
    quantity: 1,
    unitPrice: 8500,
  },
  {
    id: 'd3',
    description: 'Labour — mechanical',
    quantity: 1.5,
    unitPrice: 4500,
  },
]

const totals = calcQuoteTotals(DEMO_ITEMS, BUSINESS_VAT_RATE)

export function BusinessInvoicePreviewPage() {
  const { profile } = useBusiness()
  const { enableOnlinePayments, setEnableOnlinePayments } = useBusinessPaymentSettings()

  return (
    <>
      <Link
        to={`${BUSINESS_DASHBOARD_PATH}/settings`}
        className="text-sm font-semibold text-[var(--biz-accent-hover)] hover:underline"
      >
        ← Settings
      </Link>

      <h1 className="business-page-title mt-4">Customer invoice preview</h1>
      <p className="business-page-desc">
        What customers see on their phone after you lock an invoice. Matches your payment settings.
      </p>

      <label className="mt-6 flex cursor-pointer items-center justify-between gap-4 rounded-[var(--biz-radius)] border border-[var(--biz-border)] bg-[var(--biz-surface)] px-4 py-4">
        <span className="text-sm font-semibold text-[var(--biz-text)]">
          Preview: online payments enabled
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={enableOnlinePayments}
          onClick={() => setEnableOnlinePayments(!enableOnlinePayments)}
          className={`relative h-8 w-14 shrink-0 rounded-full transition ${
            enableOnlinePayments ? 'bg-[var(--biz-accent)]' : 'bg-[var(--biz-border)]'
          }`}
        >
          <span
            className={`absolute top-1 left-1 h-6 w-6 rounded-full bg-white shadow transition ${
              enableOnlinePayments ? 'translate-x-6' : ''
            }`}
          />
        </button>
      </label>

      <div className="mt-8 flex justify-center rounded-[var(--biz-radius)] border border-[var(--biz-border)] bg-zinc-100 p-6">
        <CustomerInvoiceView
          garageName={profile?.name ?? 'Your business'}
          vehicleLabel="Toyota Corolla · CAB-1234"
          invoiceDate={new Date().toLocaleDateString('en-LK', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          })}
          lineItems={DEMO_ITEMS}
          subtotal={totals.subtotal}
          tax={totals.tax}
          grandTotal={totals.grandTotal}
          isOnlinePaymentEnabled={enableOnlinePayments}
        />
      </div>
    </>
  )
}

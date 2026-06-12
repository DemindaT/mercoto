import { CreditCard } from 'lucide-react'
import { useBusinessPaymentSettings } from '../../../lib/businessPaymentSettings'

export function BusinessPaymentSettings() {
  const { enableOnlinePayments, setEnableOnlinePayments } = useBusinessPaymentSettings()

  return (
    <section className="mt-8 max-w-xl rounded-[var(--biz-radius)] border border-[var(--biz-border)] bg-[var(--biz-surface)] p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--biz-accent-soft)] text-[var(--biz-accent-hover)]">
          <CreditCard className="h-5 w-5" strokeWidth={1.75} />
        </span>
        <div>
          <h2 className="text-base font-bold text-[var(--biz-text)]">Billing & payments</h2>
          <p className="mt-1 text-sm text-[var(--biz-muted)]">
            Control how customers pay after service is complete.
          </p>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between gap-4 rounded-xl border border-[var(--biz-border)] bg-[var(--biz-surface-elevated)] px-4 py-4">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-[var(--biz-text)]">
            Enable online phone payments (Stripe)
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--biz-muted)]">
            If disabled, customers will receive a digital invoice on their phone but will be
            instructed to pay via cash or physical card at your front desk.
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={enableOnlinePayments}
          onClick={() => setEnableOnlinePayments(!enableOnlinePayments)}
          className={`relative h-9 w-[3.25rem] shrink-0 rounded-full transition-colors ${
            enableOnlinePayments ? 'bg-[var(--biz-accent)]' : 'bg-[var(--biz-border)]'
          }`}
        >
          <span
            className={`absolute top-1 left-1 h-7 w-7 rounded-full bg-white shadow transition-transform ${
              enableOnlinePayments ? 'translate-x-[1.35rem]' : 'translate-x-0'
            }`}
          />
          <span className="sr-only">Enable online phone payments</span>
        </button>
      </div>

      <p className="mt-4 text-xs text-[var(--biz-muted)]">
        Status:{' '}
        <span className="font-semibold text-[var(--biz-text)]">
          {enableOnlinePayments ? 'Card payments on customer invoice' : 'Pay at front desk only'}
        </span>
      </p>
    </section>
  )
}

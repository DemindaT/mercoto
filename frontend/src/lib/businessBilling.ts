/** Native quotes & invoice line-item math for partner workspace */

export type QuoteLineItem = {
  id: string
  description: string
  quantity: number
  unitPrice: number
}

export const BUSINESS_VAT_RATE = 0.15

/** @deprecated Use BUSINESS_VAT_RATE */
export const GARAGE_VAT_RATE = BUSINESS_VAT_RATE

export type QuoteDiscountType = 'fixed' | 'percent'

export type QuotePricingInput = {
  taxEnabled?: boolean
  taxRate?: number
  discountEnabled?: boolean
  discountType?: QuoteDiscountType
  discountValue?: number
}

export type QuoteTotals = {
  subtotal: number
  discountAmount: number
  taxableAmount: number
  tax: number
  taxRate: number
  grandTotal: number
  discountType?: QuoteDiscountType
  discountValue?: number
}

export function lineItemTotal(item: QuoteLineItem): number {
  const q = Number.isFinite(item.quantity) ? Math.max(0, item.quantity) : 0
  const u = Number.isFinite(item.unitPrice) ? Math.max(0, item.unitPrice) : 0
  return q * u
}

function normalizePricing(input: QuotePricingInput | number): Required<QuotePricingInput> {
  if (typeof input === 'number') {
    return {
      taxEnabled: input > 0,
      taxRate: input,
      discountEnabled: false,
      discountType: 'fixed',
      discountValue: 0,
    }
  }

  return {
    taxEnabled: input.taxEnabled ?? true,
    taxRate: input.taxRate ?? BUSINESS_VAT_RATE,
    discountEnabled: input.discountEnabled ?? false,
    discountType: input.discountType ?? 'fixed',
    discountValue: input.discountValue ?? 0,
  }
}

export function calcQuoteTotals(
  items: QuoteLineItem[],
  pricing: QuotePricingInput | number = BUSINESS_VAT_RATE,
): QuoteTotals {
  const opts = normalizePricing(pricing)
  const subtotal = items.reduce((sum, row) => sum + lineItemTotal(row), 0)

  let discountAmount = 0
  if (opts.discountEnabled && opts.discountValue > 0) {
    discountAmount =
      opts.discountType === 'percent'
        ? Math.round(subtotal * (Math.min(100, opts.discountValue) / 100))
        : Math.min(subtotal, Math.max(0, opts.discountValue))
  }

  const taxableAmount = Math.max(0, subtotal - discountAmount)
  const taxRate = opts.taxEnabled ? Math.max(0, Math.min(1, opts.taxRate)) : 0
  const tax = Math.round(taxableAmount * taxRate)
  const grandTotal = taxableAmount + tax

  return {
    subtotal,
    discountAmount,
    taxableAmount,
    tax,
    taxRate,
    grandTotal,
    discountType: opts.discountEnabled ? opts.discountType : undefined,
    discountValue: opts.discountEnabled ? opts.discountValue : undefined,
  }
}

export function createEmptyLineItem(): QuoteLineItem {
  return {
    id: `li-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    description: '',
    quantity: 1,
    unitPrice: 0,
  }
}

export function formatEstimateRange(min: number, max: number, format: (n: number) => string): string {
  if (min === max) return format(min)
  return `${format(min)} – ${format(max)}`
}

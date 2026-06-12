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

export function lineItemTotal(item: QuoteLineItem): number {
  const q = Number.isFinite(item.quantity) ? Math.max(0, item.quantity) : 0
  const u = Number.isFinite(item.unitPrice) ? Math.max(0, item.unitPrice) : 0
  return q * u
}

export function calcQuoteTotals(
  items: QuoteLineItem[],
  taxRate = BUSINESS_VAT_RATE,
): { subtotal: number; tax: number; grandTotal: number } {
  const subtotal = items.reduce((sum, row) => sum + lineItemTotal(row), 0)
  const tax = Math.round(subtotal * taxRate)
  const grandTotal = subtotal + tax
  return { subtotal, tax, grandTotal }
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

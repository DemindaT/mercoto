import type { DigitalQuotePayload } from '../components/business/operations/QuoteBuilder'
import type { QuoteJobTypeId } from '../data/flows'

export type QuoteBrandingSnapshot = {
  logoUrl?: string
  address?: string
  city?: string
  district?: string
  phone?: string
  website?: string
}

export type ApiQuoteDigitalDetails = {
  jobType?: string | null
  subtotal: number
  tax: number
  taxRate?: number | null
  discountAmount: number
  discountType?: 'fixed' | 'percent' | null
  discountValue?: number | null
  invoiceNotes?: string | null
  grandTotal: number
  sentAtUtc?: string | null
  validUntilUtc?: string | null
  businessLogoUrl?: string | null
  businessAddress?: string | null
  businessCity?: string | null
  businessDistrict?: string | null
  businessPhone?: string | null
  businessWebsite?: string | null
}

export function toApiDigitalQuote(
  jobType: QuoteJobTypeId | string | undefined,
  payload: DigitalQuotePayload,
  branding?: QuoteBrandingSnapshot,
): ApiQuoteDigitalDetails {
  return {
    jobType: jobType || null,
    subtotal: payload.subtotal,
    tax: payload.tax,
    taxRate: payload.taxRate,
    discountAmount: payload.discountAmount,
    discountType: payload.discountType ?? null,
    discountValue: payload.discountValue ?? null,
    invoiceNotes: payload.invoiceNotes ?? null,
    grandTotal: payload.grandTotal,
    sentAtUtc: new Date().toISOString(),
    validUntilUtc: payload.validUntil,
    businessLogoUrl: branding?.logoUrl?.trim() || null,
    businessAddress: branding?.address?.trim() || null,
    businessCity: branding?.city?.trim() || null,
    businessDistrict: branding?.district?.trim() || null,
    businessPhone: branding?.phone?.trim() || null,
    businessWebsite: branding?.website?.trim() || null,
  }
}

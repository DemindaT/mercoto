import type { QuoteJobTypeId, QuoteRequest } from '../data/flows'
import { QUOTE_JOB_TYPES } from '../data/flows'
import type { ApiQuoteDigitalDetails } from '../api/client'
import { lineItemTotal } from './businessBilling'
import type { QuoteDocumentData, QuoteWorkshopBranding } from './quoteDocument'

export type PublicQuoteApi = {
  id: string
  businessName: string
  businessLogoUrl?: string | null
  businessAddress?: string
  businessCity?: string
  businessDistrict?: string
  businessPhone?: string
  businessWebsite?: string
  clientName?: string | null
  vehicleLabel: string
  description: string
  bidAmount?: number | null
  createdAtUtc: string
  updatedAtUtc: string
  digitalQuote?: ApiQuoteDigitalDetails | null
  lineItems: { id: string; description: string; quantity: number; unitPrice: number }[]
}

const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.replace(/\/$/, '')

function readString(source: Record<string, unknown> | null | undefined, ...keys: string[]): string | undefined {
  if (!source) return undefined
  for (const key of keys) {
    const value = source[key]
    if (typeof value === 'string' && value.trim()) {
      return value.trim()
    }
  }
  return undefined
}

function readNumber(source: Record<string, unknown> | null | undefined, ...keys: string[]): number | null | undefined {
  if (!source) return undefined
  for (const key of keys) {
    const value = source[key]
    if (typeof value === 'number' && Number.isFinite(value)) {
      return value
    }
  }
  return undefined
}

function parseDigitalQuote(raw: unknown): ApiQuoteDigitalDetails | null | undefined {
  if (!raw || typeof raw !== 'object') return undefined
  const d = raw as Record<string, unknown>
  const subtotal = readNumber(d, 'subtotal', 'Subtotal')
  const grandTotal = readNumber(d, 'grandTotal', 'GrandTotal')
  if (subtotal == null || grandTotal == null) return undefined

  return {
    jobType: readString(d, 'jobType', 'JobType') ?? null,
    subtotal,
    tax: readNumber(d, 'tax', 'Tax') ?? 0,
    taxRate: readNumber(d, 'taxRate', 'TaxRate') ?? null,
    discountAmount: readNumber(d, 'discountAmount', 'DiscountAmount') ?? 0,
    discountType: (readString(d, 'discountType', 'DiscountType') as 'fixed' | 'percent' | undefined) ?? null,
    discountValue: readNumber(d, 'discountValue', 'DiscountValue') ?? null,
    invoiceNotes: readString(d, 'invoiceNotes', 'InvoiceNotes') ?? null,
    grandTotal,
    sentAtUtc: readString(d, 'sentAtUtc', 'SentAtUtc') ?? null,
    validUntilUtc: readString(d, 'validUntilUtc', 'ValidUntilUtc') ?? null,
    businessLogoUrl: readString(d, 'businessLogoUrl', 'BusinessLogoUrl') ?? null,
    businessAddress: readString(d, 'businessAddress', 'BusinessAddress') ?? null,
    businessCity: readString(d, 'businessCity', 'BusinessCity') ?? null,
    businessDistrict: readString(d, 'businessDistrict', 'BusinessDistrict') ?? null,
    businessPhone: readString(d, 'businessPhone', 'BusinessPhone') ?? null,
    businessWebsite: readString(d, 'businessWebsite', 'BusinessWebsite') ?? null,
  }
}

function parseLineItems(raw: unknown): PublicQuoteApi['lineItems'] {
  if (!Array.isArray(raw)) return []
  return raw
    .map((item) => {
      if (!item || typeof item !== 'object') return null
      const row = item as Record<string, unknown>
      const description = readString(row, 'description', 'Description')
      const quantity = readNumber(row, 'quantity', 'Quantity')
      const unitPrice = readNumber(row, 'unitPrice', 'UnitPrice')
      const id = readString(row, 'id', 'Id')
      if (!description || quantity == null || unitPrice == null || !id) return null
      return { id, description, quantity, unitPrice }
    })
    .filter((item): item is PublicQuoteApi['lineItems'][number] => item !== null)
}

/** Normalizes API JSON (camelCase or PascalCase, nested digital quote branding). */
export function parsePublicQuoteApi(raw: unknown): PublicQuoteApi {
  const source = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  const digital = parseDigitalQuote(source.digitalQuote ?? source.DigitalQuote)

  return {
    id: String(source.id ?? source.Id ?? ''),
    businessName: readString(source, 'businessName', 'BusinessName') ?? 'Workshop',
    businessLogoUrl:
      readString(source, 'businessLogoUrl', 'BusinessLogoUrl') ??
      digital?.businessLogoUrl ??
      null,
    businessAddress:
      readString(source, 'businessAddress', 'BusinessAddress') ?? digital?.businessAddress,
    businessCity: readString(source, 'businessCity', 'BusinessCity') ?? digital?.businessCity,
    businessDistrict:
      readString(source, 'businessDistrict', 'BusinessDistrict') ?? digital?.businessDistrict,
    businessPhone: readString(source, 'businessPhone', 'BusinessPhone') ?? digital?.businessPhone,
    businessWebsite:
      readString(source, 'businessWebsite', 'BusinessWebsite') ?? digital?.businessWebsite,
    clientName: readString(source, 'clientName', 'ClientName') ?? null,
    vehicleLabel: readString(source, 'vehicleLabel', 'VehicleLabel') ?? '',
    description: readString(source, 'description', 'Description') ?? '',
    bidAmount: readNumber(source, 'bidAmount', 'BidAmount'),
    createdAtUtc:
      readString(source, 'createdAtUtc', 'CreatedAtUtc') ??
      readString(source, 'updatedAtUtc', 'UpdatedAtUtc') ??
      new Date().toISOString(),
    updatedAtUtc:
      readString(source, 'updatedAtUtc', 'UpdatedAtUtc') ?? new Date().toISOString(),
    digitalQuote: digital,
    lineItems: parseLineItems(source.lineItems ?? source.LineItems),
  }
}

function inferPricing(lineItems: PublicQuoteApi['lineItems'], bidAmount?: number | null) {
  const subtotal = lineItems.reduce((sum, item) => sum + lineItemTotal(item), 0)
  const grandTotal = bidAmount ?? subtotal
  const difference = grandTotal - subtotal

  let discountAmount = 0
  let tax = 0
  let taxRate = 0

  if (difference < 0) {
    discountAmount = Math.abs(difference)
  } else if (difference > 0) {
    tax = difference
    taxRate = subtotal > 0 ? tax / subtotal : 0
  }

  return { subtotal, grandTotal, discountAmount, tax, taxRate }
}

function parseJobTypeFromDescription(description: string): QuoteJobTypeId | undefined {
  const match = description.match(/^([^—–-]+)\s*[—–-]\s*/)
  if (!match) return undefined
  const prefix = match[1].trim().toLowerCase()
  return QUOTE_JOB_TYPES.find(
    (type) => type.label.toLowerCase() === prefix || prefix.includes(type.label.toLowerCase()),
  )?.id
}

export function normalizeLogoUrl(url?: string | null): string | undefined {
  const trimmed = url?.trim()
  if (!trimmed) return undefined
  if (trimmed.startsWith('data:') || trimmed.startsWith('blob:')) return trimmed
  if (trimmed.startsWith('http://')) return `https://${trimmed.slice('http://'.length)}`
  if (trimmed.startsWith('https://')) return trimmed
  if (trimmed.startsWith('/storage/') && SUPABASE_URL) return `${SUPABASE_URL}${trimmed}`
  return trimmed
}

async function embedImageAsDataUrl(url: string): Promise<string | undefined> {
  try {
    const response = await fetch(url, { mode: 'cors', credentials: 'omit' })
    if (!response.ok) return undefined
    const blob = await response.blob()
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result as string)
      reader.onerror = () => reject(reader.error)
      reader.readAsDataURL(blob)
    })
  } catch {
    return undefined
  }
}

function pickBrandingField(
  digital: ApiQuoteDigitalDetails | null | undefined,
  digitalKey: keyof ApiQuoteDigitalDetails,
  apiValue?: string | null,
): string | undefined {
  const snapshot = digital?.[digitalKey]
  if (typeof snapshot === 'string' && snapshot.trim()) return snapshot.trim()
  if (apiValue?.trim()) return apiValue.trim()
  return undefined
}

export function publicQuoteToDocumentData(quote: PublicQuoteApi): QuoteDocumentData {
  const digital = quote.digitalQuote

  const addressLine = [
    pickBrandingField(digital, 'businessAddress', quote.businessAddress),
    pickBrandingField(digital, 'businessCity', quote.businessCity),
    pickBrandingField(digital, 'businessDistrict', quote.businessDistrict),
  ]
    .filter(Boolean)
    .join(', ')

  const branding: QuoteWorkshopBranding = {
    name: quote.businessName,
    logoUrl: normalizeLogoUrl(digital?.businessLogoUrl ?? quote.businessLogoUrl),
    addressLine: addressLine || undefined,
    phone: pickBrandingField(digital, 'businessPhone', quote.businessPhone),
    website: pickBrandingField(digital, 'businessWebsite', quote.businessWebsite),
  }

  const pricing = digital
    ? {
        subtotal: digital.subtotal,
        grandTotal: digital.grandTotal ?? quote.bidAmount ?? digital.subtotal,
        discountAmount: digital.discountAmount,
        tax: digital.tax,
        taxRate: digital.taxRate ?? 0,
      }
    : inferPricing(quote.lineItems, quote.bidAmount)

  const jobType =
    (digital?.jobType as QuoteJobTypeId | undefined) ?? parseJobTypeFromDescription(quote.description)

  const invoiceNotes = digital?.invoiceNotes?.trim() || undefined

  const quoteRequest: QuoteRequest = {
    id: quote.id,
    businessId: '',
    businessName: quote.businessName,
    businessImageUrl: branding.logoUrl ?? '',
    vehicleLabel: quote.vehicleLabel,
    jobType,
    description: quote.description,
    photoUrls: [],
    status: 'bid_received',
    createdAt: quote.createdAtUtc,
    bidAmount: pricing.grandTotal,
    digitalQuote: {
      lineItems: quote.lineItems,
      subtotal: pricing.subtotal,
      tax: pricing.tax,
      taxRate: digital?.taxRate ?? (pricing.taxRate > 0 ? pricing.taxRate : undefined),
      discountAmount: pricing.discountAmount > 0 ? pricing.discountAmount : undefined,
      discountType: digital?.discountType ?? undefined,
      discountValue: digital?.discountValue ?? undefined,
      grandTotal: pricing.grandTotal,
      invoiceNotes,
      sentAt: digital?.sentAtUtc ?? quote.updatedAtUtc,
      validUntil: digital?.validUntilUtc ?? undefined,
    },
  }

  return { branding, quote: quoteRequest, customerName: quote.clientName ?? undefined }
}

/** Build document data and embed logo as data URL so blob iframe previews always show it. */
export async function buildPublicQuoteDocumentData(quote: PublicQuoteApi): Promise<QuoteDocumentData> {
  const data = publicQuoteToDocumentData(quote)
  const logoUrl = data.branding.logoUrl

  if (!logoUrl || logoUrl.startsWith('data:') || logoUrl.startsWith('blob:')) {
    return data
  }

  const embedded = await embedImageAsDataUrl(logoUrl)
  if (!embedded) {
    return data
  }

  return {
    ...data,
    branding: { ...data.branding, logoUrl: embedded },
    quote: { ...data.quote, businessImageUrl: embedded },
  }
}

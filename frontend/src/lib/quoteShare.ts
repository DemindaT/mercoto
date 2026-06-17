import type { QuoteRequest } from '../data/flows'
import {
  quoteToDocumentData,
  type QuoteDocumentData,
  type QuoteWorkshopBranding,
} from './quoteDocument'
import { downloadQuotePdfFile } from './quotePdfDownload'

export type { QuoteDocumentData, QuoteWorkshopBranding }
export { quoteToDocumentData }

/** Generates and downloads the quotation as a PDF file. */
export async function downloadQuoteAsPdf(data: QuoteDocumentData): Promise<void> {
  await downloadQuotePdfFile(data)
}

export function getPublicQuoteShareUrl(quoteId: string): string {
  return `${window.location.origin}/q/${quoteId}`
}

export async function copyQuoteShareLink(quoteId: string): Promise<string> {
  const url = getPublicQuoteShareUrl(quoteId)
  await navigator.clipboard.writeText(url)
  return url
}

export async function shareQuoteLink(
  quoteId: string,
  workshopName: string,
  vehicleLabel: string,
): Promise<'shared' | 'copied'> {
  const url = getPublicQuoteShareUrl(quoteId)
  if (navigator.share) {
    await navigator.share({
      title: `Quote from ${workshopName}`,
      text: `Quotation for ${vehicleLabel}`,
      url,
    })
    return 'shared'
  }
  await navigator.clipboard.writeText(url)
  return 'copied'
}

export function brandingFromQuote(
  quote: QuoteRequest,
  overrides?: Partial<QuoteWorkshopBranding>,
): QuoteWorkshopBranding {
  return {
    name: overrides?.name ?? quote.businessName ?? 'Workshop',
    logoUrl: overrides?.logoUrl ?? quote.businessImageUrl,
    addressLine: overrides?.addressLine,
    phone: overrides?.phone,
    website: overrides?.website,
  }
}

export function buildQuoteExportData(
  quote: QuoteRequest,
  overrides?: Partial<QuoteWorkshopBranding> & { customerName?: string },
): QuoteDocumentData {
  const branding = brandingFromQuote(quote, overrides)
  return quoteToDocumentData(quote, branding, overrides?.customerName)
}

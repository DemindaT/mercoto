import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { SentQuotePreviewModal } from '../../components/business/quotes/SentQuotePreviewModal'
import { QuoteBuilder } from '../../components/business/operations/QuoteBuilder'
import type { DigitalQuotePayload } from '../../components/business/operations/QuoteBuilder'
import { useToast } from '../../components/ui/ToastProvider'
import { useApp } from '../../context/AppContext'
import { useBusiness } from '../../context/BusinessContext'
import { BUSINESS_DASHBOARD_PATH } from '../../data/business'
import type { QuoteRequest } from '../../data/flows'
import { isQuoteSent, mergePartnerQuotes } from '../../data/businessQuotes'
import { getQuoteJobTypeLabel } from '../../data/flows'
import { mergeQuoteSources } from '../../lib/businessApiMappers'
import { toApiDigitalQuote } from '../../lib/quoteDigitalApi'
import '../../business/business-quotes.css'

function buildSentQuote(base: QuoteRequest, payload: DigitalQuotePayload): QuoteRequest {
  const sentAt = new Date().toISOString()
  return {
    ...base,
    status: 'bid_received',
    bidAmount: payload.grandTotal,
    bidNote: `Digital quote with ${payload.lineItems.length} line item(s). Valid for 7 days.`,
    digitalQuote: {
      lineItems: payload.lineItems,
      subtotal: payload.subtotal,
      tax: payload.tax,
      taxRate: payload.taxRate,
      discountAmount: payload.discountAmount,
      discountType: payload.discountType,
      discountValue: payload.discountValue,
      grandTotal: payload.grandTotal,
      invoiceNotes: payload.invoiceNotes,
      sentAt,
      validUntil: payload.validUntil,
    },
  }
}

export function BusinessQuoteBuilderPage() {
  const { quoteId } = useParams<{ quoteId: string }>()
  const navigate = useNavigate()
  const toast = useToast()
  const { quotes, submitDigitalQuote } = useApp()
  const { profile, quoteRequests, sendQuote } = useBusiness()
  const [previewQuote, setPreviewQuote] = useState<QuoteRequest | null>(null)
  const [shareEnabled, setShareEnabled] = useState(false)

  const businessId = profile?.id ?? ''
  const allQuotes = mergeQuoteSources(quoteRequests, mergePartnerQuotes(quotes, businessId))
  const quote = quoteId
    ? allQuotes.find((q) => q.id === quoteId && q.businessId === businessId)
    : undefined

  if (!quote) {
    return (
      <div className="biz-quote-builder-page">
        <div className="biz-quote-builder-page__bar">
          <Link to={`${BUSINESS_DASHBOARD_PATH}/quotes`} className="biz-quotes__cta biz-quotes__cta--ghost">
            <ArrowLeft className="h-4 w-4" aria-hidden />
            Quotes
          </Link>
        </div>
        <div className="biz-quotes__empty">
          <p>Request not found.</p>
        </div>
      </div>
    )
  }

  if (isQuoteSent(quote.status)) {
    return <Navigate to={`${BUSINESS_DASHBOARD_PATH}/quotes/${quote.id}`} replace />
  }

  const closePreview = () => {
    setPreviewQuote(null)
    if (quoteId) navigate(`${BUSINESS_DASHBOARD_PATH}/quotes/${quoteId}`)
  }

  return (
    <div className="biz-quote-builder-page">
      <div className="biz-quote-builder-page__bar">
        <div>
          <p className="biz-quote-builder-page__eyebrow">Build quote</p>
          <p className="biz-quote-builder-page__title">{quote.vehicleLabel}</p>
          <p className="biz-quote-builder-page__sub">{getQuoteJobTypeLabel(quote.jobType)}</p>
        </div>
        <Link to={`${BUSINESS_DASHBOARD_PATH}/quotes`} className="biz-quotes__cta biz-quotes__cta--ghost">
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Back
        </Link>
      </div>

      <QuoteBuilder
        request={{
          vehicleLabel: quote.vehicleLabel,
          jobTypeLabel: getQuoteJobTypeLabel(quote.jobType),
          description: quote.description,
          photoUrls: quote.photoUrls,
        }}
        showPricingControls
        onSend={(payload) => {
          if (!quoteId) return
          const isDbQuote = quoteRequests.some((q) => q.id === quoteId)
          void (async () => {
            if (isDbQuote) {
              const saved = await sendQuote(quoteId, {
                bidAmount: payload.grandTotal,
                lineItems: payload.lineItems.map((item) => ({
                  description: item.description,
                  quantity: item.quantity,
                  unitPrice: item.unitPrice,
                })),
                digitalQuote: toApiDigitalQuote(quote.jobType, payload, {
                  logoUrl: profile?.logoUrl,
                  address: profile?.address,
                  city: profile?.city,
                  district: profile?.district,
                  phone: profile?.phone,
                }),
              })
              if (!saved) {
                toast.error('Could not send quote', { message: 'Please try again.' })
                return
              }
              setShareEnabled(true)
            } else {
              submitDigitalQuote(quoteId, payload)
              setShareEnabled(false)
            }
            setPreviewQuote(buildSentQuote(quote, payload))
          })()
        }}
      />

      <SentQuotePreviewModal
        open={!!previewQuote}
        quote={previewQuote}
        workshopName={profile?.name ?? quote.businessName}
        onClose={closePreview}
        showShareActions={shareEnabled}
      />
    </div>
  )
}

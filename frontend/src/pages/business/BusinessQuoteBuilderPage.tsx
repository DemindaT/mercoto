import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { SentQuotePreviewModal } from '../../components/business/quotes/SentQuotePreviewModal'
import { QuoteBuilder } from '../../components/business/operations/QuoteBuilder'
import type { DigitalQuotePayload } from '../../components/business/operations/QuoteBuilder'
import { useApp } from '../../context/AppContext'
import { useBusiness } from '../../context/BusinessContext'
import { BUSINESS_DASHBOARD_PATH } from '../../data/business'
import type { QuoteRequest } from '../../data/flows'
import { isQuoteSent, mergePartnerQuotes } from '../../data/businessQuotes'
import { getQuoteJobTypeLabel } from '../../data/flows'
import { mergeQuoteSources } from '../../lib/businessApiMappers'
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
      grandTotal: payload.grandTotal,
      invoiceNotes: payload.invoiceNotes,
      sentAt,
    },
  }
}

export function BusinessQuoteBuilderPage() {
  const { quoteId } = useParams<{ quoteId: string }>()
  const navigate = useNavigate()
  const { quotes, submitDigitalQuote } = useApp()
  const { profile, quoteRequests, sendQuote } = useBusiness()
  const [previewQuote, setPreviewQuote] = useState<QuoteRequest | null>(null)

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
        onSend={(payload) => {
          if (!quoteId) return
          const isDbQuote = quoteRequests.some((q) => q.id === quoteId)
          if (isDbQuote) {
            void sendQuote(quoteId, {
              bidAmount: payload.grandTotal,
              lineItems: payload.lineItems.map((item) => ({
                description: item.description,
                quantity: item.quantity,
                unitPrice: item.unitPrice,
              })),
            })
          } else {
            submitDigitalQuote(quoteId, payload)
          }
          setPreviewQuote(buildSentQuote(quote, payload))
        }}
      />

      <SentQuotePreviewModal
        open={!!previewQuote}
        quote={previewQuote}
        workshopName={profile?.name ?? quote.businessName}
        onClose={closePreview}
      />
    </div>
  )
}

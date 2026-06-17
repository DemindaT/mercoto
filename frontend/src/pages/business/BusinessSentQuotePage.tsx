import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { QuoteDocumentViewer } from '../../components/business/quotes/QuoteDocumentViewer'
import { QuoteShareActions } from '../../components/business/quotes/QuoteShareActions'
import { useApp } from '../../context/AppContext'
import { useBusiness } from '../../context/BusinessContext'
import { BUSINESS_DASHBOARD_PATH } from '../../data/business'
import { isQuoteSent, mergePartnerQuotes } from '../../data/businessQuotes'
import { mergeQuoteSources } from '../../lib/businessApiMappers'
import { buildQuoteExportData } from '../../lib/quoteShare'
import '../../business/business-quotes.css'

export function BusinessSentQuotePage() {
  const { quoteId } = useParams<{ quoteId: string }>()
  const { quotes } = useApp()
  const { profile, quoteRequests } = useBusiness()

  const businessId = profile?.id ?? ''
  const allQuotes = mergeQuoteSources(quoteRequests, mergePartnerQuotes(quotes, businessId))
  const quote = quoteId
    ? allQuotes.find((q) => q.id === quoteId && q.businessId === businessId)
    : undefined

  if (!quote) {
    return (
      <div className="biz-quote-view-page">
        <div className="biz-quote-view-page__bar">
          <Link to={`${BUSINESS_DASHBOARD_PATH}/quotes`} className="biz-quotes__cta biz-quotes__cta--ghost">
            <ArrowLeft className="h-4 w-4" aria-hidden />
            Quotes
          </Link>
        </div>
        <div className="biz-quotes__empty">
          <p>Quote not found.</p>
        </div>
      </div>
    )
  }

  if (!isQuoteSent(quote.status)) {
    return <Navigate to={`${BUSINESS_DASHBOARD_PATH}/quotes/${quote.id}/build`} replace />
  }

  const documentData = buildQuoteExportData(quote, {
    name: profile?.name ?? quote.businessName,
    logoUrl: profile?.logoUrl ?? quote.businessImageUrl,
    addressLine: profile?.addressLine,
    phone: profile?.phone,
  })

  return (
    <div className="biz-quote-view-page">
      <div className="biz-quote-view-page__bar">
        <div>
          <p className="biz-quote-builder-page__eyebrow">Sent quotation</p>
          <p className="biz-quote-builder-page__title">{quote.vehicleLabel}</p>
        </div>
        <Link
          to={`${BUSINESS_DASHBOARD_PATH}/quotes?quote=${quote.id}&filter=sent`}
          className="biz-quotes__cta biz-quotes__cta--ghost"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Back
        </Link>
      </div>
      <div className="biz-quote-view-page__content biz-quote-view-page__content--document">
        <QuoteDocumentViewer
          data={documentData}
          title={`Quotation for ${quote.vehicleLabel}`}
          className="biz-quote-view-page__document"
        />
        <QuoteShareActions
          quote={quote}
          workshopName={profile?.name ?? quote.businessName}
          className="biz-quote-view-page__share"
        />
      </div>
    </div>
  )
}

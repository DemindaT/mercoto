import { useEffect, useMemo } from 'react'
import { createPortal } from 'react-dom'
import { CheckCircle2, X } from 'lucide-react'
import type { QuoteRequest } from '../../../data/flows'
import { useBusiness } from '../../../context/BusinessContext'
import { QuoteDocumentViewer } from './QuoteDocumentViewer'
import { QuoteShareActions } from './QuoteShareActions'
import { buildQuoteExportData } from '../../../lib/quoteShare'

type Props = {
  open: boolean
  quote: QuoteRequest | null
  workshopName?: string
  onClose: () => void
  showShareActions?: boolean
}

export function SentQuotePreviewModal({
  open,
  quote,
  workshopName,
  onClose,
  showShareActions = false,
}: Props) {
  const { profile } = useBusiness()

  const documentData = useMemo(() => {
    if (!quote) return null
    return buildQuoteExportData(quote, {
      name: workshopName ?? profile?.name ?? quote.businessName,
      logoUrl: profile?.logoUrl ?? quote.businessImageUrl,
      addressLine: profile?.addressLine,
      phone: profile?.phone,
    })
  }, [quote, workshopName, profile])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  if (!open || !quote || !documentData) return null

  return createPortal(
    <div className="biz-quote-modal" role="dialog" aria-modal="true" aria-labelledby="quote-preview-title">
      <button type="button" className="biz-quote-modal__backdrop" onClick={onClose} aria-label="Close preview" />
      <div className="biz-quote-modal__panel biz-quote-modal__panel--document">
        <div className="biz-quote-modal__success">
          <CheckCircle2 className="h-5 w-5" aria-hidden />
          Quote sent successfully
        </div>
        <button type="button" className="biz-quote-modal__close" onClick={onClose} aria-label="Close">
          <X className="h-5 w-5" />
        </button>
        <div className="biz-quote-modal__body biz-quote-modal__body--document">
          <QuoteDocumentViewer
            data={documentData}
            title={`Quotation for ${quote.vehicleLabel}`}
            className="biz-quote-modal__document"
          />
        </div>
        <div className="biz-quote-modal__foot">
          {showShareActions && (
            <QuoteShareActions
              quote={quote}
              workshopName={workshopName ?? quote.businessName}
              className="biz-quote-modal__share"
            />
          )}
          <button type="button" className="biz-quotes__cta biz-quotes__cta--full" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}

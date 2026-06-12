import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { CheckCircle2, X } from 'lucide-react'
import type { QuoteRequest } from '../../../data/flows'
import { SentQuotePreview } from './SentQuotePreview'

type Props = {
  open: boolean
  quote: QuoteRequest | null
  workshopName?: string
  onClose: () => void
}

export function SentQuotePreviewModal({ open, quote, workshopName, onClose }: Props) {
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

  if (!open || !quote) return null

  return createPortal(
    <div className="biz-quote-modal" role="dialog" aria-modal="true" aria-labelledby="quote-preview-title">
      <button type="button" className="biz-quote-modal__backdrop" onClick={onClose} aria-label="Close preview" />
      <div className="biz-quote-modal__panel">
        <div className="biz-quote-modal__success">
          <CheckCircle2 className="h-5 w-5" aria-hidden />
          Quote sent successfully
        </div>
        <button type="button" className="biz-quote-modal__close" onClick={onClose} aria-label="Close">
          <X className="h-5 w-5" />
        </button>
        <div className="biz-quote-modal__body">
          <SentQuotePreview quote={quote} workshopName={workshopName} />
        </div>
        <div className="biz-quote-modal__foot">
          <button type="button" className="biz-quotes__cta biz-quotes__cta--full" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}

import { useState } from 'react'
import { Download, Link2, Share2 } from 'lucide-react'
import { useToast } from '../../ui/ToastProvider'
import { useBusiness } from '../../../context/BusinessContext'
import type { QuoteRequest } from '../../../data/flows'
import {
  buildQuoteExportData,
  copyQuoteShareLink,
  downloadQuoteAsPdf,
  shareQuoteLink,
} from '../../../lib/quoteShare'

type Props = {
  quote: QuoteRequest
  workshopName: string
  className?: string
}

export function QuoteShareActions({ quote, workshopName, className = '' }: Props) {
  const toast = useToast()
  const { profile } = useBusiness()
  const [downloading, setDownloading] = useState(false)

  const documentData = buildQuoteExportData(quote, {
    name: workshopName || profile?.name || quote.businessName,
    logoUrl: profile?.logoUrl || quote.businessImageUrl,
    addressLine: profile?.addressLine,
    phone: profile?.phone,
  })

  const handlePdf = () => {
    if (downloading) return
    setDownloading(true)
    void downloadQuoteAsPdf(documentData)
      .then(() => {
        toast.success('PDF downloaded', { message: 'Your quotation file is ready.' })
      })
      .catch((err) => {
        toast.error('Could not download PDF', {
          message: err instanceof Error ? err.message : 'Please try again.',
        })
      })
      .finally(() => setDownloading(false))
  }

  const handleShare = async () => {
    try {
      const result = await shareQuoteLink(quote.id, documentData.branding.name, quote.vehicleLabel)
      if (result === 'shared') {
        toast.success('Share sheet opened')
      } else {
        toast.success('Link copied', { message: 'Anyone with the link can view this quote.' })
      }
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return
      try {
        await copyQuoteShareLink(quote.id)
        toast.success('Link copied', { message: 'Anyone with the link can view this quote.' })
      } catch {
        toast.error('Could not share quote')
      }
    }
  }

  const handleCopy = async () => {
    try {
      await copyQuoteShareLink(quote.id)
      toast.success('Link copied', { message: 'Anyone with the link can view this quote.' })
    } catch {
      toast.error('Could not copy link')
    }
  }

  return (
    <div className={`biz-quote-share ${className}`.trim()}>
      <button type="button" className="biz-quote-share__btn" onClick={handlePdf} disabled={downloading}>
        <Download className="h-4 w-4" aria-hidden />
        {downloading ? 'Downloading…' : 'Download PDF'}
      </button>
      <button type="button" className="biz-quote-share__btn" onClick={handleShare}>
        <Share2 className="h-4 w-4" aria-hidden />
        Share
      </button>
      <button type="button" className="biz-quote-share__btn biz-quote-share__btn--ghost" onClick={handleCopy}>
        <Link2 className="h-4 w-4" aria-hidden />
        Copy link
      </button>
    </div>
  )
}

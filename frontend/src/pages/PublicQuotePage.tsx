import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Download, Printer } from 'lucide-react'
import { QuoteDocumentViewer } from '../components/business/quotes/QuoteDocumentViewer'
import { downloadQuotePdfFile, downloadQuotePdfFromViewer } from '../lib/quotePdfDownload'
import type { QuoteDocumentData } from '../lib/quoteDocument'
import {
  buildPublicQuoteDocumentData,
  parsePublicQuoteApi,
  type PublicQuoteApi,
} from '../lib/publicQuoteMapper'

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:5294/api'

export function PublicQuotePage() {
  const { quoteId } = useParams<{ quoteId: string }>()
  const [quote, setQuote] = useState<PublicQuoteApi | null>(null)
  const [documentData, setDocumentData] = useState<QuoteDocumentData | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [downloading, setDownloading] = useState(false)
  const [downloadError, setDownloadError] = useState('')

  useEffect(() => {
    if (!quoteId) {
      setError('Invalid quote link.')
      setLoading(false)
      return
    }

    let cancelled = false

    void (async () => {
      try {
        const res = await fetch(`${API_BASE}/public/quotes/${quoteId}`, {
          headers: { Accept: 'application/json' },
          credentials: 'omit',
        })
        if (res.status === 401) {
          setError('This quote link cannot be opened right now. Ask the workshop to resend the link.')
          return
        }
        if (res.status === 404) {
          setError('This quote is unavailable or has not been sent yet.')
          return
        }
        if (!res.ok) {
          setError('This quote is unavailable or the link has expired.')
          return
        }

        const parsed = parsePublicQuoteApi(await res.json())
        if (cancelled) return

        setQuote(parsed)
        setDocumentData(await buildPublicQuoteDocumentData(parsed))
      } catch {
        if (!cancelled) setError('Could not load this quote.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [quoteId])

  const handlePrint = () => {
    const frame = document.querySelector<HTMLIFrameElement>(
      '.public-quote-page__viewer .quote-document-viewer__frame',
    )
    frame?.contentWindow?.print()
  }

  const handleDownload = () => {
    if (!documentData || downloading) return
    setDownloading(true)
    setDownloadError('')

    const frame = document.querySelector<HTMLIFrameElement>(
      '.public-quote-page__document .quote-document-viewer__frame',
    )

    const task = frame
      ? downloadQuotePdfFromViewer(frame, documentData)
      : downloadQuotePdfFile(documentData)

    void task
      .catch((err) => {
        setDownloadError(err instanceof Error ? err.message : 'Could not download PDF. Please try again.')
      })
      .finally(() => setDownloading(false))
  }

  if (loading) {
    return (
      <div className="public-quote-page public-quote-page--loading">
        <p className="public-quote-page__status">Loading quotation…</p>
      </div>
    )
  }

  if (error || !quote || !documentData) {
    return (
      <div className="public-quote-page public-quote-page--empty">
        <div className="public-quote-page__card public-quote-page__card--empty">
          <h1>Quote not found</h1>
          <p>{error || 'This link may be invalid.'}</p>
          <Link to="/" className="public-quote-page__home">
            Go to Mercoto
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="public-quote-page public-quote-page--viewer">
      <header className="public-quote-page__toolbar">
        <div className="public-quote-page__toolbar-brand">
          <span className="public-quote-page__toolbar-logo">Mercoto</span>
          <span className="public-quote-page__toolbar-divider" aria-hidden />
          <span className="public-quote-page__toolbar-title">
            Quotation · {quote.businessName}
          </span>
        </div>
        <div className="public-quote-page__toolbar-actions">
          <button type="button" className="public-quote-page__action" onClick={handlePrint}>
            <Printer className="h-4 w-4" aria-hidden />
            Print
          </button>
          <button
            type="button"
            className="public-quote-page__action public-quote-page__action--primary"
            onClick={handleDownload}
            disabled={downloading}
          >
            <Download className="h-4 w-4" aria-hidden />
            {downloading ? 'Downloading…' : 'Download PDF'}
          </button>
        </div>
      </header>

      {downloadError && (
        <p className="public-quote-page__download-error" role="alert">
          {downloadError}
        </p>
      )}

      <div className="public-quote-page__viewer">
        <QuoteDocumentViewer
          data={documentData}
          title={`Quotation for ${quote.vehicleLabel}`}
          className="public-quote-page__document"
        />
      </div>
    </div>
  )
}

import { useEffect, useMemo, useRef, useState } from 'react'
import {
  buildQuoteDocumentViewHtml,
  type QuoteDocumentData,
} from '../../../lib/quoteDocument'

type Props = {
  data: QuoteDocumentData
  title?: string
  className?: string
}

export function QuoteDocumentViewer({ data, title, className = '' }: Props) {
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const [ready, setReady] = useState(false)
  const documentHtml = useMemo(() => buildQuoteDocumentViewHtml(data), [data])

  useEffect(() => {
    setReady(false)
    const blob = new Blob([documentHtml], { type: 'text/html;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const frame = iframeRef.current
    if (!frame) {
      URL.revokeObjectURL(url)
      return
    }

    const onLoad = () => {
      setReady(true)
      URL.revokeObjectURL(url)
    }

    frame.addEventListener('load', onLoad)
    frame.src = url

    return () => {
      frame.removeEventListener('load', onLoad)
      URL.revokeObjectURL(url)
    }
  }, [documentHtml])

  return (
    <div className={`quote-document-viewer ${ready ? 'quote-document-viewer--ready' : ''} ${className}`.trim()}>
      {!ready && <p className="quote-document-viewer__loading">Loading quotation…</p>}
      <iframe
        ref={iframeRef}
        title={title ?? `Quotation for ${data.quote.vehicleLabel}`}
        className="quote-document-viewer__frame"
      />
    </div>
  )
}

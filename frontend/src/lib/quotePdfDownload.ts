import html2pdf from 'html2pdf.js'
import {
  buildQuoteDocumentViewHtml,
  type QuoteDocumentData,
} from './quoteDocument'

const PDF_PAGE_WIDTH_PX = 816

function quotePdfFilename({ quote }: QuoteDocumentData): string {
  const ref = quote.id.replace(/-/g, '').slice(0, 8).toUpperCase()
  return `quotation-${ref}.pdf`
}

async function waitForImagesAndFonts(root: ParentNode): Promise<void> {
  if (document.fonts?.ready) {
    await document.fonts.ready
  }

  const images = root.querySelectorAll('img')
  await Promise.all(
    Array.from(images).map(
      (img) =>
        new Promise<void>((resolve) => {
          if (img.complete) {
            resolve()
            return
          }
          img.onload = () => resolve()
          img.onerror = () => resolve()
        }),
    ),
  )

  await new Promise((resolve) => window.setTimeout(resolve, 600))
}

function preparePageForCapture(page: HTMLElement): void {
  page.style.width = `${PDF_PAGE_WIDTH_PX}px`
  page.style.maxWidth = `${PDF_PAGE_WIDTH_PX}px`
  page.style.margin = '0'
  page.style.boxShadow = 'none'
  page.style.borderRadius = '0'
  page.style.minHeight = 'auto'

  page.querySelectorAll<HTMLElement>('.brand-logo-wrap').forEach((wrap) => {
    wrap.style.width = '76px'
    wrap.style.height = '76px'
    wrap.style.flexShrink = '0'
    wrap.style.display = 'flex'
    wrap.style.alignItems = 'center'
    wrap.style.justifyContent = 'center'
  })

  page.querySelectorAll<HTMLImageElement>('.brand-logo').forEach((img) => {
    img.style.width = '100%'
    img.style.height = '100%'
    img.style.objectFit = 'contain'
    img.style.objectPosition = 'center'
  })

  page.querySelectorAll<HTMLElement>('.brand').forEach((brand) => {
    brand.style.display = 'flex'
    brand.style.alignItems = 'center'
    brand.style.gap = '18px'
  })
}

async function loadQuoteInIframe(html: string): Promise<{
  iframe: HTMLIFrameElement
  page: HTMLElement
}> {
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' })
  const url = URL.createObjectURL(blob)

  const iframe = document.createElement('iframe')
  iframe.setAttribute('aria-hidden', 'true')
  iframe.style.cssText = `position:fixed;left:-10000px;top:0;width:${PDF_PAGE_WIDTH_PX}px;height:1400px;border:none;`
  document.body.appendChild(iframe)

  try {
    await new Promise<void>((resolve, reject) => {
      const timeout = window.setTimeout(() => {
        reject(new Error('Quotation preview timed out.'))
      }, 12000)

      iframe.onload = () => {
        window.clearTimeout(timeout)
        resolve()
      }
      iframe.onerror = () => {
        window.clearTimeout(timeout)
        reject(new Error('Could not load quotation preview.'))
      }
      iframe.src = url
    })

    const doc = iframe.contentDocument
    if (!doc) {
      throw new Error('Could not access quotation document.')
    }

    await waitForImagesAndFonts(doc)

    const page = doc.querySelector('.page')
    if (!(page instanceof HTMLElement)) {
      throw new Error('Quotation layout is missing.')
    }

    preparePageForCapture(page)
    return { iframe, page }
  } finally {
    URL.revokeObjectURL(url)
  }
}

/** Clone the rendered iframe page into the main document for html2canvas capture. */
function clonePageForExport(iframe: HTMLIFrameElement, sourcePage: HTMLElement): {
  host: HTMLDivElement
  page: HTMLElement
} {
  const doc = iframe.contentDocument
  if (!doc) {
    throw new Error('Could not access quotation document.')
  }

  const host = document.createElement('div')
  host.className = 'quote-pdf-render-host'
  host.setAttribute('aria-hidden', 'true')
  host.style.cssText = `position:fixed;left:-10000px;top:0;width:${PDF_PAGE_WIDTH_PX}px;pointer-events:none;background:#fff;`

  doc.head.querySelectorAll('style, link[rel="stylesheet"]').forEach((node) => {
    host.appendChild(node.cloneNode(true))
  })
  host.appendChild(sourcePage.cloneNode(true))
  document.body.appendChild(host)

  const page = host.querySelector('.page')
  if (!(page instanceof HTMLElement)) {
    host.remove()
    throw new Error('Quotation layout is missing.')
  }

  preparePageForCapture(page)
  return { host, page }
}

/** Generates and downloads a PDF file (no print dialog). */
export async function downloadQuotePdfFile(data: QuoteDocumentData): Promise<void> {
  const html = buildQuoteDocumentViewHtml(data)
  const { iframe, page: iframePage } = await loadQuoteInIframe(html)
  await exportPageToPdf(iframe, iframePage, data, () => {
    iframe.remove()
  })
}

/** Download PDF from an already-loaded quote preview iframe (public page / viewer). */
export async function downloadQuotePdfFromViewer(
  frame: HTMLIFrameElement,
  data: QuoteDocumentData,
): Promise<void> {
  const doc = frame.contentDocument
  const iframePage = doc?.querySelector('.page')
  if (!(iframePage instanceof HTMLElement)) {
    await downloadQuotePdfFile(data)
    return
  }

  preparePageForCapture(iframePage)
  await exportPageToPdf(frame, iframePage, data)
}

async function exportPageToPdf(
  iframe: HTMLIFrameElement,
  iframePage: HTMLElement,
  data: QuoteDocumentData,
  onFinally?: () => void,
): Promise<void> {
  const { host, page } = clonePageForExport(iframe, iframePage)

  try {
    await waitForImagesAndFonts(host)
    await html2pdf()
      .set({
        margin: [8, 8, 8, 8],
        filename: quotePdfFilename(data),
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: {
          scale: 2,
          useCORS: true,
          allowTaint: true,
          logging: false,
          backgroundColor: '#ffffff',
          scrollX: 0,
          scrollY: 0,
        },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      })
      .from(page)
      .save()
  } catch (err) {
    const message = err instanceof Error ? err.message : 'PDF export failed.'
    throw new Error(`Could not download PDF. ${message}`)
  } finally {
    host.remove()
    onFinally?.()
  }
}

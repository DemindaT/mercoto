import { formatLKR } from '../data/business'
import type { QuoteRequest } from '../data/flows'
import { getQuoteJobTypeLabel } from '../data/flows'
import { lineItemTotal } from './businessBilling'

export type QuoteWorkshopBranding = {
  name: string
  logoUrl?: string
  addressLine?: string
  phone?: string
  website?: string
}

export type QuoteDocumentData = {
  branding: QuoteWorkshopBranding
  quote: QuoteRequest
  customerName?: string
}

export type QuoteDocumentRenderOptions = {
  /** @deprecated Print-on-load is no longer used; PDFs download directly. */
  autoPrint?: boolean
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

function quoteRef(id: string): string {
  return id.replace(/-/g, '').slice(0, 8).toUpperCase()
}

function formatQuoteDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function addDays(iso: string, days: number): string {
  const date = new Date(iso)
  date.setDate(date.getDate() + days)
  return formatQuoteDate(date.toISOString())
}

function stripJobPrefix(description: string, jobLabel: string): string {
  if (!jobLabel || jobLabel === 'Not specified') return description
  const prefix = new RegExp(`^${jobLabel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*[—–-]\\s*`, 'i')
  return description.replace(prefix, '').trim() || description
}

function brandingInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

export function buildQuoteDocumentHtml(
  { branding, quote, customerName }: QuoteDocumentData,
  options: QuoteDocumentRenderOptions = {},
): string {
  const autoPrint = options.autoPrint ?? true
  const digital = quote.digitalQuote
  const grandTotal = digital?.grandTotal ?? quote.bidAmount ?? 0
  const subtotal = digital?.subtotal ?? grandTotal
  const tax = digital?.tax ?? 0
  const taxRate = digital?.taxRate
  const discountAmount = digital?.discountAmount ?? 0
  const lineItems = (digital?.lineItems ?? []).filter((row) => row.description.trim())
  const sentAt = digital?.sentAt ?? quote.createdAt
  const sentLabel = formatQuoteDate(sentAt)
  const validUntilLabel = digital?.validUntil
    ? formatQuoteDate(digital.validUntil)
    : addDays(sentAt, 7)
  const ref = quoteRef(quote.id)
  const jobLabel = getQuoteJobTypeLabel(quote.jobType)
  const scopeText = stripJobPrefix(quote.description, jobLabel)
  const logoUrl = branding.logoUrl || quote.businessImageUrl || ''

  const logoHtml = logoUrl
    ? logoUrl.startsWith('data:') || logoUrl.startsWith('blob:')
      ? `<div class="brand-logo-wrap"><img src="${escapeHtml(logoUrl)}" alt="" class="brand-logo" /></div>`
      : `<div class="brand-logo-wrap"><img src="${escapeHtml(logoUrl)}" alt="" class="brand-logo" crossorigin="anonymous" /></div>`
    : `<div class="brand-mark" aria-hidden="true">${escapeHtml(brandingInitials(branding.name))}</div>`

  const contactLines = [
    branding.addressLine,
    branding.phone ? `Tel: ${branding.phone}` : '',
    branding.website ? branding.website.replace(/^https?:\/\//i, '') : '',
  ].filter(Boolean)
  const contactHtml = contactLines
    .map((line) => `<p class="brand-contact-line">${escapeHtml(line!)}</p>`)
    .join('')

  const linesHtml =
    lineItems.length > 0
      ? lineItems
          .map(
            (row, index) => `
        <tr>
          <td class="col-desc">${index + 1}. ${escapeHtml(row.description.trim())}</td>
          <td class="col-qty">${row.quantity}</td>
          <td class="col-unit">${formatLKR(row.unitPrice)}</td>
          <td class="col-total">${formatLKR(lineItemTotal(row))}</td>
        </tr>`,
          )
          .join('')
      : `<tr><td colspan="4" class="fallback-total">Quote total — ${formatLKR(grandTotal)}</td></tr>`

  const discountHtml =
    discountAmount > 0
      ? `<div class="totals-row totals-row--discount"><span>Discount${
          digital?.discountType === 'percent' && digital.discountValue != null
            ? ` (${digital.discountValue}%)`
            : ''
        }</span><span>−${formatLKR(discountAmount)}</span></div>`
      : ''

  const taxHtml =
    tax > 0
      ? `<div class="totals-row"><span>Tax${
          taxRate != null ? ` (${Math.round(taxRate * 100)}%)` : ''
        }</span><span>${formatLKR(tax)}</span></div>`
      : ''

  const notesHtml = digital?.invoiceNotes?.trim()
    ? `<section class="notes"><h3>Notes for customer</h3><p>${escapeHtml(digital.invoiceNotes.trim())}</p></section>`
    : ''

  const customerHtml = customerName?.trim()
    ? `<div class="meta-block">
          <label>Prepared for</label>
          <p>${escapeHtml(customerName.trim())}</p>
        </div>`
    : ''

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Quotation ${ref} — ${escapeHtml(quote.vehicleLabel)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&family=DM+Serif+Display:ital@0;1&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: "DM Sans", system-ui, -apple-system, sans-serif;
      font-size: 15px;
      color: #1c1917;
      background: #e7e5e4;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
      line-height: 1.5;
    }
    .page {
      max-width: 52rem;
      width: 100%;
      margin: 0 auto;
      background: #fff;
      min-height: 100vh;
    }
    @media screen {
      .page { margin: 1.25rem auto; box-shadow: 0 20px 60px rgba(28,25,23,0.12); border-radius: 6px; overflow: hidden; }
    }
    @media print {
      body { background: #fff; }
      .page { max-width: none; margin: 0; box-shadow: none; min-height: auto; border-radius: 0; }
      .no-print { display: none !important; }
    }
    .letterhead {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 2rem;
      padding: 2rem 2.25rem 1.5rem;
      border-bottom: 4px solid #6d28d9;
      background: linear-gradient(165deg, #fafaf9 0%, #ffffff 48%, #f5f3ff 100%);
    }
    .brand {
      display: flex;
      gap: 1.1rem;
      align-items: center;
      min-width: 0;
      flex: 1;
    }
    .brand-info {
      flex: 1;
      min-width: 0;
    }
    .brand-logo-wrap {
      width: 4.75rem;
      height: 4.75rem;
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 0.75rem;
      border: 1px solid #e7e5e4;
      background: #fff;
      overflow: hidden;
    }
    .brand-logo {
      display: block;
      width: 100%;
      height: 100%;
      max-width: 100%;
      max-height: 100%;
      object-fit: contain;
      object-position: center;
      border: none;
      border-radius: 0;
      background: #fff;
    }
    .brand-mark {
      display: flex;
      width: 4.75rem;
      height: 4.75rem;
      align-items: center;
      justify-content: center;
      border-radius: 0.75rem;
      background: linear-gradient(145deg, #7c3aed 0%, #4f46e5 100%);
      color: #fff;
      font-family: "DM Serif Display", Georgia, serif;
      font-size: 1.5rem;
      font-weight: 400;
      letter-spacing: 0.06em;
      flex-shrink: 0;
    }
    .brand-name {
      margin: 0;
      font-family: "DM Serif Display", Georgia, serif;
      font-size: 1.65rem;
      font-weight: 400;
      letter-spacing: -0.01em;
      line-height: 1.1;
      color: #0c0a09;
    }
    .brand-contact-line {
      margin: 0.28rem 0 0;
      font-size: 0.8125rem;
      line-height: 1.55;
      color: #57534e;
    }
    .doc-title {
      text-align: right;
      flex-shrink: 0;
      min-width: 9rem;
    }
    .doc-title h1 {
      margin: 0;
      font-family: "DM Serif Display", Georgia, serif;
      font-size: 2rem;
      font-weight: 400;
      letter-spacing: 0.06em;
      color: #6d28d9;
      line-height: 1;
    }
    .doc-title p {
      margin: 0.4rem 0 0;
      font-size: 0.75rem;
      font-weight: 600;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: #78716c;
    }
    .doc-title .doc-ref {
      font-size: 0.875rem;
      letter-spacing: 0.08em;
      color: #44403c;
    }
    .body { padding: 1.75rem 2.25rem 2.25rem; }
    .meta-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 0.85rem 1.25rem;
      margin-bottom: 1.75rem;
      padding: 1.15rem 1.25rem;
      border: 1px solid #e7e5e4;
      border-radius: 0.75rem;
      background: #fafaf9;
    }
    .meta-block label {
      display: block;
      margin-bottom: 0.25rem;
      font-size: 0.625rem;
      font-weight: 700;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: #a8a29e;
    }
    .meta-block p {
      margin: 0;
      font-size: 0.9375rem;
      font-weight: 600;
      line-height: 1.45;
      color: #1c1917;
    }
    .section-title {
      margin: 0 0 0.65rem;
      font-size: 0.6875rem;
      font-weight: 700;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: #78716c;
    }
    .scope {
      margin: 0 0 1.5rem;
      padding: 1rem 1.15rem;
      border-left: 3px solid #a78bfa;
      background: #faf5ff;
      border-radius: 0 0.5rem 0.5rem 0;
      font-size: 0.9375rem;
      line-height: 1.65;
      color: #44403c;
      white-space: pre-wrap;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 0;
      font-size: 0.875rem;
    }
    thead th {
      padding: 0.75rem 0.85rem;
      border-bottom: 2px solid #292524;
      font-size: 0.625rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      text-align: left;
      color: #57534e;
      background: #fafaf9;
    }
    th.col-qty, th.col-unit, th.col-total,
    td.col-qty, td.col-unit, td.col-total { text-align: right; white-space: nowrap; }
    tbody td {
      padding: 0.8rem 0.85rem;
      border-bottom: 1px solid #f5f5f4;
      vertical-align: top;
    }
    tbody tr:nth-child(even) td { background: #fafaf9; }
    .col-desc { width: 48%; font-weight: 500; }
    .col-qty { color: #57534e; }
    .col-unit { color: #57534e; font-variant-numeric: tabular-nums; }
    .col-total { font-weight: 700; font-variant-numeric: tabular-nums; color: #1c1917; }
    .fallback-total { font-weight: 600; padding: 1rem 0.85rem !important; }
    .totals-wrap {
      display: flex;
      justify-content: flex-end;
      margin-top: 1.5rem;
    }
    .totals {
      width: 100%;
      max-width: 19rem;
      padding: 0.85rem 1rem;
      border: 1px solid #e7e5e4;
      border-radius: 0.65rem;
      background: #fafaf9;
    }
    .totals-row {
      display: flex;
      justify-content: space-between;
      gap: 1.25rem;
      padding: 0.3rem 0;
      font-size: 0.875rem;
      color: #44403c;
    }
    .totals-row span:last-child {
      font-variant-numeric: tabular-nums;
      font-weight: 600;
    }
    .totals-row--discount span:last-child { color: #b45309; }
    .totals-row--grand {
      margin-top: 0.5rem;
      padding-top: 0.75rem;
      border-top: 2px solid #292524;
      font-size: 1.125rem;
      font-weight: 700;
      color: #0c0a09;
    }
    .totals-row--grand span:last-child {
      font-family: "DM Serif Display", Georgia, serif;
      font-size: 1.35rem;
      font-weight: 400;
      color: #6d28d9;
    }
    .notes {
      margin-top: 1.75rem;
      padding: 1.1rem 1.2rem;
      border: 1px solid #ddd6fe;
      border-left: 4px solid #7c3aed;
      background: #faf5ff;
      border-radius: 0.5rem;
    }
    .notes h3 {
      margin: 0 0 0.4rem;
      font-size: 0.6875rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #6d28d9;
    }
    .notes p {
      margin: 0;
      font-size: 0.875rem;
      line-height: 1.6;
      color: #44403c;
      white-space: pre-wrap;
    }
    .footer {
      margin-top: 2.25rem;
      padding-top: 1.1rem;
      border-top: 1px solid #e7e5e4;
      font-size: 0.75rem;
      line-height: 1.6;
      color: #a8a29e;
      text-align: center;
    }
    .print-hint {
      padding: 0.75rem 1rem;
      text-align: center;
      font-size: 0.8125rem;
      color: #57534e;
      background: #f5f5f4;
      border-bottom: 1px solid #e7e5e4;
    }
  </style>
</head>
<body>
  <div class="page">
    ${autoPrint ? '<p class="print-hint no-print">Choose &ldquo;Save as PDF&rdquo; in the print dialog.</p>' : ''}
    <header class="letterhead">
      <div class="brand">
        ${logoHtml}
        <div class="brand-info">
          <h2 class="brand-name">${escapeHtml(branding.name)}</h2>
          ${contactHtml}
        </div>
      </div>
      <div class="doc-title">
        <h1>Quotation</h1>
        <p class="doc-ref">#${ref}</p>
        <p>Issued ${sentLabel}</p>
        <p>Valid until ${validUntilLabel}</p>
      </div>
    </header>
    <div class="body">
      <div class="meta-grid">
        ${customerHtml}
        <div class="meta-block">
          <label>Vehicle / plate</label>
          <p>${escapeHtml(quote.vehicleLabel)}</p>
        </div>
        <div class="meta-block">
          <label>Service type</label>
          <p>${escapeHtml(jobLabel)}</p>
        </div>
        <div class="meta-block" style="grid-column: 1 / -1;">
          <label>Work description</label>
          <p>${escapeHtml(scopeText)}</p>
        </div>
      </div>
      <h3 class="section-title">Line items</h3>
      <table>
        <thead>
          <tr>
            <th class="col-desc">Description</th>
            <th class="col-qty">Qty</th>
            <th class="col-unit">Unit price</th>
            <th class="col-total">Amount (LKR)</th>
          </tr>
        </thead>
        <tbody>${linesHtml}</tbody>
      </table>
      <div class="totals-wrap">
        <div class="totals">
          <div class="totals-row"><span>Subtotal</span><span>${formatLKR(subtotal)}</span></div>
          ${discountHtml}
          ${taxHtml}
          <div class="totals-row totals-row--grand"><span>Total due</span><span>${formatLKR(grandTotal)}</span></div>
        </div>
      </div>
      ${notesHtml}
      <p class="footer">All prices in Sri Lankan Rupees (LKR) · Quotation prepared via Mercoto<br />Thank you for your business.</p>
    </div>
  </div>
  ${autoPrint ? `<script>
    window.addEventListener('load', function () {
      window.setTimeout(function () { window.print(); }, 300);
    });
  </script>` : ''}
</body>
</html>`
}

/** Build document data from a sent quote and workshop branding. */
export function quoteToDocumentData(
  quote: QuoteRequest,
  branding: QuoteWorkshopBranding,
  customerName?: string,
): QuoteDocumentData {
  return { branding, quote, customerName }
}

/** HTML for in-browser quotation viewing (no auto-print). */
export function buildQuoteDocumentViewHtml(data: QuoteDocumentData): string {
  return buildQuoteDocumentHtml(data, { autoPrint: false })
}

/** @deprecated Import from `quoteShare` or `quotePdfDownload` instead. */
export { downloadQuotePdfFile, downloadQuotePdfFile as downloadQuoteAsPdf } from './quotePdfDownload'

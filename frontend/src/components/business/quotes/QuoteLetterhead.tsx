import type { QuoteWorkshopBranding } from '../../../lib/quoteDocument'

type Props = {
  branding: QuoteWorkshopBranding
  quoteRef: string
  sentLabel: string
  validUntilLabel?: string
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

export function QuoteLetterhead({ branding, quoteRef, sentLabel, validUntilLabel }: Props) {
  const logoUrl = branding.logoUrl?.trim()

  return (
    <header className="biz-quote-letterhead">
      <div className="biz-quote-letterhead__brand">
        {logoUrl ? (
          <img src={logoUrl} alt="" className="biz-quote-letterhead__logo" />
        ) : (
          <div className="biz-quote-letterhead__mark" aria-hidden>
            {initials(branding.name)}
          </div>
        )}
        <div className="biz-quote-letterhead__info">
          <h2 className="biz-quote-letterhead__name">{branding.name}</h2>
          {branding.addressLine && (
            <p className="biz-quote-letterhead__line">{branding.addressLine}</p>
          )}
          {branding.phone && <p className="biz-quote-letterhead__line">{branding.phone}</p>}
        </div>
      </div>
      <div className="biz-quote-letterhead__doc">
        <p className="biz-quote-letterhead__title">Quotation</p>
        <p className="biz-quote-letterhead__ref">#{quoteRef}</p>
        <p className="biz-quote-letterhead__date">Issued {sentLabel}</p>
        {validUntilLabel && (
          <p className="biz-quote-letterhead__date">Valid until {validUntilLabel}</p>
        )}
      </div>
    </header>
  )
}

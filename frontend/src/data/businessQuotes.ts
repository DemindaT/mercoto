import type { QuoteRequest, QuoteStatus } from './flows'

export function quoteBelongsToPartnerInbox(q: QuoteRequest, businessId: string): boolean {
  return businessId !== '' && q.businessId === businessId
}

export type QuoteInboxFilter = 'all' | 'pending' | 'sent' | 'closed'

export function mergePartnerQuotes(live: QuoteRequest[], businessId: string): QuoteRequest[] {
  const liveForBusiness = live.filter((q) => quoteBelongsToPartnerInbox(q, businessId))
  return [...liveForBusiness].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  )
}

export function filterQuotesByInbox(quotes: QuoteRequest[], filter: QuoteInboxFilter): QuoteRequest[] {
  if (filter === 'all') return quotes
  if (filter === 'pending') return quotes.filter((q) => q.status === 'pending')
  if (filter === 'sent') {
    return quotes.filter((q) => q.status === 'bid_received' || q.status === 'scheduling')
  }
  return quotes.filter((q) => q.status === 'accepted' || q.status === 'declined')
}

export function countQuotesNeedingAction(quotes: QuoteRequest[]): number {
  return quotes.filter((q) => q.status === 'pending').length
}

export function isQuoteSent(status: QuoteStatus): boolean {
  return status !== 'pending'
}

export function partnerStatusMeta(status: QuoteStatus): {
  label: string
  tone: 'pending' | 'sent' | 'progress' | 'success' | 'muted'
} {
  switch (status) {
    case 'pending':
      return { label: 'Needs quote', tone: 'pending' }
    case 'bid_received':
      return { label: 'Sent', tone: 'sent' }
    case 'scheduling':
      return { label: 'Scheduling', tone: 'progress' }
    case 'accepted':
      return { label: 'Accepted', tone: 'success' }
    case 'declined':
      return { label: 'Declined', tone: 'muted' }
    default:
      return { label: status, tone: 'muted' }
  }
}

export function formatQuoteRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diffMs / 60000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

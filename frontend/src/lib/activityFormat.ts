export function formatActivityDateTime(date: string, time: string): string {
  try {
    const [h, m] = (time || '12:00').split(':').map(Number)
    const d = new Date(date + 'T12:00:00')
    d.setHours(h || 12, m || 0, 0, 0)
    const day = d.toLocaleDateString('en-LK', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
    const t = d.toLocaleTimeString('en-LK', { hour: 'numeric', minute: '2-digit' })
    return `${day} at ${t}`
  } catch {
    return `${date} at ${time}`
  }
}

export function formatDurationLabel(minutes: number): string {
  if (minutes >= 60 && minutes % 60 === 0) {
    const h = minutes / 60
    return `${h} hour${h !== 1 ? 's' : ''} duration`
  }
  if (minutes >= 60) {
    const h = Math.floor(minutes / 60)
    const m = minutes % 60
    return `${h} hr ${m} min duration`
  }
  return `${minutes} min duration`
}

/** Short label for overview line (e.g. "1 hr") */
export function formatServiceDurationShort(minutes: number): string {
  if (minutes >= 60 && minutes % 60 === 0) {
    const h = minutes / 60
    return `${h} hr`
  }
  if (minutes >= 60) {
    const h = Math.floor(minutes / 60)
    const m = minutes % 60
    return m > 0 ? `${h} hr ${m} min` : `${h} hr`
  }
  return `${minutes} min`
}

const RECEIPT_TAX_RATE = 0.18

export function getReceiptBreakdown(totalLkr: number, cartDiscount = 0) {
  const afterDiscount = Math.max(0, totalLkr - cartDiscount)
  const subtotal = Math.round((afterDiscount / (1 + RECEIPT_TAX_RATE)) * 100) / 100
  const tax = Math.round((afterDiscount - subtotal) * 100) / 100
  return { cartDiscount, subtotal, tax, total: afterDiscount }
}

export function formatReceiptAmount(lkr: number, opts?: { signedDiscount?: boolean }): string {
  const abs = Math.abs(lkr)
  const base = `LKR ${abs.toLocaleString('en-LK', {
    minimumFractionDigits: abs % 1 !== 0 ? 2 : 0,
    maximumFractionDigits: 2,
  })}`
  if (opts?.signedDiscount && lkr > 0) return `-${base}`
  if (lkr < 0) return `-${base}`
  return base
}

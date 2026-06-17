export const VALIDITY_PRESETS = [
  { id: '7d', label: '7 days', days: 7 },
  { id: '14d', label: '14 days', days: 14 },
  { id: '30d', label: '30 days', days: 30 },
  { id: '3m', label: '3 months', months: 3 },
] as const

export type ValidityPresetId = (typeof VALIDITY_PRESETS)[number]['id']

export function toDateInputValue(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function parseDateInput(value: string): Date {
  const [y, m, d] = value.split('-').map(Number)
  return new Date(y, (m ?? 1) - 1, d ?? 1)
}

export function addDaysToDate(base: Date, days: number): Date {
  const next = new Date(base)
  next.setDate(next.getDate() + days)
  return next
}

export function addMonthsToDate(base: Date, months: number): Date {
  const next = new Date(base)
  next.setMonth(next.getMonth() + months)
  return next
}

export function startOfToday(): Date {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return today
}

export function defaultValidUntilInputValue(): string {
  return toDateInputValue(addDaysToDate(startOfToday(), 7))
}

export function minValidUntilInputValue(): string {
  return toDateInputValue(startOfToday())
}

export function dateInputToUtcIso(dateStr: string): string {
  const date = parseDateInput(dateStr)
  date.setHours(23, 59, 59, 999)
  return date.toISOString()
}

export function validityFromPreset(presetId: ValidityPresetId): string {
  const base = startOfToday()
  switch (presetId) {
    case '7d':
      return toDateInputValue(addDaysToDate(base, 7))
    case '14d':
      return toDateInputValue(addDaysToDate(base, 14))
    case '30d':
      return toDateInputValue(addDaysToDate(base, 30))
    case '3m':
      return toDateInputValue(addMonthsToDate(base, 3))
    default:
      return defaultValidUntilInputValue()
  }
}

export function activeValidityPreset(validUntil: string): ValidityPresetId | null {
  for (const preset of VALIDITY_PRESETS) {
    if (validityFromPreset(preset.id) === validUntil) {
      return preset.id
    }
  }
  return null
}

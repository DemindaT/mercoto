import type { Booking } from '../data/catalog'
import type {
  BlockedTime,
  CalendarEvent,
  ServiceCenterClosure,
} from '../data/businessCalendar'
import {
  CALENDAR_DAY_END_MIN,
  CALENDAR_DAY_START_MIN,
  CALENDAR_END_HOUR,
  CALENDAR_SLOT_MINUTES,
  CALENDAR_START_HOUR,
} from '../data/businessCalendar'

export function parseTimeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number)
  return (h ?? 0) * 60 + (m ?? 0)
}

export function formatMinutesAsTime(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

export function formatMinutesRange(start: number, end: number): string {
  const fmt = (min: number) => {
    const h = Math.floor(min / 60)
    const m = min % 60
    const ap = h >= 12 ? 'pm' : 'am'
    const h12 = h % 12 || 12
    return m === 0 ? `${h12} ${ap}` : `${h12}:${String(m).padStart(2, '0')} ${ap}`
  }
  return `${fmt(start)} – ${fmt(end)}`
}

export function formatCalendarHeaderDate(date: Date): string {
  return date.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })
}

export function toDateString(d: Date): string {
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/** Parse YYYY-MM-DD as local noon to avoid timezone day shifts. */
export function parseDateString(dateStr: string): Date {
  const [year, month, day] = dateStr.split('-').map(Number)
  if (!year || !month || !day) return new Date(Number.NaN)
  return new Date(year, month - 1, day, 12, 0, 0, 0)
}

export function addDays(date: Date, days: number): Date {
  const d = new Date(date)
  d.setDate(d.getDate() + days)
  return d
}

export function startOfWeek(date: Date): Date {
  const d = new Date(date)
  const day = d.getDay()
  const diff = day === 0 ? -6 : 1 - day
  d.setDate(d.getDate() + diff)
  d.setHours(0, 0, 0, 0)
  return d
}

export function getWeekDayDates(anchor: Date): Date[] {
  const start = startOfWeek(anchor)
  return Array.from({ length: 7 }, (_, i) => addDays(start, i))
}

export function addMonths(date: Date, months: number): Date {
  const d = new Date(date)
  d.setMonth(d.getMonth() + months)
  return d
}

export function getMonthCalendarDays(monthAnchor: Date): { date: Date; inMonth: boolean }[] {
  const month = monthAnchor.getMonth()
  const start = startOfWeek(new Date(monthAnchor.getFullYear(), month, 1))
  return Array.from({ length: 42 }, (_, i) => {
    const date = addDays(start, i)
    return { date, inMonth: date.getMonth() === month }
  })
}

export function rangesOverlap(
  aStart: number,
  aEnd: number,
  bStart: number,
  bEnd: number,
): boolean {
  return aStart < bEnd && bStart < aEnd
}

/** Pulls the registration plate from labels like "Toyota Axio · CAB-3491". */
function extractPlateFromVehicleLabel(label: string | undefined): string | undefined {
  const trimmed = label?.trim()
  if (!trimmed || trimmed.toLowerCase() === 'walk-in') return undefined

  const parts = trimmed.split(/\s*[·•]\s*|\s+[-–—]\s+/)
  if (parts.length > 1) {
    const plate = parts[parts.length - 1]?.trim()
    if (plate) return plate
  }

  return undefined
}

export function bookingToCalendarEvent(
  booking: Booking,
  defaultStaffId: string,
): CalendarEvent | null {
  if (booking.status === 'cancelled' || !booking.date || !booking.time) return null
  const startMinutes = parseTimeToMinutes(booking.time)
  const endMinutes = Math.min(
    startMinutes + (booking.durationMinutes || 60),
    CALENDAR_DAY_END_MIN,
  )
  const service = booking.serviceName?.trim() || 'Service'
  const plate = extractPlateFromVehicleLabel(booking.vehicleLabel)
  return {
    id: `bk-${booking.id}`,
    kind: 'appointment',
    staffId: booking.staffId ?? defaultStaffId,
    date: booking.date,
    startMinutes,
    endMinutes,
    title: service,
    subtitle: plate,
    bookingId: booking.id,
    clientName: booking.vehicleLabel,
  }
}

export function blockedToCalendarEvent(block: BlockedTime): CalendarEvent {
  return {
    id: `blk-${block.id}`,
    kind: 'blocked',
    staffId: block.staffId,
    date: block.date,
    startMinutes: block.startMinutes,
    endMinutes: block.endMinutes,
    title: block.label ?? 'Blocked time',
    subtitle: 'Unavailable',
  }
}

export function closureToCalendarEvent(
  closure: ServiceCenterClosure,
  staffId: string,
): CalendarEvent {
  const start = closure.allDay
    ? CALENDAR_DAY_START_MIN
    : (closure.startMinutes ?? CALENDAR_DAY_START_MIN)
  const end = closure.allDay
    ? CALENDAR_DAY_END_MIN
    : (closure.endMinutes ?? CALENDAR_DAY_END_MIN)
  return {
    id: `cls-${closure.id}-${staffId}`,
    kind: 'closure',
    staffId,
    date: closure.date,
    startMinutes: start,
    endMinutes: end,
    title: closure.label ?? (closure.allDay ? 'Center closed' : 'Center closed'),
    subtitle: closure.allDay
      ? 'All day'
      : formatMinutesRange(start, end),
  }
}

export function formatClosureSummary(closure: ServiceCenterClosure): string {
  if (closure.allDay) {
    try {
      return new Date(closure.date + 'T12:00:00').toLocaleDateString('en-GB', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
      })
    } catch {
      return closure.date
    }
  }
  const start = closure.startMinutes ?? 0
  const end = closure.endMinutes ?? 0
  return `${closure.date} · ${formatMinutesAsTime(start)}–${formatMinutesAsTime(end)}`
}

export function isRangeClosedByCenter(
  date: string,
  start: number,
  end: number,
  closures: ServiceCenterClosure[],
): boolean {
  return closures
    .filter((c) => c.date === date)
    .some((c) => {
      if (c.allDay) return true
      const cStart = c.startMinutes ?? CALENDAR_DAY_START_MIN
      const cEnd = c.endMinutes ?? CALENDAR_DAY_END_MIN
      return rangesOverlap(start, end, cStart, cEnd)
    })
}

export function isDateFullyClosed(date: string, closures: ServiceCenterClosure[]): boolean {
  return closures.some((c) => c.date === date && c.allDay)
}

export type AvailableSlot = {
  time: string
  startMinutes: number
  label: string
}

export function isStartTimeAvailable(params: {
  date: string
  staffId: string
  startMinutes: number
  durationMin: number
  closures: ServiceCenterClosure[]
  blockedTimes: BlockedTime[]
  bookings: Booking[]
  bayCapacity: number
  businessId?: string
}): boolean {
  const {
    date,
    staffId,
    startMinutes,
    durationMin,
    closures,
    blockedTimes,
    bookings,
    bayCapacity,
    businessId,
  } = params

  if (isDateFullyClosed(date, closures)) return false

  const end = startMinutes + durationMin
  if (startMinutes < CALENDAR_DAY_START_MIN || end > CALENDAR_DAY_END_MIN) return false
  if (startMinutes % CALENDAR_SLOT_MINUTES !== 0) return false

  if (isRangeClosedByCenter(date, startMinutes, end, closures)) return false

  const dayBookings = bookings.filter(
    (b) =>
      b.status !== 'cancelled' &&
      b.date === date &&
      (!businessId || b.businessId === businessId),
  )

  const dayBlocks = blockedTimes.filter((b) => b.date === date && b.staffId === staffId)

  if (
    dayBlocks.some((b) =>
      rangesOverlap(startMinutes, end, b.startMinutes, b.endMinutes),
    )
  ) {
    return false
  }

  if (
    dayBookings.some((b) => {
      const bStaff = b.staffId ?? staffId
      if (bStaff !== staffId) return false
      const bStart = parseTimeToMinutes(b.time)
      const bEnd = bStart + (b.durationMinutes || 60)
      return rangesOverlap(startMinutes, end, bStart, bEnd)
    })
  ) {
    return false
  }

  const atSlot = dayBookings.filter((b) => {
    const bStart = parseTimeToMinutes(b.time)
    const bEnd = bStart + (b.durationMinutes || 60)
    return rangesOverlap(startMinutes, end, bStart, bEnd)
  }).length

  return atSlot < bayCapacity
}

export function getAvailableSlots(params: {
  date: string
  staffId: string
  durationMin: number
  closures: ServiceCenterClosure[]
  blockedTimes: BlockedTime[]
  bookings: Booking[]
  bayCapacity: number
  businessId?: string
}): AvailableSlot[] {
  const { durationMin, ...rest } = params

  if (isDateFullyClosed(rest.date, rest.closures)) return []

  const slots: AvailableSlot[] = []
  const step = CALENDAR_SLOT_MINUTES

  for (
    let start = CALENDAR_DAY_START_MIN;
    start + durationMin <= CALENDAR_DAY_END_MIN;
    start += step
  ) {
    if (!isStartTimeAvailable({ ...rest, startMinutes: start, durationMin })) continue

    const end = start + durationMin
    slots.push({
      time: formatMinutesAsTime(start),
      startMinutes: start,
      label: formatMinutesRange(start, end),
    })
  }

  return slots
}

export function getBookableHourOptions(durationMin: number): number[] {
  const maxStart = CALENDAR_DAY_END_MIN - durationMin
  const hours: number[] = []
  for (let h = CALENDAR_START_HOUR; h <= CALENDAR_END_HOUR; h++) {
    if (h * 60 <= maxStart) hours.push(h)
  }
  return hours
}

export function getBookableMinuteOptions(): number[] {
  const count = 60 / CALENDAR_SLOT_MINUTES
  return Array.from({ length: count }, (_, i) => i * CALENDAR_SLOT_MINUTES)
}

export function slotTopPercent(startMinutes: number): number {
  const range = CALENDAR_DAY_END_MIN - CALENDAR_DAY_START_MIN
  return ((startMinutes - CALENDAR_DAY_START_MIN) / range) * 100
}

export function slotHeightPercent(startMinutes: number, endMinutes: number): number {
  const range = CALENDAR_DAY_END_MIN - CALENDAR_DAY_START_MIN
  return ((endMinutes - startMinutes) / range) * 100
}

export function generateHourLabels(): { minutes: number; label: string; half?: boolean }[] {
  const labels: { minutes: number; label: string; half?: boolean }[] = []
  for (let h = CALENDAR_START_HOUR; h < CALENDAR_END_HOUR; h++) {
    labels.push({ minutes: h * 60, label: `${h}:00` })
    labels.push({ minutes: h * 60 + 30, label: '', half: true })
  }
  labels.push({ minutes: CALENDAR_END_HOUR * 60, label: `${CALENDAR_END_HOUR}:00` })
  return labels
}

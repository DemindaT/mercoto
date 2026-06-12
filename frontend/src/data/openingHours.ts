export type WeekdayId = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun'

export type TimeSlot = {
  start: string
  end: string
}

export type DaySchedule = {
  day: WeekdayId
  isOpen: boolean
  slots: TimeSlot[]
}

export type WeeklyOpeningHours = DaySchedule[]

export const WEEKDAYS: readonly { id: WeekdayId; short: string; label: string }[] = [
  { id: 'mon', short: 'Mon', label: 'Monday' },
  { id: 'tue', short: 'Tue', label: 'Tuesday' },
  { id: 'wed', short: 'Wed', label: 'Wednesday' },
  { id: 'thu', short: 'Thu', label: 'Thursday' },
  { id: 'fri', short: 'Fri', label: 'Friday' },
  { id: 'sat', short: 'Sat', label: 'Saturday' },
  { id: 'sun', short: 'Sun', label: 'Sunday' },
] as const

const DEFAULT_SLOT: TimeSlot = { start: '09:00', end: '16:00' }

export function createDefaultWeeklyOpeningHours(): WeeklyOpeningHours {
  return WEEKDAYS.map(({ id }) => ({
    day: id,
    isOpen: true,
    slots: [{ ...DEFAULT_SLOT }],
  }))
}

export const DEFAULT_WEEKLY_OPENING_HOURS = createDefaultWeeklyOpeningHours()

export const TIME_OPTIONS = (() => {
  const options: string[] = []
  for (let hour = 0; hour < 24; hour += 1) {
    for (const minute of [0, 15, 30, 45]) {
      options.push(`${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`)
    }
  }
  return options
})()

function isWeekdayId(value: unknown): value is WeekdayId {
  return typeof value === 'string' && WEEKDAYS.some((day) => day.id === value)
}

function normalizeSlot(raw: unknown): TimeSlot | null {
  if (!raw || typeof raw !== 'object') return null
  const slot = raw as Partial<TimeSlot>
  if (typeof slot.start !== 'string' || typeof slot.end !== 'string') return null
  if (!TIME_OPTIONS.includes(slot.start) || !TIME_OPTIONS.includes(slot.end)) return null
  if (slot.start >= slot.end) return null
  return { start: slot.start, end: slot.end }
}

export function normalizeWeeklyOpeningHours(raw: unknown): WeeklyOpeningHours {
  if (!Array.isArray(raw) || raw.length === 0) {
    return createDefaultWeeklyOpeningHours()
  }

  const byDay = new Map<WeekdayId, DaySchedule>()
  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue
    const day = (entry as DaySchedule).day
    if (!isWeekdayId(day)) continue

    const isOpen = Boolean((entry as DaySchedule).isOpen)
    const slots = Array.isArray((entry as DaySchedule).slots)
      ? (entry as DaySchedule).slots.map(normalizeSlot).filter((slot): slot is TimeSlot => slot !== null)
      : []

    byDay.set(day, {
      day,
      isOpen,
      slots: isOpen && slots.length > 0 ? slots : isOpen ? [{ ...DEFAULT_SLOT }] : [],
    })
  }

  return WEEKDAYS.map(({ id }) => {
    const existing = byDay.get(id)
    if (existing) return existing
    return { day: id, isOpen: false, slots: [] }
  })
}

export function toggleDayOpen(
  hours: WeeklyOpeningHours,
  dayId: WeekdayId,
  isOpen: boolean,
): WeeklyOpeningHours {
  return hours.map((day) => {
    if (day.day !== dayId) return day
    return {
      ...day,
      isOpen,
      slots: isOpen && day.slots.length === 0 ? [{ ...DEFAULT_SLOT }] : day.slots,
    }
  })
}

export function updateDaySlot(
  hours: WeeklyOpeningHours,
  dayId: WeekdayId,
  slotIndex: number,
  patch: Partial<TimeSlot>,
): WeeklyOpeningHours {
  return hours.map((day) => {
    if (day.day !== dayId) return day
    const slots = day.slots.map((slot, index) =>
      index === slotIndex ? { ...slot, ...patch } : slot,
    )
    return { ...day, slots }
  })
}

export function addDaySlot(hours: WeeklyOpeningHours, dayId: WeekdayId): WeeklyOpeningHours {
  return hours.map((day) => {
    if (day.day !== dayId) return day
    const last = day.slots[day.slots.length - 1] ?? DEFAULT_SLOT
    return {
      ...day,
      slots: [...day.slots, { start: last.end, end: '18:00' }],
    }
  })
}

export function removeDaySlot(
  hours: WeeklyOpeningHours,
  dayId: WeekdayId,
  slotIndex: number,
): WeeklyOpeningHours {
  return hours.map((day) => {
    if (day.day !== dayId || day.slots.length <= 1) return day
    return { ...day, slots: day.slots.filter((_, index) => index !== slotIndex) }
  })
}

export function validateOpeningHours(hours: WeeklyOpeningHours): string | undefined {
  const openDays = hours.filter((day) => day.isOpen)
  if (openDays.length === 0) {
    return 'Set opening hours for at least one day'
  }

  for (const day of openDays) {
    if (day.slots.length === 0) {
      return `Add a time range for ${WEEKDAYS.find((d) => d.id === day.day)?.label ?? day.day}`
    }
    for (const slot of day.slots) {
      if (slot.start >= slot.end) {
        return `End time must be after start time on ${WEEKDAYS.find((d) => d.id === day.day)?.label ?? day.day}`
      }
    }
  }

  return undefined
}

export function formatOpeningHoursNote(hours: WeeklyOpeningHours): string {
  return hours
    .filter((day) => day.isOpen && day.slots.length > 0)
    .map((day) => {
      const label = WEEKDAYS.find((d) => d.id === day.day)?.short ?? day.day
      const ranges = day.slots.map((slot) => `${slot.start}–${slot.end}`).join(', ')
      return `${label} ${ranges}`
    })
    .join('; ')
}

export function formatOpeningHoursSummary(hours: WeeklyOpeningHours): string {
  const note = formatOpeningHoursNote(hours)
  return note || '—'
}

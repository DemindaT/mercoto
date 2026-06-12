import type { Booking } from '../data/catalog'

const ALL_TIMES = ['09:00', '10:00', '10:30', '11:00', '12:00', '14:00', '15:00', '15:30', '17:00']

export type TimeSlot = {
  time: string
  available: boolean
  bookedBays: number
  bayCapacity: number
}

export type DaySlots = {
  date: string
  times: TimeSlot[]
}

/** Smart calendar: gray out slots when all bays are booked (default 3 bays). */
export function getSmartCalendarSlots(
  businessId: string,
  existingBookings: Booking[],
  bayCapacity = 3,
): DaySlots[] {
  const active = existingBookings.filter(
    (b) =>
      b.businessId === businessId &&
      b.status !== 'cancelled' &&
      b.date &&
      b.time,
  )

  const countAt = (date: string, time: string) =>
    active.filter((b) => b.date === date && b.time === time).length

  const days: DaySlots[] = []
  const today = new Date()

  for (let d = 0; d < 14; d++) {
    const dt = new Date(today)
    dt.setDate(today.getDate() + d)
    if (dt.getDay() === 0) continue

    const dateStr = dt.toISOString().slice(0, 10)
    const times: TimeSlot[] = ALL_TIMES.map((time) => {
      const bookedBays = countAt(dateStr, time)
      const available = bookedBays < bayCapacity
      return { time, available, bookedBays, bayCapacity }
    })

    days.push({ date: dateStr, times })
  }

  return days
}

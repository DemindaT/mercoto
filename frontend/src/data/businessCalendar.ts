/** Partner calendar — hours, views, blocked time & closures */

export type CalendarViewMode = 'day' | 'week'

export const CALENDAR_START_HOUR = 8
export const CALENDAR_END_HOUR = 20
export const CALENDAR_SLOT_MINUTES = 15

export const CALENDAR_DAY_START_MIN = CALENDAR_START_HOUR * 60
export const CALENDAR_DAY_END_MIN = CALENDAR_END_HOUR * 60

export type BlockedTime = {
  id: string
  staffId: string
  date: string
  startMinutes: number
  endMinutes: number
  label?: string
}

/** Workshop closure — full day or partial hours (whole service center) */
export type ServiceCenterClosure = {
  id: string
  date: string
  allDay: boolean
  startMinutes?: number
  endMinutes?: number
  label?: string
}

export type CalendarEventKind = 'appointment' | 'blocked' | 'walk_in' | 'closure'

export type CalendarEvent = {
  id: string
  kind: CalendarEventKind
  staffId: string
  date: string
  startMinutes: number
  endMinutes: number
  title: string
  subtitle?: string
  bookingId?: string
  clientName?: string
}

export const TEAM_AVATARS: Record<string, string> = {
  t1: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&h=80&fit=crop',
  t2: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&h=80&fit=crop',
}

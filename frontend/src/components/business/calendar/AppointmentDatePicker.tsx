import { useEffect, useMemo, useRef, useState } from 'react'
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react'
import {
  addDays,
  addMonths,
  getMonthCalendarDays,
  getWeekDayDates,
  parseDateString,
  toDateString,
} from '../../../lib/businessCalendarUtils'

const WEEKDAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const

export type AppointmentDatePickerProps = {
  value: string
  onChange: (date: string) => void
  /** Styling context: full modal strip vs preview dropdown */
  variant?: 'modal' | 'preview'
  className?: string
  /** Called after user picks a day (e.g. close parent popover) */
  onPick?: (date: string) => void
}

export function AppointmentDatePicker({
  value,
  onChange,
  variant = 'modal',
  className = '',
  onPick,
}: AppointmentDatePickerProps) {
  const [moreDatesOpen, setMoreDatesOpen] = useState(false)
  const [monthView, setMonthView] = useState(() => parseDateString(value))
  const moreDatesRef = useRef<HTMLDivElement>(null)

  const todayStr = toDateString(new Date())
  const weekDays = useMemo(() => getWeekDayDates(parseDateString(value)), [value])

  const weekLabel = useMemo(() => {
    const start = weekDays[0]
    const end = weekDays[6]
    if (!start || !end) return ''
    const sameMonth = start.getMonth() === end.getMonth()
    if (sameMonth) {
      return start.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })
    }
    return `${start.toLocaleDateString('en-GB', { month: 'short' })} – ${end.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })}`
  }, [weekDays])

  const shiftWeek = (direction: -1 | 1) => {
    let next = addDays(parseDateString(value), direction * 7)
    let nextStr = toDateString(next)
    if (direction === -1 && nextStr < todayStr) {
      const days = getWeekDayDates(next)
      const firstBookable = days.find((d) => toDateString(d) >= todayStr)
      if (!firstBookable) return
      nextStr = toDateString(firstBookable)
    }
    if (nextStr >= todayStr) pickDate(nextStr)
  }

  const monthDays = useMemo(() => getMonthCalendarDays(monthView), [monthView])
  const monthViewLabel = monthView.toLocaleDateString('en-GB', {
    month: 'long',
    year: 'numeric',
  })

  const canGoPrevWeek = weekDays[0]
    ? toDateString(addDays(weekDays[0], -1)) >= todayStr
    : false

  const pickDate = (ds: string) => {
    onChange(ds)
    onPick?.(ds)
  }

  useEffect(() => {
    if (!moreDatesOpen) return
    setMonthView(parseDateString(value))
  }, [moreDatesOpen, value])

  useEffect(() => {
    if (!moreDatesOpen) return
    const onPointerDown = (e: MouseEvent) => {
      if (moreDatesRef.current?.contains(e.target as Node)) return
      setMoreDatesOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    return () => document.removeEventListener('mousedown', onPointerDown)
  }, [moreDatesOpen])

  const barClass =
    variant === 'preview'
      ? 'biz-cal__appt-date-bar biz-cal__appt-date-bar--preview'
      : 'biz-cal__appt-date-bar'

  return (
    <div className={`${barClass} ${className}`.trim()}>
      <div className="biz-cal__appt-date-bar-nav">
        <button
          type="button"
          className="biz-cal__btn biz-cal__btn--icon biz-cal__appt-date-nav-btn"
          onClick={() => shiftWeek(-1)}
          disabled={!canGoPrevWeek}
          aria-label="Previous week"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <span className="biz-cal__appt-date-month">{weekLabel}</span>
        <button
          type="button"
          className="biz-cal__btn biz-cal__btn--icon biz-cal__appt-date-nav-btn"
          onClick={() => shiftWeek(1)}
          aria-label="Next week"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
        <div className="biz-cal__more-dates-wrap" ref={moreDatesRef}>
          <button
            type="button"
            className={`biz-cal__appt-date-calendar-btn ${moreDatesOpen ? 'biz-cal__appt-date-calendar-btn--active' : ''}`}
            aria-expanded={moreDatesOpen}
            aria-haspopup="dialog"
            onClick={() => setMoreDatesOpen((v) => !v)}
          >
            <Calendar className="h-4 w-4" />
            <span>More dates</span>
          </button>
          {moreDatesOpen && (
            <div
              className="biz-cal__more-dates-popover"
              role="dialog"
              aria-label="Choose appointment date"
            >
              <div className="biz-cal__more-dates-popover-nav">
                <button
                  type="button"
                  className="biz-cal__btn biz-cal__btn--icon biz-cal__appt-date-nav-btn"
                  onClick={() => setMonthView((m) => addMonths(m, -1))}
                  aria-label="Previous month"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <span className="biz-cal__more-dates-popover-month">{monthViewLabel}</span>
                <button
                  type="button"
                  className="biz-cal__btn biz-cal__btn--icon biz-cal__appt-date-nav-btn"
                  onClick={() => setMonthView((m) => addMonths(m, 1))}
                  aria-label="Next month"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
              <div className="biz-cal__more-dates-weekdays">
                {WEEKDAY_LABELS.map((name) => (
                  <span key={name} className="biz-cal__more-dates-weekday">
                    {name}
                  </span>
                ))}
              </div>
              <div className="biz-cal__more-dates-grid">
                {monthDays.map(({ date: d, inMonth }) => {
                  const ds = toDateString(d)
                  const isSelected = ds === value
                  const isToday = ds === todayStr
                  const isPast = ds < todayStr
                  return (
                    <button
                      key={ds}
                      type="button"
                      disabled={isPast}
                      className={`biz-cal__more-dates-day ${!inMonth ? 'biz-cal__more-dates-day--outside' : ''} ${isSelected ? 'biz-cal__more-dates-day--selected' : ''} ${isToday && !isSelected ? 'biz-cal__more-dates-day--today' : ''}`}
                      onClick={() => {
                        pickDate(ds)
                        setMoreDatesOpen(false)
                      }}
                    >
                      {d.getDate()}
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="biz-cal__appt-date-days" role="group" aria-label="Appointment date">
        {weekDays.map((d) => {
          const ds = toDateString(d)
          const isSelected = ds === value
          const isToday = ds === todayStr
          const isPast = ds < todayStr
          return (
            <button
              key={ds}
              type="button"
              disabled={isPast}
              className={`biz-cal__appt-day ${isSelected ? 'biz-cal__appt-day--selected' : ''} ${isToday && !isSelected ? 'biz-cal__appt-day--today' : ''}`}
              aria-pressed={isSelected}
              aria-label={d.toLocaleDateString('en-GB', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
              })}
              onClick={() => pickDate(ds)}
            >
              <span className="biz-cal__appt-day-name">
                {d.toLocaleDateString('en-GB', { weekday: 'short' })}
              </span>
              <span className="biz-cal__appt-day-num">{d.getDate()}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

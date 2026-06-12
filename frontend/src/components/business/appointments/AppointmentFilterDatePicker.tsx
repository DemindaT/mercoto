import { useEffect, useMemo, useRef, useState } from 'react'
import { Calendar, ChevronLeft, ChevronRight, X } from 'lucide-react'
import {
  addMonths,
  getMonthCalendarDays,
  parseDateString,
  toDateString,
} from '../../../lib/businessCalendarUtils'
import { formatAppointmentDateHeading } from '../../../lib/businessAppointmentsList'

const WEEKDAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const

type Props = {
  value: string | null
  onChange: (date: string | null) => void
}

export function AppointmentFilterDatePicker({ value, onChange }: Props) {
  const [open, setOpen] = useState(false)
  const [monthView, setMonthView] = useState(() => parseDateString(value ?? toDateString(new Date())))
  const wrapRef = useRef<HTMLDivElement>(null)

  const monthDays = useMemo(() => getMonthCalendarDays(monthView), [monthView])
  const monthViewLabel = monthView.toLocaleDateString('en-GB', {
    month: 'long',
    year: 'numeric',
  })

  const displayLabel = value ? formatAppointmentDateHeading(value) : 'All dates'

  useEffect(() => {
    if (!open) return
    setMonthView(parseDateString(value ?? toDateString(new Date())))
  }, [open, value])

  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const pickDate = (date: string) => {
    onChange(date)
    setOpen(false)
  }

  return (
    <div className="biz-appts__date-filter" ref={wrapRef}>
      <button
        type="button"
        className={`biz-appts__date-trigger ${open ? 'biz-appts__date-trigger--open' : ''}`}
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((current) => !current)}
      >
        <Calendar className="biz-appts__date-trigger-icon" aria-hidden />
        <span className="biz-appts__date-trigger-label">{displayLabel}</span>
        {value ? (
          <span
            role="button"
            tabIndex={0}
            className="biz-appts__date-clear"
            aria-label="Clear date filter"
            onClick={(e) => {
              e.stopPropagation()
              onChange(null)
              setOpen(false)
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                e.stopPropagation()
                onChange(null)
                setOpen(false)
              }
            }}
          >
            <X className="h-3.5 w-3.5" aria-hidden />
          </span>
        ) : null}
      </button>

      {open ? (
        <div className="biz-appts__date-popover" role="dialog" aria-label="Filter by date">
          <div className="biz-appts__date-popover-nav">
            <button
              type="button"
              className="biz-appts__date-nav-btn"
              onClick={() => setMonthView((month) => addMonths(month, -1))}
              aria-label="Previous month"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="biz-appts__date-popover-month">{monthViewLabel}</span>
            <button
              type="button"
              className="biz-appts__date-nav-btn"
              onClick={() => setMonthView((month) => addMonths(month, 1))}
              aria-label="Next month"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <div className="biz-appts__date-weekdays">
            {WEEKDAY_LABELS.map((name) => (
              <span key={name} className="biz-appts__date-weekday">
                {name}
              </span>
            ))}
          </div>
          <div className="biz-appts__date-grid">
            {monthDays.map(({ date, inMonth }) => {
              const dateStr = toDateString(date)
              const isSelected = dateStr === value
              const isToday = dateStr === toDateString(new Date())
              return (
                <button
                  key={dateStr}
                  type="button"
                  className={`biz-appts__date-day ${!inMonth ? 'biz-appts__date-day--outside' : ''} ${isSelected ? 'biz-appts__date-day--selected' : ''} ${isToday && !isSelected ? 'biz-appts__date-day--today' : ''}`}
                  onClick={() => pickDate(dateStr)}
                >
                  {date.getDate()}
                </button>
              )
            })}
          </div>
          <button
            type="button"
            className="biz-appts__date-all-btn"
            onClick={() => {
              onChange(null)
              setOpen(false)
            }}
          >
            Show all dates
          </button>
        </div>
      ) : null}
    </div>
  )
}

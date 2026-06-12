import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon } from '../icons'

const TIME_SLOTS: string[] = (() => {
  const slots = ['Any time']
  for (let hour = 0; hour < 24; hour++) {
    for (const minute of [0, 30]) {
      slots.push(
        `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`,
      )
    }
  }
  return slots
})()

type Props = {
  date: string
  time: string
  onChange: (date: string, time: string) => void
  /** Header pill — muted “Any time” + chevron */
  compact?: boolean
}

function formatDisplay(date: string, time: string): string {
  if (!date && (!time || time === 'Any time')) return 'Any time'
  const parts: string[] = []
  if (date) {
    parts.push(
      new Date(date + 'T12:00:00').toLocaleDateString('en-LK', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      }),
    )
  }
  if (time && time !== 'Any time') parts.push(time)
  return parts.join(' · ') || 'Any time'
}

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate()
}

function getFirstDayOfMonth(year: number, month: number) {
  return new Date(year, month, 1).getDay()
}

export function DateTimeSelector({ date, time, onChange, compact = false }: Props) {
  const [open, setOpen] = useState(false)
  const today = new Date()
  const [viewYear, setViewYear] = useState(today.getFullYear())
  const [viewMonth, setViewMonth] = useState(today.getMonth())
  const triggerRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const timeListRef = useRef<HTMLDivElement>(null)
  const activeTimeRef = useRef<HTMLButtonElement>(null)
  const [position, setPosition] = useState({ top: 0, left: 0, width: 340 })

  const updatePosition = () => {
    const el = triggerRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const panelWidth = Math.min(340, window.innerWidth - 16)
    let left = rect.left
    if (left + panelWidth > window.innerWidth - 8) {
      left = window.innerWidth - panelWidth - 8
    }
    if (left < 8) left = 8
    setPosition({
      top: rect.bottom + 8,
      left,
      width: panelWidth,
    })
  }

  useLayoutEffect(() => {
    if (!open) return
    updatePosition()
    window.addEventListener('resize', updatePosition)
    window.addEventListener('scroll', updatePosition, true)
    return () => {
      window.removeEventListener('resize', updatePosition)
      window.removeEventListener('scroll', updatePosition, true)
    }
  }, [open])

  useLayoutEffect(() => {
    if (!open || !timeListRef.current) return
    const active = activeTimeRef.current
    if (active) {
      active.scrollIntoView({ block: 'center', behavior: 'auto' })
    } else {
      timeListRef.current.scrollTop = 0
    }
  }, [open, time])

  useEffect(() => {
    if (!open) return
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as Node
      if (
        triggerRef.current?.contains(target) ||
        panelRef.current?.contains(target)
      ) {
        return
      }
      setOpen(false)
    }
    document.addEventListener('mousedown', onDocClick)
    return () => document.removeEventListener('mousedown', onDocClick)
  }, [open])

  const daysInMonth = getDaysInMonth(viewYear, viewMonth)
  const firstDay = getFirstDayOfMonth(viewYear, viewMonth)
  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-LK', {
    month: 'short',
    year: 'numeric',
  })

  const todayStr = today.toISOString().slice(0, 10)

  const selectDate = (day: number) => {
    const m = String(viewMonth + 1).padStart(2, '0')
    const d = String(day).padStart(2, '0')
    onChange(`${viewYear}-${m}-${d}`, time)
  }

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11)
      setViewYear((y) => y - 1)
    } else setViewMonth((m) => m - 1)
  }

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0)
      setViewYear((y) => y + 1)
    } else setViewMonth((m) => m + 1)
  }

  const isPast = (day: number) => {
    const m = String(viewMonth + 1).padStart(2, '0')
    const d = String(day).padStart(2, '0')
    return `${viewYear}-${m}-${d}` < todayStr
  }

  const isSelected = (day: number) => {
    if (!date) return false
    const m = String(viewMonth + 1).padStart(2, '0')
    const d = String(day).padStart(2, '0')
    return date === `${viewYear}-${m}-${d}`
  }

  const clear = () => {
    onChange('', '')
    setOpen(false)
  }

  const panel = open ? (
    <div
      ref={panelRef}
      role="dialog"
      aria-label="Choose date and time"
      className="fixed z-[9999] rounded-lg border border-brand-gray-200 bg-white p-3 shadow-[var(--shadow-search)]"
      style={{
        top: position.top,
        left: position.left,
        width: position.width,
      }}
    >
      <div className="flex gap-2">
        <div className="min-w-0 flex-1">
          <div className="mb-2 flex items-center justify-between">
            <button
              type="button"
              aria-label="Previous month"
              className="flex h-6 w-6 items-center justify-center rounded-full text-brand-gray-600 transition-colors hover:bg-brand-gray-100 hover:text-brand-primary"
              onClick={prevMonth}
            >
              <ChevronLeftIcon className="h-3.5 w-3.5" />
            </button>
            <span className="text-xs font-semibold text-brand-black">{monthLabel}</span>
            <button
              type="button"
              aria-label="Next month"
              className="flex h-6 w-6 items-center justify-center rounded-full text-brand-gray-600 transition-colors hover:bg-brand-gray-100 hover:text-brand-primary"
              onClick={nextMonth}
            >
              <ChevronRightIcon className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mb-1 grid grid-cols-7 gap-0.5 text-center text-[10px] font-medium text-brand-gray-500">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
              <span key={d}>{d}</span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-0.5">
            {Array.from({ length: firstDay }).map((_, i) => (
              <span key={`empty-${i}`} />
            ))}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1
              const past = isPast(day)
              const selected = isSelected(day)
              return (
                <button
                  key={day}
                  type="button"
                  disabled={past}
                  className={`h-7 rounded-full text-xs font-medium transition-colors ${
                    selected
                      ? 'bg-brand-primary text-white'
                      : past
                        ? 'cursor-not-allowed text-brand-gray-400'
                        : 'text-brand-black hover:bg-brand-gray-100 hover:text-brand-primary'
                  }`}
                  onClick={() => selectDate(day)}
                >
                  {day}
                </button>
              )
            })}
          </div>
        </div>

        <div className="flex w-[80px] shrink-0 flex-col border-l border-brand-gray-200 pl-2">
          <p className="mb-1.5 shrink-0 text-center text-[10px] font-semibold uppercase tracking-wide text-brand-gray-500">
            Time
          </p>
          <div
            ref={timeListRef}
            className="hide-scrollbar flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto pr-0.5"
            style={{ maxHeight: '196px' }}
          >
            {TIME_SLOTS.map((slot) => {
              const active = (time || 'Any time') === slot
              return (
                <button
                  key={slot}
                  ref={active ? activeTimeRef : undefined}
                  type="button"
                  className={`shrink-0 w-full rounded-full border px-1 py-1 text-center text-[10px] font-medium leading-tight transition-colors ${
                    active
                      ? 'border-brand-primary bg-brand-primary text-white'
                      : 'border-brand-gray-200 text-brand-gray-700 hover:border-brand-primary hover:text-brand-primary'
                  }`}
                  onClick={() => onChange(date, slot === 'Any time' ? '' : slot)}
                >
                  {slot}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      <div className="mt-2 flex justify-between border-t border-brand-gray-100 pt-2">
        <button
          type="button"
          className="text-xs font-medium text-brand-gray-500 hover:text-brand-primary"
          onClick={clear}
        >
          Clear
        </button>
        <button
          type="button"
          className="rounded-full bg-brand-primary px-3 py-1 text-xs font-semibold text-white hover:bg-brand-accent"
          onClick={() => setOpen(false)}
        >
          Done
        </button>
      </div>
    </div>
  ) : null

  const isPlaceholder = !date && (!time || time === 'Any time')

  return (
    <div className="relative min-w-0 flex-1">
      <button
        ref={triggerRef}
        type="button"
        className={`flex w-full min-w-0 items-center justify-between gap-1 text-left font-medium ${
          'text-sm'
        } text-brand-black`}
        onClick={() => {
          setOpen((v) => {
            if (!v) updatePosition()
            return !v
          })
        }}
        aria-expanded={open}
        aria-haspopup="dialog"
      >
        <span className={`truncate ${isPlaceholder ? 'text-brand-gray-500' : ''}`}>
          {formatDisplay(date, time)}
        </span>
        {compact && (
          <ChevronDownIcon className="h-4 w-4 shrink-0 text-brand-gray-500" />
        )}
      </button>

      {panel && createPortal(panel, document.body)}
    </div>
  )
}

import { useCallback, useEffect, useMemo, useRef } from 'react'
import { CALENDAR_SLOT_MINUTES } from '../../../data/businessCalendar'
import { formatMinutesAsTime, parseTimeToMinutes } from '../../../lib/businessCalendarUtils'

const ITEM_H = 44
const PAD_ROWS = 2

export type Time12Parts = {
  hour12: number
  minute: number
  period: 'AM' | 'PM'
}

export function parseTo12Parts(time24: string): Time12Parts {
  const total = parseTimeToMinutes(time24)
  const h24 = Math.floor(total / 60)
  const minute = total % 60
  const period: 'AM' | 'PM' = h24 >= 12 ? 'PM' : 'AM'
  let hour12 = h24 % 12
  if (hour12 === 0) hour12 = 12
  return { hour12, minute, period }
}

export function partsTo24Time(parts: Time12Parts): string {
  const { hour12, minute, period } = parts
  let h24 = hour12 % 12
  if (period === 'AM' && hour12 === 12) h24 = 0
  if (period === 'PM' && hour12 === 12) h24 = 12
  if (period === 'PM' && hour12 !== 12) h24 += 12
  return formatMinutesAsTime(h24 * 60 + minute)
}

const HOURS_12 = Array.from({ length: 12 }, (_, i) => i + 1)
const MINUTES = Array.from({ length: 60 / CALENDAR_SLOT_MINUTES }, (_, i) => i * CALENDAR_SLOT_MINUTES)
const PERIODS: Time12Parts['period'][] = ['AM', 'PM']

type DrumColumnProps<T extends string | number> = {
  items: readonly T[]
  value: T
  onChange: (value: T) => void
  format?: (value: T) => string
  'aria-label': string
}

function DrumColumn<T extends string | number>({
  items,
  value,
  onChange,
  format,
  'aria-label': ariaLabel,
}: DrumColumnProps<T>) {
  const listRef = useRef<HTMLUListElement>(null)
  const index = items.indexOf(value)
  const scrollEndTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const scrollToIndex = useCallback((i: number, smooth = false) => {
    const el = listRef.current
    if (!el || i < 0) return
    el.scrollTo({ top: i * ITEM_H, behavior: smooth ? 'smooth' : 'auto' })
  }, [])

  useEffect(() => {
    scrollToIndex(index >= 0 ? index : 0)
  }, [index, scrollToIndex])

  const handleScroll = () => {
    if (scrollEndTimer.current) clearTimeout(scrollEndTimer.current)
    scrollEndTimer.current = setTimeout(() => {
      const el = listRef.current
      if (!el) return
      const i = Math.round(el.scrollTop / ITEM_H)
      const clamped = Math.max(0, Math.min(items.length - 1, i))
      if (items[clamped] !== value) onChange(items[clamped])
    }, 80)
  }

  return (
    <ul
      ref={listRef}
      className="biz-cal__drum-col"
      role="listbox"
      aria-label={ariaLabel}
      onScroll={handleScroll}
    >
      {Array.from({ length: PAD_ROWS }).map((_, i) => (
        <li key={`pad-top-${i}`} className="biz-cal__drum-pad" aria-hidden />
      ))}
      {items.map((item) => {
        const selected = item === value
        return (
          <li
            key={String(item)}
            role="option"
            aria-selected={selected}
            className={`biz-cal__drum-item ${selected ? 'biz-cal__drum-item--selected' : ''}`}
            onClick={() => {
              onChange(item)
              scrollToIndex(items.indexOf(item), true)
            }}
          >
            {format ? format(item) : String(item)}
          </li>
        )
      })}
      {Array.from({ length: PAD_ROWS }).map((_, i) => (
        <li key={`pad-bot-${i}`} className="biz-cal__drum-pad" aria-hidden />
      ))}
    </ul>
  )
}

type DrumTimePickerProps = {
  value: string
  onChange: (time24: string) => void
}

export function DrumTimePicker({ value, onChange }: DrumTimePickerProps) {
  const parts = useMemo(() => parseTo12Parts(value), [value])

  const setParts = (next: Partial<Time12Parts>) => {
    onChange(partsTo24Time({ ...parts, ...next }))
  }

  return (
    <div className="biz-cal__drum-picker">
      <div className="biz-cal__drum-highlight" aria-hidden />
      <DrumColumn
        items={HOURS_12}
        value={parts.hour12}
        onChange={(hour12) => setParts({ hour12 })}
        aria-label="Hour"
      />
      <DrumColumn
        items={MINUTES}
        value={parts.minute}
        onChange={(minute) => setParts({ minute })}
        format={(m) => String(m).padStart(2, '0')}
        aria-label="Minute"
      />
      <DrumColumn
        items={PERIODS}
        value={parts.period}
        onChange={(period) => setParts({ period })}
        aria-label="AM or PM"
      />
    </div>
  )
}

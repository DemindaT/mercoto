import { Plus, X } from 'lucide-react'
import {
  TIME_OPTIONS,
  WEEKDAYS,
  addDaySlot,
  removeDaySlot,
  toggleDayOpen,
  updateDaySlot,
  type WeeklyOpeningHours,
  type WeekdayId,
} from '../../data/openingHours'
import './opening-hours.css'

type OpeningHoursSelectorProps = {
  value: WeeklyOpeningHours
  onChange: (hours: WeeklyOpeningHours) => void
  variant?: 'setup' | 'profile'
  showHeader?: boolean
  error?: string
}

export function OpeningHoursSelector({
  value,
  onChange,
  variant = 'setup',
  showHeader = false,
  error,
}: OpeningHoursSelectorProps) {
  const rootClass = `oh-selector oh-selector--${variant}${error ? ' oh-selector--error' : ''}`

  const handleToggleDay = (dayId: WeekdayId) => {
    const day = value.find((entry) => entry.day === dayId)
    if (!day) return
    onChange(toggleDayOpen(value, dayId, !day.isOpen))
  }

  return (
    <div className={rootClass}>
      {showHeader && (
        <header className="oh-selector__header">
          <h2 className="oh-selector__title">Add your opening hours</h2>
          <p className="oh-selector__lead">
            Let clients know your standard opening hours. These will be displayed on your profile
            but do not affect your scheduled shifts.
          </p>
        </header>
      )}

      <div className="oh-selector__day-pills" role="group" aria-label="Days of the week">
        {WEEKDAYS.map(({ id, short }) => {
          const day = value.find((entry) => entry.day === id)
          const isActive = day?.isOpen ?? false
          return (
            <button
              key={id}
              type="button"
              className={`oh-selector__day-pill${isActive ? ' oh-selector__day-pill--active' : ''}`}
              aria-pressed={isActive}
              onClick={() => handleToggleDay(id)}
            >
              {short}
            </button>
          )
        })}
      </div>

      <ul className="oh-selector__days">
        {WEEKDAYS.map(({ id, label }) => {
          const day = value.find((entry) => entry.day === id)
          if (!day) return null

          return (
            <li
              key={id}
              className={`oh-selector__day-row${day.isOpen ? ' oh-selector__day-row--open' : ' oh-selector__day-row--closed'}`}
            >
              <div className="oh-selector__day-meta">
                <span className="oh-selector__day-name">{label}</span>
                <span
                  className={`oh-selector__day-status${day.isOpen ? ' oh-selector__day-status--open' : ''}`}
                >
                  {day.isOpen ? 'Open' : 'Closed'}
                </span>
              </div>

              {day.isOpen ? (
                <div className="oh-selector__slots">
                  {day.slots.map((slot, slotIndex) => (
                    <div key={`${id}-${slotIndex}`} className="oh-selector__slot">
                      <select
                        className="oh-selector__time"
                        value={slot.start}
                        aria-label={`${label} start time`}
                        onChange={(e) =>
                          onChange(updateDaySlot(value, id, slotIndex, { start: e.target.value }))
                        }
                      >
                        {TIME_OPTIONS.map((time) => (
                          <option key={`${id}-start-${time}`} value={time}>
                            {time}
                          </option>
                        ))}
                      </select>
                      <span className="oh-selector__to">To</span>
                      <select
                        className="oh-selector__time"
                        value={slot.end}
                        aria-label={`${label} end time`}
                        onChange={(e) =>
                          onChange(updateDaySlot(value, id, slotIndex, { end: e.target.value }))
                        }
                      >
                        {TIME_OPTIONS.map((time) => (
                          <option key={`${id}-end-${time}`} value={time}>
                            {time}
                          </option>
                        ))}
                      </select>
                      {day.slots.length > 1 && (
                        <button
                          type="button"
                          className="oh-selector__remove-slot"
                          aria-label={`Remove time slot for ${label}`}
                          onClick={() => onChange(removeDaySlot(value, id, slotIndex))}
                        >
                          <X size={16} aria-hidden />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="oh-selector__closed">Closed all day</div>
              )}

              {day.isOpen && (
                <button
                  type="button"
                  className="oh-selector__add-slot"
                  aria-label={`Add time slot for ${label}`}
                  onClick={() => onChange(addDaySlot(value, id))}
                >
                  <Plus size={18} aria-hidden />
                </button>
              )}
            </li>
          )
        })}
      </ul>

      {error && <p className="oh-selector__error">{error}</p>}
    </div>
  )
}

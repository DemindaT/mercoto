import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  Calendar,
  CalendarOff,
  ChevronLeft,
  ChevronRight,
  Clock,
  Plus,
  RefreshCw,
  UserPlus,
  Users,
  X,
} from 'lucide-react'
import { BUSINESS_DASHBOARD_PATH } from '../../../data/business'
import type { CalendarViewMode } from '../../../data/businessCalendar'
import {
  CALENDAR_DAY_END_MIN,
  CALENDAR_DAY_START_MIN,
  CALENDAR_SLOT_MINUTES,
  TEAM_AVATARS,
} from '../../../data/businessCalendar'
import { useBusiness } from '../../../context/BusinessContext'
import { useBusinessCalendar } from '../../../context/BusinessCalendarContext'
import {
  addDays,
  formatCalendarHeaderDate,
  formatMinutesAsTime,
  formatMinutesRange,
  generateHourLabels,
  getWeekDayDates,
  isRangeClosedByCenter,
  slotHeightPercent,
  slotTopPercent,
  toDateString,
} from '../../../lib/businessCalendarUtils'
import { AppointmentPreviewPanel } from './AppointmentPreviewPanel'
import {
  CalendarAddAppointmentModal,
  CalendarBlockedTimeModal,
  CalendarClosuresModal,
} from './CalendarModals'
import type { CalendarEvent } from '../../../data/businessCalendar'
import '../../../business/business-calendar.css'

type SlotClick = {
  staffId: string
  date: string
  startMinutes: number
  x: number
  y: number
}

type QuickAction = 'appointment' | 'blocked' | 'closed' | null

const BOOKING_DRAG_MIME = 'application/x-mercoto-booking-id'

export function BusinessCalendarView() {
  const { team } = useBusiness()
  const { events, closures, reassignAppointmentStaff } = useBusinessCalendar()
  const [searchParams, setSearchParams] = useSearchParams()

  const [viewDate, setViewDate] = useState(() => new Date())
  const [viewMode, setViewMode] = useState<CalendarViewMode>('day')
  const [teamFilter, setTeamFilter] = useState<string>(() => {
    const staff = searchParams.get('staff')
    return staff && team.some((t) => t.id === staff) ? staff : 'all'
  })
  const [slotClick, setSlotClick] = useState<SlotClick | null>(null)
  const [quickAction, setQuickAction] = useState<QuickAction>(null)
  const [addMenuOpen, setAddMenuOpen] = useState(false)
  const [previewBookingId, setPreviewBookingId] = useState<string | null>(null)
  const [dragBookingId, setDragBookingId] = useState<string | null>(null)
  const [dropStaffId, setDropStaffId] = useState<string | null>(null)

  const dateStr = toDateString(viewDate)

  useEffect(() => {
    const staff = searchParams.get('staff')
    if (staff && team.some((t) => t.id === staff)) {
      setTeamFilter(staff)
      setViewMode('day')
    } else if (!staff) {
      setTeamFilter('all')
    }
  }, [searchParams, team])

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    document.querySelector<HTMLElement>('.biz-cal__body')?.scrollTo({ top: 0, left: 0 })
  }, [searchParams])

  const handleTeamFilterChange = useCallback(
    (staffId: string) => {
      setTeamFilter(staffId)
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          if (staffId === 'all') {
            next.delete('staff')
          } else {
            next.set('staff', staffId)
          }
          return next
        },
        { replace: true },
      )
    },
    [setSearchParams],
  )

  const visibleStaff = useMemo(() => {
    if (teamFilter === 'all') return team
    return team.filter((t) => t.id === teamFilter)
  }, [team, teamFilter])

  const weekDates = useMemo(() => getWeekDayDates(viewDate), [viewDate])

  const goToday = () => setViewDate(new Date())
  const goPrev = () => setViewDate((d) => addDays(d, viewMode === 'week' ? -7 : -1))
  const goNext = () => setViewDate((d) => addDays(d, viewMode === 'week' ? 7 : 1))

  const hourLabels = generateHourLabels()
  const slotCount =
    (CALENDAR_DAY_END_MIN - CALENDAR_DAY_START_MIN) / CALENDAR_SLOT_MINUTES

  const handleSlotClick = useCallback(
    (staffId: string, date: string, startMinutes: number, ev: React.MouseEvent) => {
      const slotEnd = startMinutes + CALENDAR_SLOT_MINUTES
      if (isRangeClosedByCenter(date, startMinutes, slotEnd, closures)) return
      setSlotClick({
        staffId,
        date,
        startMinutes,
        x: ev.clientX,
        y: ev.clientY,
      })
    },
    [closures],
  )

  const closePopovers = () => {
    setSlotClick(null)
    setQuickAction(null)
    setAddMenuOpen(false)
  }

  const openAppointmentPreview = (ev: CalendarEvent) => {
    if (ev.kind !== 'appointment' || !ev.bookingId) return
    closePopovers()
    setPreviewBookingId(ev.bookingId)
  }

  const clearDragState = () => {
    setDragBookingId(null)
    setDropStaffId(null)
  }

  const handleEventDragStart = (ev: CalendarEvent, e: React.DragEvent) => {
    if (ev.kind !== 'appointment' || !ev.bookingId) return
    e.dataTransfer.setData(BOOKING_DRAG_MIME, ev.bookingId)
    e.dataTransfer.effectAllowed = 'move'
    setDragBookingId(ev.bookingId)
  }

  const handleStaffDragOver = (staffId: string, e: React.DragEvent) => {
    if (!dragBookingId && !e.dataTransfer.types.includes(BOOKING_DRAG_MIME)) return
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    setDropStaffId(staffId)
  }

  const handleStaffDrop = (staffId: string, e: React.DragEvent) => {
    e.preventDefault()
    const bookingId = e.dataTransfer.getData(BOOKING_DRAG_MIME) || dragBookingId
    if (bookingId) {
      reassignAppointmentStaff(bookingId, staffId)
    }
    clearDragState()
  }

  const renderCalendarEvent = (ev: CalendarEvent) => {
    const isAppointment = ev.kind === 'appointment'
    const isSelected = isAppointment && ev.bookingId === previewBookingId
    const canDrag = isAppointment && !!ev.bookingId && viewMode === 'day'
    const eventClass =
      ev.kind === 'blocked'
        ? 'blocked'
        : ev.kind === 'closure'
          ? 'closure'
          : 'appointment'
    return (
      <div
        key={ev.id}
        className={`biz-cal__event biz-cal__event--${eventClass} ${isSelected ? 'biz-cal__event--selected' : ''} ${dragBookingId === ev.bookingId ? 'biz-cal__event--dragging' : ''}`}
        style={{
          top: `${slotTopPercent(ev.startMinutes)}%`,
          height: `${slotHeightPercent(ev.startMinutes, ev.endMinutes)}%`,
        }}
        title={
          canDrag
            ? `${ev.kind === 'appointment' && ev.subtitle ? `${ev.title} · ${ev.subtitle}` : ev.title} — drag to reassign`
            : ev.kind === 'appointment' && ev.subtitle
              ? `${ev.title} · ${ev.subtitle}`
              : ev.title
        }
        draggable={canDrag}
        onDragStart={canDrag ? (e) => handleEventDragStart(ev, e) : undefined}
        onDragEnd={canDrag ? clearDragState : undefined}
        onDoubleClick={
          isAppointment && ev.bookingId
            ? (e) => {
                e.stopPropagation()
                openAppointmentPreview(ev)
              }
            : undefined
        }
      >
        <div className="biz-cal__event-time">
          {formatMinutesRange(ev.startMinutes, ev.endMinutes)}
        </div>
        <div className="biz-cal__event-title">
          {ev.kind === 'appointment' && ev.subtitle ? (
            <>
              <span>{ev.title}</span>
              <span className="biz-cal__event-title-sep" aria-hidden>
                {' '}
                ·{' '}
              </span>
              <span>{ev.subtitle}</span>
            </>
          ) : (
            ev.title
          )}
        </div>
      </div>
    )
  }

  const renderSlotHits = (staffId: string, date: string) =>
    Array.from({ length: slotCount }, (_, i) => {
      const startMinutes = CALENDAR_DAY_START_MIN + i * CALENDAR_SLOT_MINUTES
      const top = slotTopPercent(startMinutes)
      const height = slotHeightPercent(
        startMinutes,
        startMinutes + CALENDAR_SLOT_MINUTES,
      )
      const slotEnd = startMinutes + CALENDAR_SLOT_MINUTES
      const isClosed = isRangeClosedByCenter(date, startMinutes, slotEnd, closures)
      const isActive =
        slotClick?.staffId === staffId &&
        slotClick?.date === date &&
        slotClick?.startMinutes === startMinutes
      return (
        <button
          key={`${staffId}-${date}-${startMinutes}`}
          type="button"
          className={`biz-cal__slot-hit ${isActive ? 'biz-cal__slot-hit--active' : ''} ${isClosed ? 'biz-cal__slot-hit--closed' : ''}`}
          style={{ top: `${top}%`, height: `${height}%` }}
          onClick={(ev) => handleSlotClick(staffId, date, startMinutes, ev)}
          aria-label={`Slot ${startMinutes}`}
        />
      )
    })

  const renderEvents = (staffId: string, date: string) =>
    events
      .filter((e) => e.date === date && e.staffId === staffId)
      .map(renderCalendarEvent)

  return (
    <div className={`biz-cal ${previewBookingId ? 'biz-cal--with-preview' : ''}`}>
      <div className="biz-cal__main">
      <div className="biz-cal__toolbar">
        <div className="biz-cal__toolbar-group">
          <button type="button" className="biz-cal__btn" onClick={goToday}>
            Today
          </button>
          <button
            type="button"
            className="biz-cal__btn biz-cal__btn--icon"
            onClick={goPrev}
            aria-label="Previous"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            className="biz-cal__btn biz-cal__btn--icon"
            onClick={goNext}
            aria-label="Next"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
          <span className="biz-cal__date-label">{formatCalendarHeaderDate(viewDate)}</span>
        </div>

        <select
          className="biz-cal__select"
          value={teamFilter}
          onChange={(e) => handleTeamFilterChange(e.target.value)}
          aria-label="Scheduled team"
        >
          <option value="all">Scheduled team</option>
          {team.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>

        <div className="biz-cal__toolbar-group ml-auto">
          <button
            type="button"
            className="biz-cal__btn biz-cal__btn--icon"
            onClick={() => {
              closePopovers()
              setQuickAction('closed')
            }}
            title="Close service center"
          >
            <CalendarOff className="h-5 w-5" />
          </button>
          <button
            type="button"
            className="biz-cal__btn biz-cal__btn--icon"
            onClick={goToday}
            title="Refresh"
          >
            <RefreshCw className="h-5 w-5" />
          </button>
          <select
            className="biz-cal__select"
            value={viewMode}
            onChange={(e) => setViewMode(e.target.value as CalendarViewMode)}
            aria-label="Calendar view"
          >
            <option value="day">Day</option>
            <option value="week">Week</option>
          </select>
          <div className="biz-cal__add-menu">
            <button
              type="button"
              className="biz-cal__btn biz-cal__btn--primary"
              onClick={(e) => {
                e.stopPropagation()
                setAddMenuOpen((v) => !v)
              }}
            >
              <Plus className="h-5 w-5" />
              Add
            </button>
            {addMenuOpen && (
              <div
                className="biz-cal__popover biz-cal__popover--menu"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  className="biz-cal__popover-item"
                  onClick={() => {
                    setAddMenuOpen(false)
                    setQuickAction('appointment')
                    setSlotClick({
                      staffId: visibleStaff[0]?.id ?? 't1',
                      date: dateStr,
                      startMinutes: 9 * 60,
                      x: 0,
                      y: 0,
                    })
                  }}
                >
                  <Calendar className="h-5 w-5 shrink-0 opacity-80" />
                  Add appointment
                </button>
                <button
                  type="button"
                  className="biz-cal__popover-item"
                  onClick={() => {
                    setAddMenuOpen(false)
                    setQuickAction('blocked')
                    setSlotClick({
                      staffId: visibleStaff[0]?.id ?? 't1',
                      date: dateStr,
                      startMinutes: 9 * 60,
                      x: 0,
                      y: 0,
                    })
                  }}
                >
                  <Clock className="h-5 w-5 shrink-0 opacity-80" />
                  Add blocked time
                </button>
                <button
                  type="button"
                  className="biz-cal__popover-item"
                  onClick={() => {
                    setAddMenuOpen(false)
                    setQuickAction('closed')
                  }}
                >
                  <CalendarOff className="h-5 w-5 shrink-0 opacity-80" />
                  Close service center
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="biz-cal__body" onClick={() => addMenuOpen && setAddMenuOpen(false)}>
        <div className="biz-cal__grid-wrap">
          <div className="biz-cal__time-col">
            {hourLabels
              .filter((h) => !h.half)
              .map((h) => (
                <div key={h.minutes} className="biz-cal__time-label">
                  {h.label}
                </div>
              ))}
          </div>

          {viewMode === 'day' ? (
            <div className="biz-cal__staff-area">
              {visibleStaff.map((member) => (
                <div
                  key={member.id}
                  className={`biz-cal__staff-col ${dropStaffId === member.id ? 'biz-cal__staff-col--drop-target' : ''}`}
                  onDragOver={(e) => handleStaffDragOver(member.id, e)}
                  onDragLeave={() =>
                    setDropStaffId((prev) => (prev === member.id ? null : prev))
                  }
                  onDrop={(e) => handleStaffDrop(member.id, e)}
                >
                  <div className="biz-cal__staff-head">
                    {TEAM_AVATARS[member.id] ? (
                      <img
                        src={TEAM_AVATARS[member.id]}
                        alt=""
                        className="biz-cal__staff-avatar"
                      />
                    ) : (
                      <span className="biz-cal__staff-initials">
                        {member.name.slice(0, 2).toUpperCase()}
                      </span>
                    )}
                    <span className="biz-cal__staff-name">{member.name}</span>
                  </div>
                  <div className="biz-cal__slots">
                    {hourLabels.map((h, i) => (
                      <div
                        key={`line-${h.minutes}`}
                        className={`biz-cal__hour-line ${h.half ? 'biz-cal__hour-line--half' : ''}`}
                        style={{ top: `${(i / (hourLabels.length - 1)) * 100}%` }}
                      />
                    ))}
                    {renderSlotHits(member.id, dateStr)}
                    {renderEvents(member.id, dateStr)}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="biz-cal__staff-area">
              {weekDates.map((d) => {
                const ds = toDateString(d)
                const isDayToday = ds === toDateString(new Date())
                const weekStaffId =
                  teamFilter === 'all' ? (visibleStaff[0]?.id ?? 't1') : teamFilter
                return (
                  <div key={ds} className="biz-cal__staff-col">
                    <div
                      className={`biz-cal__day-head ${isDayToday ? 'biz-cal__day-head--today' : ''}`}
                    >
                      <div className="biz-cal__day-name">
                        {d.toLocaleDateString('en-GB', { weekday: 'short' })}
                      </div>
                      <div className="biz-cal__day-num">{d.getDate()}</div>
                    </div>
                    <div className="biz-cal__slots">
                      {hourLabels.map((h, i) => (
                        <div
                          key={h.minutes}
                          className="biz-cal__hour-line"
                          style={{ top: `${(i / (hourLabels.length - 1)) * 100}%` }}
                        />
                      ))}
                      {renderSlotHits(weekStaffId, ds)}
                      {events
                        .filter(
                          (e) =>
                            e.date === ds &&
                            (teamFilter === 'all' || e.staffId === teamFilter),
                        )
                        .map(renderCalendarEvent)}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {slotClick && !quickAction && (
        <div
          className="biz-cal__popover"
          style={{
            left: Math.min(slotClick.x, window.innerWidth - 280),
            top: Math.min(slotClick.y + 8, window.innerHeight - 240),
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="biz-cal__popover-head">
            <span>{formatMinutesAsTime(slotClick.startMinutes)}</span>
            <button
              type="button"
              className="biz-cal__btn biz-cal__btn--icon"
              onClick={closePopovers}
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <button
            type="button"
            className="biz-cal__popover-item"
            onClick={() => setQuickAction('appointment')}
          >
            <UserPlus className="h-5 w-5 shrink-0 opacity-80" />
            Add appointment
          </button>
          <button
            type="button"
            className="biz-cal__popover-item"
            onClick={() => setQuickAction('appointment')}
          >
            <Users className="h-5 w-5 shrink-0 opacity-80" />
            Add group appointment
          </button>
          <button
            type="button"
            className="biz-cal__popover-item"
            onClick={() => setQuickAction('blocked')}
          >
            <Clock className="h-5 w-5 shrink-0 opacity-80" />
            Add blocked time
          </button>
          <Link
            to={`${BUSINESS_DASHBOARD_PATH}/settings`}
            className="block px-3 py-2 text-center text-xs font-semibold text-[var(--biz-accent-hover)]"
            onClick={closePopovers}
          >
            Quick actions settings
          </Link>
        </div>
      )}

      <CalendarAddAppointmentModal
        open={quickAction === 'appointment' && !!slotClick}
        onClose={closePopovers}
        staffId={slotClick?.staffId ?? visibleStaff[0]?.id ?? 't1'}
        date={slotClick?.date ?? dateStr}
        initialMinutes={slotClick?.startMinutes}
      />
      <CalendarBlockedTimeModal
        open={quickAction === 'blocked' && !!slotClick}
        onClose={closePopovers}
        staffId={slotClick?.staffId ?? visibleStaff[0]?.id ?? 't1'}
        date={slotClick?.date ?? dateStr}
        initialMinutes={slotClick?.startMinutes}
      />
      <CalendarClosuresModal
        open={quickAction === 'closed'}
        onClose={closePopovers}
        initialDate={dateStr}
      />
      </div>

      {previewBookingId && (
        <AppointmentPreviewPanel
          bookingId={previewBookingId}
          onClose={() => setPreviewBookingId(null)}
        />
      )}
    </div>
  )
}

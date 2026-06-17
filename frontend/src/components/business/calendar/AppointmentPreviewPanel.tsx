import { useEffect, useMemo, useRef, useState } from 'react'
import type { LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  Calendar,
  CalendarX,
  Check,
  ChevronDown,
  ChevronRight,
  EyeOff,
  MapPin,
  MoreVertical,
  Play,
  Plus,
  ThumbsUp,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react'
import { useBusiness } from '../../../context/BusinessContext'
import { useApp } from '../../../context/AppContext'
import { BUSINESS_DASHBOARD_PATH } from '../../../data/business'
import type { AppointmentStatus, Booking, BookingServiceLine } from '../../../data/catalog'
import { formatPrice } from '../../../data/catalog'
import {
  getBookingServiceLines,
  sumBookingServiceTotal,
} from '../../../lib/bookingServices'
import { parseDateString } from '../../../lib/businessCalendarUtils'
import { usePartnerBooking } from '../../../hooks/usePartnerBooking'
import { AppointmentDatePicker } from './AppointmentDatePicker'
import { PreviewAddServiceModal } from './PreviewAddServiceModal'

type AppointmentPreviewPanelProps = {
  bookingId: string
  onClose: () => void
}

type StatusOption = {
  id: AppointmentStatus | 'cancel'
  label: string
  icon: LucideIcon
  destructive?: boolean
}

const STATUS_OPTIONS: StatusOption[] = [
  { id: 'booked', label: 'Booked', icon: Calendar },
  { id: 'confirmed', label: 'Confirmed', icon: ThumbsUp },
  { id: 'arrived', label: 'Arrived', icon: MapPin },
  { id: 'started', label: 'Started', icon: Play },
  { id: 'no_show', label: 'No-show', icon: EyeOff, destructive: true },
  { id: 'cancel', label: 'Cancel', icon: CalendarX, destructive: true },
]

function formatPreviewDate(dateStr: string): string {
  const d = parseDateString(dateStr)
  if (Number.isNaN(d.getTime())) return dateStr
  return d.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })
}

function formatDurationCompact(minutes: number): string {
  if (minutes < 60) return `${minutes}min`
  const h = Math.floor(minutes / 60)
  const min = minutes % 60
  return min ? `${h}h ${min}min` : `${h}h`
}

export function resolveAppointmentStatus(booking: Booking): AppointmentStatus | 'cancel' {
  if (booking.status === 'cancelled') return 'cancel'
  if (booking.appointmentStatus) return booking.appointmentStatus
  if (booking.status === 'in_progress') {
    if (booking.servicePhase === 'in_progress') return 'started'
    if (booking.servicePhase === 'checked_in') return 'arrived'
    return 'started'
  }
  if (booking.jobCardStatus === 'confirmed') return 'confirmed'
  return 'booked'
}

function statusOptionLabel(id: AppointmentStatus | 'cancel'): string {
  return STATUS_OPTIONS.find((o) => o.id === id)?.label ?? 'Booked'
}

function partnerStatusToApi(status: AppointmentStatus | 'cancel'): string {
  if (status === 'cancel') return 'Cancelled'
  const map: Record<AppointmentStatus, string> = {
    booked: 'Booked',
    confirmed: 'Confirmed',
    arrived: 'Arrived',
    started: 'InProgress',
    no_show: 'NoShow',
  }
  return map[status]
}

function isWalkIn(booking: Booking): boolean {
  const label = booking.vehicleLabel?.trim()
  return !label || label.toLowerCase() === 'walk-in'
}

export function AppointmentPreviewPanel({ bookingId, onClose }: AppointmentPreviewPanelProps) {
  const booking = usePartnerBooking(bookingId)

  useEffect(() => {
    const mobile = window.matchMedia('(max-width: 900px)').matches
    if (!mobile) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  if (!booking) {
    return (
      <aside className="biz-cal__preview" aria-label="Appointment preview">
        <div className="biz-cal__preview-empty">
          <p>Appointment not found</p>
          <button type="button" className="biz-cal__btn" onClick={onClose}>
            Close
          </button>
        </div>
      </aside>
    )
  }

  return <PreviewContent booking={booking} onClose={onClose} />
}

function PreviewContent({
  booking,
  onClose,
}: {
  booking: Booking
  onClose: () => void
}) {
  const bookingId = booking.id
  const { updateAppointmentStatus, rescheduleBooking, updateBookingServiceLines } = useApp()
  const { appointments, updateAppointmentDbStatus, updateAppointmentPrice } = useBusiness()
  const isDbAppointment = appointments.some((a) => a.id === bookingId)
  const [statusOpen, setStatusOpen] = useState(false)
  const [dateOpen, setDateOpen] = useState(false)
  const [addServiceOpen, setAddServiceOpen] = useState(false)
  const [serviceLines, setServiceLines] = useState<BookingServiceLine[]>(() =>
    getBookingServiceLines(booking),
  )
  const statusWrapRef = useRef<HTMLDivElement>(null)
  const dateToggleRef = useRef<HTMLDivElement>(null)
  const dateDropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setServiceLines(getBookingServiceLines(booking))
  }, [booking.id])

  const existingServiceIds = useMemo(
    () => new Set(serviceLines.map((l) => l.serviceId).filter((id): id is string => !!id)),
    [serviceLines],
  )

  const total = sumBookingServiceTotal(serviceLines)
  const toPay = booking.lockedInvoice?.grandTotal ?? total

  useEffect(() => {
    if (!statusOpen && !dateOpen) return
    const isInDateZone = (node: Node) =>
      dateToggleRef.current?.contains(node) || dateDropdownRef.current?.contains(node)
    const onDoc = (e: MouseEvent) => {
      const t = e.target as Node
      if (statusOpen && statusWrapRef.current && !statusWrapRef.current.contains(t)) {
        setStatusOpen(false)
      }
      if (dateOpen && !isInDateZone(t)) {
        setDateOpen(false)
      }
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (statusOpen) {
        e.stopImmediatePropagation()
        setStatusOpen(false)
        return
      }
      if (dateOpen) {
        e.stopImmediatePropagation()
        setDateOpen(false)
      }
    }
    document.addEventListener('mousedown', onDoc)
    window.addEventListener('keydown', onKey, true)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      window.removeEventListener('keydown', onKey, true)
    }
  }, [statusOpen, dateOpen])

  const walkIn = isWalkIn(booking)
  const jobPath = `${BUSINESS_DASHBOARD_PATH}/jobs/${booking.id}`
  const currentStatus = resolveAppointmentStatus(booking)

  const persistLines = (lines: BookingServiceLine[]) => {
    setServiceLines(lines)
    if (isDbAppointment) {
      void updateAppointmentPrice(bookingId, sumBookingServiceTotal(lines))
      return
    }
    updateBookingServiceLines(bookingId, lines)
  }

  const updateLinePrice = (lineId: string, price: number) => {
    if (!Number.isFinite(price) || price < 0) return
    const next = serviceLines.map((line) => (line.id === lineId ? { ...line, price } : line))
    setServiceLines(next)
  }

  const commitLinePrice = (lineId: string, rawValue: string) => {
    const price = Number.parseFloat(rawValue)
    if (!Number.isFinite(price) || price < 0) return
    const next = serviceLines.map((line) => (line.id === lineId ? { ...line, price } : line))
    persistLines(next)
  }

  const selectStatus = (id: AppointmentStatus | 'cancel') => {
    if (isDbAppointment) {
      void updateAppointmentDbStatus(bookingId, partnerStatusToApi(id))
    }
    updateAppointmentStatus(bookingId, id)
    setStatusOpen(false)
    if (id === 'cancel') onClose()
  }

  const changeDate = (date: string) => {
    rescheduleBooking(bookingId, date, booking.time)
    setDateOpen(false)
  }

  const removeLine = (lineId: string) => {
    if (serviceLines.length <= 1) return
    persistLines(serviceLines.filter((line) => line.id !== lineId))
  }

  const addLine = (line: BookingServiceLine) => {
    persistLines([...serviceLines, line])
  }

  return (
    <>
      <aside className="biz-cal__preview" aria-label="Appointment preview">
        <header
          className={`biz-cal__preview-header ${dateOpen ? 'biz-cal__preview-header--date-open' : ''}`}
        >
          <div className="biz-cal__preview-header-row">
            <div className="biz-cal__preview-date-wrap" ref={dateToggleRef}>
              <button
                type="button"
                className={`biz-cal__preview-date ${dateOpen ? 'biz-cal__preview-date--open' : ''}`}
                onClick={() => {
                  setDateOpen((v) => !v)
                  setStatusOpen(false)
                }}
                aria-expanded={dateOpen}
                aria-haspopup="dialog"
              >
                <span>{formatPreviewDate(booking.date)}</span>
                <ChevronDown className="h-4 w-4 shrink-0 opacity-90" aria-hidden />
              </button>
            </div>

            <div className="biz-cal__preview-status-wrap" ref={statusWrapRef}>
              <button
                type="button"
                className={`biz-cal__preview-status ${statusOpen ? 'biz-cal__preview-status--open' : ''}`}
                onClick={() => {
                  setStatusOpen((v) => !v)
                  setDateOpen(false)
                }}
                aria-expanded={statusOpen}
                aria-haspopup="menu"
              >
                {statusOptionLabel(currentStatus)}
                <ChevronDown className="h-4 w-4 shrink-0 opacity-90" aria-hidden />
              </button>

              {statusOpen && (
                <div className="biz-cal__preview-status-menu" role="menu">
                  {STATUS_OPTIONS.map((opt) => {
                    const Icon = opt.icon
                    const selected = currentStatus === opt.id
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="menuitem"
                        className={`biz-cal__preview-status-item ${opt.destructive ? 'biz-cal__preview-status-item--danger' : ''} ${selected ? 'biz-cal__preview-status-item--selected' : ''}`}
                        onClick={() => selectStatus(opt.id)}
                      >
                        <span className="biz-cal__preview-status-item-icon">
                          <Icon className="h-[1.125rem] w-[1.125rem]" aria-hidden />
                        </span>
                        <span className="biz-cal__preview-status-item-label">{opt.label}</span>
                        {selected && (
                          <Check
                            className="biz-cal__preview-status-item-check h-[1.125rem] w-[1.125rem]"
                            aria-hidden
                          />
                        )}
                      </button>
                    )
                  })}
                </div>
              )}
            </div>

            <button
              type="button"
              className="biz-cal__preview-close"
              onClick={onClose}
              aria-label="Close preview"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <p className="biz-cal__preview-meta">
            {booking.time} · Doesn&apos;t repeat
          </p>

          {dateOpen && (
            <div className="biz-cal__preview-date-dropdown" ref={dateDropdownRef}>
              <p className="biz-cal__preview-date-dropdown-label">Change date</p>
              <AppointmentDatePicker
                variant="preview"
                value={booking.date}
                onChange={changeDate}
                onPick={() => setDateOpen(false)}
              />
            </div>
          )}
        </header>

        <div className="biz-cal__preview-body">
          {walkIn ? (
            <button type="button" className="biz-cal__preview-client biz-cal__preview-client--empty">
              <span className="biz-cal__preview-client-icon" aria-hidden>
                <UserPlus className="h-5 w-5" />
              </span>
              <span className="biz-cal__preview-client-text">
                <span className="biz-cal__preview-client-title">Add client</span>
                <span className="biz-cal__preview-client-hint">Or leave empty for walk-ins</span>
              </span>
            </button>
          ) : (
            <div className="biz-cal__preview-client">
              <span className="biz-cal__preview-client-icon biz-cal__preview-client-icon--filled">
                {(booking.vehicleLabel ?? '?').slice(0, 1).toUpperCase()}
              </span>
              <span className="biz-cal__preview-client-text">
                <span className="biz-cal__preview-client-title">{booking.vehicleLabel}</span>
                <span className="biz-cal__preview-client-hint">{booking.staffName}</span>
              </span>
            </div>
          )}

          <section className="biz-cal__preview-section">
            <h3 className="biz-cal__preview-section-title">Services</h3>
            <div className="biz-cal__preview-services-scroll">
              {serviceLines.map((line) => (
                <div key={line.id} className="biz-cal__preview-service-card">
                  <div className="biz-cal__preview-service">
                    <div className="biz-cal__preview-service-accent" aria-hidden />
                    <div className="biz-cal__preview-service-main">
                      <div className="biz-cal__preview-service-name">{line.name}</div>
                      <div className="biz-cal__preview-service-meta">
                        {booking.time} · {formatDurationCompact(line.durationMinutes)} ·{' '}
                        {booking.staffName}
                      </div>
                    </div>
                    <div className="biz-cal__preview-service-price-wrap">
                      <label className="biz-cal__preview-service-price-label" htmlFor={`price-${line.id}`}>
                        LKR
                      </label>
                      <input
                        id={`price-${line.id}`}
                        type="number"
                        min={0}
                        step={100}
                        className="biz-cal__preview-service-price-input"
                        value={line.price}
                        onChange={(e) =>
                          updateLinePrice(line.id, Number.parseFloat(e.target.value) || 0)
                        }
                        onBlur={(e) => commitLinePrice(line.id, e.target.value)}
                        aria-label={`Price for ${line.name}`}
                      />
                    </div>
                    {serviceLines.length > 1 && (
                      <button
                        type="button"
                        className="biz-cal__preview-service-remove"
                        onClick={() => removeLine(line.id)}
                        aria-label={`Remove ${line.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <button
              type="button"
              className="biz-cal__preview-add-service"
              onClick={() => setAddServiceOpen(true)}
            >
              <Plus className="h-4 w-4" />
              Add service
            </button>
          </section>
        </div>

        <footer className="biz-cal__preview-footer">
          <div className="biz-cal__preview-totals">
            <div className="biz-cal__preview-total-row">
              <span>Total</span>
              <span>{formatPrice(total)}</span>
            </div>
            <div className="biz-cal__preview-total-row biz-cal__preview-total-row--pay">
              <span>
                To pay
                <ChevronRight className="inline h-4 w-4 opacity-70" aria-hidden />
              </span>
              <span>{formatPrice(toPay)}</span>
            </div>
          </div>
          <div className="biz-cal__preview-actions">
            <button
              type="button"
              className="biz-cal__btn biz-cal__btn--icon biz-cal__preview-more"
              aria-label="More options"
            >
              <MoreVertical className="h-5 w-5" />
            </button>
            <Link to={jobPath} className="biz-cal__preview-checkout">
              Checkout
            </Link>
          </div>
        </footer>
      </aside>

      <PreviewAddServiceModal
        open={addServiceOpen}
        onClose={() => setAddServiceOpen(false)}
        onAdd={addLine}
        existingServiceIds={existingServiceIds}
      />
    </>
  )
}

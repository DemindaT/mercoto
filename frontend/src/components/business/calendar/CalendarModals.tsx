import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ChevronRight,
  Clock,
  Search,
  Trash2,
  User,
  UserPlus,
  X,
} from 'lucide-react'
import type { BusinessClient } from '../../../data/business'
import { formatServicePriceRange } from '../../../data/business'
import { useToast } from '../../ui/ToastProvider'
import { useApp } from '../../../context/AppContext'
import { useBusiness } from '../../../context/BusinessContext'
import { useBusinessCalendar } from '../../../context/BusinessCalendarContext'
import {
  formatClosureSummary,
  formatMinutesAsTime,
  formatMinutesRange,
  getAvailableSlots,
  getBookableHourOptions,
  getBookableMinuteOptions,
  isStartTimeAvailable,
  parseTimeToMinutes,
  toDateString,
} from '../../../lib/businessCalendarUtils'
import { CALENDAR_DAY_END_MIN } from '../../../data/businessCalendar'
import { AppointmentDatePicker } from './AppointmentDatePicker'
import { DrumTimePicker } from './DrumTimePicker'

function getMinuteOptionsForHour(hour: number, durationMin: number): number[] {
  const maxStart = CALENDAR_DAY_END_MIN - durationMin
  return getBookableMinuteOptions().filter((m) => hour * 60 + m <= maxStart)
}

function defaultPickTime(durationMin: number, fallback: string | null): string {
  if (fallback) return fallback
  const h = getBookableHourOptions(durationMin)[0] ?? 8
  const m = getMinuteOptionsForHour(h, durationMin)[0] ?? 0
  return formatMinutesAsTime(h * 60 + m)
}

type CalendarTimePickerModalProps = {
  open: boolean
  onClose: () => void
  onConfirm: (time: string) => void
  value: string | null
  durationMin: number
  isValid: (time: string) => boolean
}

export function CalendarTimePickerModal({
  open,
  onClose,
  onConfirm,
  value,
  durationMin,
  isValid,
}: CalendarTimePickerModalProps) {
  const [draft, setDraft] = useState(() => defaultPickTime(durationMin, value))

  useEffect(() => {
    if (!open) return
    setDraft(defaultPickTime(durationMin, value))
  }, [open, value, durationMin])

  if (!open) return null

  const draftValid = isValid(draft)

  return (
    <div
      className="biz-cal__modal-backdrop biz-cal__modal-backdrop--stacked biz-cal__modal-backdrop--time"
      role="dialog"
      aria-modal="true"
      aria-label="Choose time"
      onClick={onClose}
    >
      <div
        className="biz-cal__modal biz-cal__modal--time-picker"
        onClick={(e) => e.stopPropagation()}
      >
        <DrumTimePicker value={draft} onChange={setDraft} />

        {!draftValid && (
          <p className="biz-cal__alert biz-cal__alert--warn biz-cal__time-picker-warn">
            This time is not available for the selected date and service.
          </p>
        )}

        <div className="biz-cal__time-picker-actions">
          <button type="button" className="biz-cal__time-picker-action" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="biz-cal__time-picker-action biz-cal__time-picker-action--ok"
            disabled={!draftValid}
            onClick={() => {
              onConfirm(draft)
              onClose()
            }}
          >
            OK
          </button>
        </div>
      </div>
    </div>
  )
}

export type AppointmentClientSelection =
  | { mode: 'none' }
  | { mode: 'walk-in'; guestName?: string }
  | { mode: 'client'; clientId: string }

type PickerTab = 'search' | 'walkin' | 'new'

function clientSelectionSummary(
  selection: AppointmentClientSelection | null,
  clients: BusinessClient[],
): string {
  if (!selection || selection.mode === 'none') {
    return 'No client selected'
  }
  if (selection.mode === 'walk-in') {
    return selection.guestName?.trim() || 'Walk-in'
  }
  const client = clients.find((c) => c.id === selection.clientId)
  if (!client) return 'Client'
  const vehicle = client.vehicles[0]
  if (vehicle?.registration) {
    return `${client.name} · ${vehicle.registration}`
  }
  return client.name
}

type ClientPickerProps = {
  open: boolean
  onClose: () => void
  onConfirm: (selection: AppointmentClientSelection) => void
}

export function CalendarClientPickerModal({ open, onClose, onConfirm }: ClientPickerProps) {
  const { clients, addClient } = useBusiness()
  const [tab, setTab] = useState<PickerTab>('search')
  const [query, setQuery] = useState('')
  const [walkInName, setWalkInName] = useState('')
  const [newName, setNewName] = useState('')
  const [newPhone, setNewPhone] = useState('')
  const [newEmail, setNewEmail] = useState('')
  const [newMake, setNewMake] = useState('')
  const [newModel, setNewModel] = useState('')
  const [newReg, setNewReg] = useState('')

  useEffect(() => {
    if (!open) return
    setTab('search')
    setQuery('')
    setWalkInName('')
    setNewName('')
    setNewPhone('')
    setNewEmail('')
    setNewMake('')
    setNewModel('')
    setNewReg('')
  }, [open])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return clients
    return clients.filter((c) => {
      const hay = [
        c.name,
        c.phone,
        c.email,
        ...c.vehicles.flatMap((v) => [v.make, v.model, v.registration]),
      ]
        .join(' ')
        .toLowerCase()
      return hay.includes(q)
    })
  }, [clients, query])

  if (!open) return null

  const saveNewClient = () => {
    if (!newName.trim()) return
    const created = addClient({
      name: newName,
      phone: newPhone,
      email: newEmail,
      vehicle:
        newMake.trim() || newModel.trim() || newReg.trim()
          ? { make: newMake, model: newModel, registration: newReg }
          : undefined,
    })
    onConfirm({ mode: 'client', clientId: created.id })
  }

  return (
    <div
      className="biz-cal__modal-backdrop biz-cal__modal-backdrop--stacked"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cal-client-picker-title"
      onClick={onClose}
    >
      <div
        className="biz-cal__modal biz-cal__modal--client-picker"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="biz-cal__modal-header">
          <div>
            <h2 id="cal-client-picker-title" className="biz-cal__modal-title">
              Choose client
            </h2>
            <p className="biz-cal__modal-desc">Search existing, walk-in, or add someone new.</p>
          </div>
          <button
            type="button"
            className="biz-cal__btn biz-cal__btn--close"
            onClick={onClose}
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="biz-cal__client-picker-tabs" role="tablist" aria-label="Client type">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'search'}
            className={`biz-cal__client-picker-tab ${tab === 'search' ? 'biz-cal__client-picker-tab--active' : ''}`}
            onClick={() => setTab('search')}
          >
            Search
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'walkin'}
            className={`biz-cal__client-picker-tab ${tab === 'walkin' ? 'biz-cal__client-picker-tab--active' : ''}`}
            onClick={() => setTab('walkin')}
          >
            Walk-in
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'new'}
            className={`biz-cal__client-picker-tab ${tab === 'new' ? 'biz-cal__client-picker-tab--active' : ''}`}
            onClick={() => setTab('new')}
          >
            New client
          </button>
        </div>

        <div className="biz-cal__client-picker-body">
          {tab === 'search' && (
            <div className="biz-cal__picker-panel biz-cal__picker-panel--search">
              <div className="biz-cal__search-wrap">
                <Search className="biz-cal__search-icon" aria-hidden />
                <input
                  type="search"
                  className="biz-cal__input-lg biz-cal__search-input"
                  placeholder="Name, phone, email, or plate…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  autoFocus
                />
              </div>
              <ul className="biz-cal__client-results">
                {filtered.length === 0 ? (
                  <li className="biz-cal__client-results-empty">
                    {query.trim() ? 'No clients match your search.' : 'No clients yet — add one in the New client tab.'}
                  </li>
                ) : (
                  filtered.map((c) => {
                    const vehicle = c.vehicles[0]
                    return (
                      <li key={c.id}>
                        <button
                          type="button"
                          className="biz-cal__client-result"
                          onClick={() => onConfirm({ mode: 'client', clientId: c.id })}
                        >
                          <span className="biz-cal__client-result-avatar">
                            <User className="h-5 w-5" />
                          </span>
                          <span className="biz-cal__client-result-body">
                            <span className="biz-cal__client-result-name">{c.name}</span>
                            <span className="biz-cal__client-result-meta">
                              {[c.phone, vehicle ? `${vehicle.make} ${vehicle.model}` : null]
                                .filter(Boolean)
                                .join(' · ') || c.email || 'No contact on file'}
                            </span>
                          </span>
                          <ChevronRight className="biz-cal__client-result-chevron" />
                        </button>
                      </li>
                    )
                  })
                )}
              </ul>
            </div>
          )}

          {tab === 'walkin' && (
            <div className="biz-cal__picker-panel biz-cal__picker-panel--walkin">
              <p className="biz-cal__picker-intro">
                Book without a saved profile. Add a guest name if you want it on the calendar.
              </p>
              <div className="biz-cal__field biz-cal__field--prominent">
                <label htmlFor="picker-walkin">Guest name (optional)</label>
                <input
                  id="picker-walkin"
                  className="biz-cal__input-lg"
                  type="text"
                  placeholder="e.g. Morning walk-in"
                  value={walkInName}
                  onChange={(e) => setWalkInName(e.target.value)}
                />
              </div>
              <button
                type="button"
                className="biz-cal__btn biz-cal__btn--primary biz-cal__btn--block"
                onClick={() =>
                  onConfirm({
                    mode: 'walk-in',
                    guestName: walkInName.trim() || undefined,
                  })
                }
              >
                Use walk-in
              </button>
            </div>
          )}

          {tab === 'new' && (
            <div className="biz-cal__picker-panel biz-cal__picker-panel--new">
              <div className="biz-cal__field biz-cal__field--prominent">
                <label htmlFor="picker-new-name">Full name</label>
                <input
                  id="picker-new-name"
                  className="biz-cal__input-lg"
                  type="text"
                  required
                  placeholder="Client name"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                />
              </div>
              <div className="biz-cal__picker-form-row biz-cal__picker-form-row--2">
                <div className="biz-cal__field">
                  <label htmlFor="picker-new-phone">Phone</label>
                  <input
                    id="picker-new-phone"
                    className="biz-cal__input-lg"
                    type="tel"
                    placeholder="+94 …"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                  />
                </div>
                <div className="biz-cal__field">
                  <label htmlFor="picker-new-email">Email</label>
                  <input
                    id="picker-new-email"
                    className="biz-cal__input-lg"
                    type="email"
                    placeholder="name@email.com"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                  />
                </div>
              </div>
              <p className="biz-cal__subsection-label">Vehicle (optional)</p>
              <div className="biz-cal__picker-form-row biz-cal__picker-form-row--3">
                <div className="biz-cal__field">
                  <label htmlFor="picker-new-make">Make</label>
                  <input
                    id="picker-new-make"
                    className="biz-cal__input-lg"
                    type="text"
                    placeholder="Toyota"
                    value={newMake}
                    onChange={(e) => setNewMake(e.target.value)}
                  />
                </div>
                <div className="biz-cal__field">
                  <label htmlFor="picker-new-model">Model</label>
                  <input
                    id="picker-new-model"
                    className="biz-cal__input-lg"
                    type="text"
                    placeholder="Corolla"
                    value={newModel}
                    onChange={(e) => setNewModel(e.target.value)}
                  />
                </div>
                <div className="biz-cal__field">
                  <label htmlFor="picker-new-reg">Registration</label>
                  <input
                    id="picker-new-reg"
                    className="biz-cal__input-lg"
                    type="text"
                    placeholder="CAB-1234"
                    value={newReg}
                    onChange={(e) => setNewReg(e.target.value)}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {tab === 'new' && (
          <div className="biz-cal__client-picker-footer">
            <button
              type="button"
              className="biz-cal__btn biz-cal__btn--primary biz-cal__btn--block"
              disabled={!newName.trim()}
              onClick={saveNewClient}
            >
              <UserPlus className="h-5 w-5" />
              Save &amp; select client
            </button>
          </div>
        )}

        <div className="biz-cal__picker-skip">
          <button
            type="button"
            className="biz-cal__btn biz-cal__btn--ghost"
            onClick={() => onConfirm({ mode: 'none' })}
          >
            Continue without client
          </button>
        </div>
      </div>
    </div>
  )
}

type AddAppointmentProps = {
  open: boolean
  onClose: () => void
  staffId: string
  date: string
  initialMinutes?: number
}

export function CalendarAddAppointmentModal({
  open,
  onClose,
  staffId,
  date,
  initialMinutes,
}: AddAppointmentProps) {
  const { bookings } = useApp()
  const { profile, services, clients, team } = useBusiness()
  const { closures, blockedTimes, createPartnerAppointment } = useBusinessCalendar()
  const toast = useToast()

  const [clientPickerOpen, setClientPickerOpen] = useState(false)
  const [timePickerOpen, setTimePickerOpen] = useState(false)
  const [clientSelection, setClientSelection] = useState<AppointmentClientSelection | null>(null)
  const [appointmentDate, setAppointmentDate] = useState(date)
  const [serviceId, setServiceId] = useState(services[0]?.id ?? '')
  const [selectedTime, setSelectedTime] = useState<string | null>(null)
  const service = services.find((s) => s.id === serviceId)
  const durationMin = service?.durationMin ?? 60
  const isAllDayClosed = closures.some((c) => c.date === appointmentDate && c.allDay)

  const available = useMemo(
    () =>
      getAvailableSlots({
        date: appointmentDate,
        staffId,
        durationMin,
        closures,
        blockedTimes,
        bookings,
        bayCapacity: profile?.serviceBayCount ?? 4,
        businessId: profile?.id,
      }),
    [
      appointmentDate,
      staffId,
      durationMin,
      closures,
      blockedTimes,
      bookings,
      profile,
    ],
  )

  const slotCheckBase = useMemo(
    () => ({
      date: appointmentDate,
      staffId,
      durationMin,
      closures,
      blockedTimes,
      bookings,
      bayCapacity: profile?.serviceBayCount ?? 4,
      businessId: profile?.id,
    }),
    [
      appointmentDate,
      staffId,
      durationMin,
      closures,
      blockedTimes,
      bookings,
      profile,
    ],
  )

  const selectedTimeValid =
    !!selectedTime &&
    !!appointmentDate &&
    !isAllDayClosed &&
    isStartTimeAvailable({
      ...slotCheckBase,
      startMinutes: selectedTime ? parseTimeToMinutes(selectedTime) : 0,
    })

  useEffect(() => {
    if (!open) return
    setClientPickerOpen(false)
    setTimePickerOpen(false)
    setClientSelection(null)
    setAppointmentDate(date)
    setServiceId(services[0]?.id ?? '')
    setSelectedTime(
      initialMinutes != null ? formatMinutesAsTime(initialMinutes) : null,
    )
  }, [open, date, services, initialMinutes])

  const skipScheduleResetRef = useRef(true)

  useEffect(() => {
    if (!open) {
      skipScheduleResetRef.current = true
      return
    }
    if (skipScheduleResetRef.current) {
      skipScheduleResetRef.current = false
      return
    }
    setSelectedTime(null)
  }, [appointmentDate, serviceId, open])

  useEffect(() => {
    if (!open) return
    if (selectedTime && !available.some((s) => s.time === selectedTime)) {
      setSelectedTime(available[0]?.time ?? null)
    } else if (!selectedTime && available.length > 0) {
      setSelectedTime(available[0].time)
    }
  }, [available, selectedTime, open])

  if (!open) return null

  const staffName = team.find((t) => t.id === staffId)?.name ?? 'Team'

  const handleSave = async () => {
    if (!serviceId) {
      toast.error('Select a service', {
        message: 'Choose a service for this appointment before saving.',
      })
      return
    }
    if (!selectedTime) {
      toast.error('Select a time slot', {
        message: 'Pick an available time for this appointment.',
      })
      return
    }
    if (services.length === 0) {
      toast.error('No services loaded', {
        message: 'Wait for your catalog to load, or add a service first.',
      })
      return
    }

    const base = {
      staffId,
      serviceId,
      date: appointmentDate,
      time: selectedTime,
      durationMin,
    }

    try {
      let created = null
      if (clientSelection?.mode === 'client') {
        created = await createPartnerAppointment({ ...base, clientId: clientSelection.clientId })
      } else if (clientSelection?.mode === 'walk-in') {
        created = await createPartnerAppointment({
          ...base,
          walkInLabel: clientSelection.guestName,
        })
      } else {
        created = await createPartnerAppointment(base)
      }

      if (!created) {
        toast.error('Could not book appointment', {
          message: 'The selected service is no longer available. Refresh and try again.',
        })
        return
      }

      toast.success('Appointment booked', {
        message: `${appointmentDate} at ${selectedTime} with ${staffName}.`,
      })
      onClose()
    } catch (err) {
      toast.error('Could not book appointment', {
        message: err instanceof Error ? err.message : 'Please try again.',
      })
    }
  }

  return (
    <div className="biz-cal__modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div
        className="biz-cal__modal biz-cal__modal--appointment"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="biz-cal__modal-header biz-cal__modal-header--appointment">
          <div>
            <h2 className="biz-cal__modal-title">Add appointment</h2>
            <div className="biz-cal__modal-meta">
              <span className="biz-cal__modal-badge">{staffName}</span>
            </div>
          </div>
          <button
            type="button"
            className="biz-cal__btn biz-cal__btn--close"
            onClick={onClose}
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <AppointmentDatePicker
          value={appointmentDate}
          onChange={setAppointmentDate}
        />

        <div className="biz-cal__modal-scroll">
        <div className="biz-cal__appointment-fields">
          <div className="biz-cal__field biz-cal__field--prominent biz-cal__appointment-field--service">
            <label htmlFor="cal-service" className="biz-cal__appointment-label">
              Service
              <span className="biz-cal__optional-tag biz-cal__appointment-label-spacer" aria-hidden>
                Optional
              </span>
            </label>
            <select
              id="cal-service"
              className="biz-cal__select-lg biz-cal__appointment-control"
              value={serviceId}
              onChange={(e) => setServiceId(e.target.value)}
            >
              {services.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} · {formatServicePriceRange(s) ?? 'No price'} · {s.durationMin} min
                </option>
              ))}
            </select>
            {service && (
              <p className="biz-cal__field-hint">
                {service.durationMin} min
                {formatServicePriceRange(service) ? ` · ${formatServicePriceRange(service)}` : ''}
              </p>
            )}
          </div>

          <div className="biz-cal__field biz-cal__field--prominent biz-cal__appointment-field--client">
            <label id="cal-client-label" className="biz-cal__appointment-label">
              Client
              <span className="biz-cal__optional-tag">Optional</span>
              {clientSelection && (
                <button
                  type="button"
                  className="biz-cal__client-picker-clear biz-cal__client-picker-clear--inline"
                  onClick={() => setClientSelection(null)}
                >
                  Clear
                </button>
              )}
            </label>
            <button
              type="button"
              className="biz-cal__client-picker-trigger biz-cal__appointment-control"
              aria-labelledby="cal-client-label"
              onClick={() => setClientPickerOpen(true)}
            >
              <span className="biz-cal__client-picker-trigger-icon">
                <User className="h-4 w-4" />
              </span>
              <span className="biz-cal__client-picker-trigger-text">
                {clientSelection
                  ? clientSelectionSummary(clientSelection, clients)
                  : 'Choose client'}
              </span>
              <ChevronRight className="biz-cal__client-picker-trigger-chevron" />
            </button>
          </div>
        </div>

        <CalendarClientPickerModal
          open={clientPickerOpen}
          onClose={() => setClientPickerOpen(false)}
          onConfirm={(selection) => {
            setClientSelection(selection)
            setClientPickerOpen(false)
          }}
        />

        <div className="biz-cal__appointment-schedule">
          <div className="biz-cal__times-block">
            {!appointmentDate ? (
              <>
                <div className="biz-cal__time-head">
                  <p className="biz-cal__section-title biz-cal__section-title--inline">Time</p>
                </div>
                <p className="biz-cal__alert">Choose a date to set a time.</p>
              </>
            ) : isAllDayClosed ? (
              <>
                <div className="biz-cal__time-head">
                  <p className="biz-cal__section-title biz-cal__section-title--inline">Time</p>
                </div>
                <p className="biz-cal__alert biz-cal__alert--warn">
                  Service center is closed all day on this date.
                </p>
              </>
            ) : (
              <>
                <div className="biz-cal__time-head">
                  <p className="biz-cal__section-title biz-cal__section-title--inline">Time</p>
                  <div className="biz-cal__time-add-row">
                    <button
                      type="button"
                      className={`biz-cal__time-add-btn ${selectedTime ? 'biz-cal__time-add-btn--filled' : ''}`}
                      onClick={() => setTimePickerOpen(true)}
                    >
                      <Clock className="h-4 w-4" />
                      <span>{selectedTime ?? 'Add time'}</span>
                    </button>
                    {selectedTime && (
                      <button
                        type="button"
                        className="biz-cal__time-add-clear"
                        onClick={() => setSelectedTime(null)}
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>
                {selectedTime && !selectedTimeValid && (
                  <p className="biz-cal__alert biz-cal__alert--warn">
                    This time is not available. Tap Add time to choose another slot.
                  </p>
                )}
                {available.length > 0 && (
                  <>
                    <p className="biz-cal__time-manual-label">Quick picks</p>
                    <div className="biz-cal__slots-pick">
                      {available.map((slot) => (
                        <button
                          key={slot.time}
                          type="button"
                          className={`biz-cal__slot-pick ${selectedTime === slot.time ? 'biz-cal__slot-pick--active' : ''}`}
                          onClick={() => setSelectedTime(slot.time)}
                        >
                          {slot.time}
                        </button>
                      ))}
                    </div>
                  </>
                )}
                {available.length === 0 && !selectedTime && (
                  <p className="biz-cal__alert biz-cal__alert--warn">
                    No quick slots — tap Add time to pick manually.
                  </p>
                )}
              </>
            )}
          </div>
        </div>

        <CalendarTimePickerModal
          open={timePickerOpen}
          onClose={() => setTimePickerOpen(false)}
          onConfirm={setSelectedTime}
          value={selectedTime}
          durationMin={durationMin}
          isValid={(time) =>
            isStartTimeAvailable({
              ...slotCheckBase,
              startMinutes: parseTimeToMinutes(time),
            })
          }
        />

        {selectedTime && service && (
          <p className="biz-cal__summary">
            <strong>
              {formatMinutesRange(
                parseTimeToMinutes(selectedTime),
                parseTimeToMinutes(selectedTime) + durationMin,
              )}
            </strong>
            {' · '}
            {service.name}
            {' · '}
            {formatServicePriceRange(service) ?? 'Price on inspection'}
          </p>
        )}
        </div>

        <div className="biz-cal__modal-footer biz-cal__modal-footer--appointment">
          <button
            type="button"
            className="biz-cal__btn biz-cal__btn--save"
            disabled={!selectedTimeValid}
            onClick={handleSave}
          >
            Book appointment
          </button>
          <button type="button" className="biz-cal__btn biz-cal__btn--cancel" onClick={onClose}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}

type BlockedProps = {
  open: boolean
  onClose: () => void
  staffId: string
  date: string
  initialMinutes?: number
}

export function CalendarBlockedTimeModal({
  open,
  onClose,
  staffId,
  date,
  initialMinutes,
}: BlockedProps) {
  const { addBlockedTime } = useBusinessCalendar()
  const [start, setStart] = useState('13:00')
  const [end, setEnd] = useState('14:00')
  const [label, setLabel] = useState('Blocked time')

  useEffect(() => {
    if (!open) return
    if (initialMinutes != null) {
      setStart(formatMinutesAsTime(initialMinutes))
      setEnd(formatMinutesAsTime(initialMinutes + 60))
    }
  }, [open, initialMinutes])

  if (!open) return null

  const save = () => {
    addBlockedTime({
      staffId,
      date,
      startMinutes: parseTimeToMinutes(start),
      endMinutes: parseTimeToMinutes(end),
      label,
    })
    onClose()
  }

  return (
    <div className="biz-cal__modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="biz-cal__modal" onClick={(e) => e.stopPropagation()}>
        <div className="biz-cal__modal-header">
          <h2 className="biz-cal__modal-title">Add blocked time</h2>
          <button type="button" className="biz-cal__btn biz-cal__btn--close" onClick={onClose}>
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="biz-cal__field">
          <label>Label</label>
          <input value={label} onChange={(e) => setLabel(e.target.value)} />
        </div>
        <div className="biz-cal__modal-grid biz-cal__modal-grid--2">
          <div className="biz-cal__field">
            <label>From</label>
            <input type="time" value={start} onChange={(e) => setStart(e.target.value)} />
          </div>
          <div className="biz-cal__field">
            <label>To</label>
            <input type="time" value={end} onChange={(e) => setEnd(e.target.value)} />
          </div>
        </div>
        <div className="biz-cal__modal-footer">
          <button type="button" className="biz-cal__btn biz-cal__btn--save" onClick={save}>
            Save block
          </button>
          <button type="button" className="biz-cal__btn biz-cal__btn--cancel" onClick={onClose}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}

type ClosuresProps = {
  open: boolean
  onClose: () => void
  initialDate?: string
}

export function CalendarClosuresModal({ open, onClose, initialDate }: ClosuresProps) {
  const { closures, addClosure, removeClosure } = useBusinessCalendar()
  const [pickDate, setPickDate] = useState(() => initialDate ?? toDateString(new Date()))
  const [allDay, setAllDay] = useState(true)
  const [start, setStart] = useState('12:00')
  const [end, setEnd] = useState('14:00')
  const [label, setLabel] = useState('Service center closed')

  useEffect(() => {
    if (!open) return
    setPickDate(initialDate ?? toDateString(new Date()))
    setAllDay(true)
    setStart('12:00')
    setEnd('14:00')
    setLabel('Service center closed')
  }, [open, initialDate])

  if (!open) return null

  const save = () => {
    if (!pickDate) return
    addClosure({
      date: pickDate,
      allDay,
      startMinutes: allDay ? undefined : parseTimeToMinutes(start),
      endMinutes: allDay ? undefined : parseTimeToMinutes(end),
      label,
    })
  }

  return (
    <div className="biz-cal__modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div
        className="biz-cal__modal biz-cal__modal--closures"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="biz-cal__modal-header biz-cal__modal-header--closures">
          <div>
            <h2 className="biz-cal__modal-title">Close service center</h2>
            <p className="biz-cal__modal-desc">
              Block the whole day or specific hours — no bookings can be made while closed.
            </p>
          </div>
          <button
            type="button"
            className="biz-cal__btn biz-cal__btn--close"
            onClick={onClose}
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <AppointmentDatePicker value={pickDate} onChange={setPickDate} />

        <div className="biz-cal__modal-scroll biz-cal__closures-scroll">
          <div className="biz-cal__closures-form">
            <div className="biz-cal__toggle-row biz-cal__closures-toggle" role="group" aria-label="Closure type">
              <button
                type="button"
                className={`biz-cal__toggle-opt ${allDay ? 'biz-cal__toggle-opt--active' : ''}`}
                onClick={() => setAllDay(true)}
              >
                Full day
              </button>
              <button
                type="button"
                className={`biz-cal__toggle-opt ${!allDay ? 'biz-cal__toggle-opt--active' : ''}`}
                onClick={() => setAllDay(false)}
              >
                Partial hours
              </button>
            </div>

            {!allDay && (
              <div className="biz-cal__closures-times">
                <div className="biz-cal__field">
                  <label htmlFor="closure-start">From</label>
                  <input
                    id="closure-start"
                    type="time"
                    className="biz-cal__input-lg"
                    value={start}
                    onChange={(e) => setStart(e.target.value)}
                  />
                </div>
                <div className="biz-cal__field">
                  <label htmlFor="closure-end">Until</label>
                  <input
                    id="closure-end"
                    type="time"
                    className="biz-cal__input-lg"
                    value={end}
                    onChange={(e) => setEnd(e.target.value)}
                  />
                </div>
              </div>
            )}

            <div className="biz-cal__field biz-cal__field--prominent">
              <label htmlFor="closure-label">Label (optional)</label>
              <input
                id="closure-label"
                className="biz-cal__input-lg"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="e.g. Public holiday"
              />
            </div>

            {closures.length > 0 && (
              <section className="biz-cal__closures-scheduled" aria-label="Scheduled closures">
                <p className="biz-cal__section-title">Scheduled closures</p>
                <ul className="biz-cal__closure-list">
                  {closures.map((c) => (
                    <li key={c.id} className="biz-cal__closure-item">
                      <div className="biz-cal__closure-item-main">
                        <span className="biz-cal__closure-item-title">{formatClosureSummary(c)}</span>
                        {c.label && <span className="biz-cal__closure-item-sub">{c.label}</span>}
                      </div>
                      <button
                        type="button"
                        className="biz-cal__closure-remove"
                        onClick={() => removeClosure(c.id)}
                        aria-label={`Remove closure on ${c.date}`}
                      >
                        <Trash2 className="h-4 w-4" aria-hidden />
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>

        <div className="biz-cal__modal-footer biz-cal__modal-footer--closures">
          <button
            type="button"
            className="biz-cal__btn biz-cal__btn--primary biz-cal__btn--block"
            disabled={!pickDate}
            onClick={save}
          >
            Add closure
          </button>
        </div>
      </div>
    </div>
  )
}

/** @deprecated Use CalendarClosuresModal */
export const CalendarClosedDatesModal = CalendarClosuresModal

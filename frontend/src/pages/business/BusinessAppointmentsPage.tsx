import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpDown, CalendarPlus, ChevronDown, Filter, Search } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { useBusiness } from '../../context/BusinessContext'
import { BUSINESS_DASHBOARD_PATH, formatLKR } from '../../data/business'
import { AppointmentFilterDatePicker } from '../../components/business/appointments/AppointmentFilterDatePicker'
import {
  APPOINTMENT_STATUS_FILTER_OPTIONS,
  appointmentStatusLabel,
  appointmentStatusTone,
  appointmentRowIsInactive,
  filterAppointmentBookings,
  formatAppointmentDateHeading,
  formatAppointmentTime,
  getPartnerAppointmentBookings,
  groupAppointmentsByDate,
  sortAppointmentBookings,
  toAppointmentListItem,
  type AppointmentSort,
  type AppointmentStatusFilter,
} from '../../lib/businessAppointmentsList'
import { mergeBookingSources } from '../../lib/businessApiMappers'
import '../../business/business-appointments.css'

const SORT_OPTIONS: { value: AppointmentSort; label: string }[] = [
  { value: 'date-desc', label: 'Date (newest first)' },
  { value: 'date-asc', label: 'Date (oldest first)' },
  { value: 'client-asc', label: 'Client name (A–Z)' },
]

export function BusinessAppointmentsPage() {
  const { bookings } = useApp()
  const { profile, clients, appointments } = useBusiness()
  const [query, setQuery] = useState('')
  const [dateFilter, setDateFilter] = useState<string | null>(null)
  const [statusFilter, setStatusFilter] = useState<AppointmentStatusFilter>('all')
  const [sort, setSort] = useState<AppointmentSort>('date-desc')

  const businessId = profile?.id ?? ''
  const businessName = profile?.name ?? 'Your business'

  const allAppointments = useMemo(
    () =>
      mergeBookingSources(
        appointments,
        getPartnerAppointmentBookings(bookings, businessId, businessName),
      ),
    [appointments, bookings, businessId, businessName],
  )

  const filteredAppointments = useMemo(() => {
    const filtered = filterAppointmentBookings(
      allAppointments,
      query,
      clients,
      dateFilter,
      statusFilter,
    )
    return sortAppointmentBookings(filtered, sort, clients)
  }, [allAppointments, query, clients, dateFilter, statusFilter, sort])

  const grouped = useMemo(
    () => groupAppointmentsByDate(filteredAppointments, sort, clients),
    [filteredAppointments, sort, clients],
  )

  return (
    <div className="biz-appts">
      <div className="biz-appts__mesh" aria-hidden />
      <div className="biz-appts__inner">
        <header className="biz-appts__head">
          <div className="biz-appts__title-row">
            <h1 className="biz-appts__title">Appointments</h1>
            <span className="biz-appts__count">{filteredAppointments.length}</span>
          </div>
          <div className="biz-appts__head-actions">
            <Link
              to={`${BUSINESS_DASHBOARD_PATH}/calendar`}
              className="biz-appts__btn biz-appts__btn--ghost"
            >
              <CalendarPlus className="h-4 w-4" aria-hidden />
              Calendar
            </Link>
            <Link
              to={`${BUSINESS_DASHBOARD_PATH}/calendar`}
              className="biz-appts__btn biz-appts__btn--primary"
            >
              Add
            </Link>
          </div>
        </header>

        <div className="biz-appts__toolbar">
          <div className="biz-appts__toolbar-filters">
            <AppointmentFilterDatePicker value={dateFilter} onChange={setDateFilter} />
            <div className="biz-appts__status-filter">
              <div className="biz-appts__sort-wrap">
                <Filter className="biz-appts__sort-icon" aria-hidden />
                <select
                  className="biz-appts__sort-select"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as AppointmentStatusFilter)}
                  aria-label="Filter by status"
                >
                  {APPOINTMENT_STATUS_FILTER_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="biz-appts__sort-chevron" aria-hidden />
              </div>
            </div>
            <label className="biz-appts__search">
              <Search className="biz-appts__search-icon" aria-hidden />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Name, vehicle, staff or service"
                aria-label="Search appointments"
              />
            </label>
          </div>
          <div className="biz-appts__sort">
            <div className="biz-appts__sort-wrap">
              <ArrowUpDown className="biz-appts__sort-icon" aria-hidden />
              <select
                className="biz-appts__sort-select"
                value={sort}
                onChange={(e) => setSort(e.target.value as AppointmentSort)}
                aria-label="Sort appointments"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="biz-appts__sort-chevron" aria-hidden />
            </div>
          </div>
        </div>

        {grouped.length === 0 ? (
          <div className="biz-appts__empty">
            <p>No appointments match your search.</p>
            <Link to={`${BUSINESS_DASHBOARD_PATH}/calendar`} className="biz-appts__btn biz-appts__btn--primary">
              Schedule appointment
            </Link>
          </div>
        ) : (
          <div className="biz-appts__groups">
            {grouped.map((group) => (
              <section key={group.date} className="biz-appts__day">
                <div className="biz-appts__day-head">
                  <h2 className="biz-appts__day-title">{formatAppointmentDateHeading(group.date)}</h2>
                  <span className="biz-appts__day-count">
                    {group.items.length} appointment{group.items.length === 1 ? '' : 's'}
                  </span>
                </div>
                <ul className="biz-appts__list">
                  {group.items.map((booking) => {
                    const item = toAppointmentListItem(booking, clients)
                    const tone = appointmentStatusTone(item)
                    const inactive = appointmentRowIsInactive(item)
                    return (
                      <li key={booking.id}>
                        <Link
                          to={`${BUSINESS_DASHBOARD_PATH}/jobs/${booking.id}`}
                          className={`biz-appts__row${inactive ? ' biz-appts__row--inactive' : ''}`}
                        >
                          <span className="biz-appts__time">{formatAppointmentTime(item.time)}</span>
                          <div className="biz-appts__client">
                            <p className="biz-appts__client-name">{item.clientName}</p>
                            <p className="biz-appts__client-meta">{item.vehicleLabel}</p>
                          </div>
                          <p className="biz-appts__service">{item.serviceName}</p>
                          <p className="biz-appts__staff">{item.staffName}</p>
                          <div className="biz-appts__side">
                            <span className="biz-appts__amount">{formatLKR(item.amount)}</span>
                            <span className={`biz-appts__status biz-appts__status--${tone}`}>
                              {appointmentStatusLabel(item)}
                            </span>
                          </div>
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

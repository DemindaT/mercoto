import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ActivityDetailPanel } from '../components/appointments/ActivityDetailPanel'
import { QuoteDetailPanel } from '../components/appointments/QuoteDetailPanel'
import { QuoteRequestList } from '../components/appointments/QuoteRequestList'
import { CalendarMenuIcon, SearchIcon } from '../components/icons'
import { AccountLayout } from '../components/layout/AccountLayout'
import { useApp } from '../context/AppContext'
import { loginPathWithRedirect } from '../lib/auth'
import { formatActivityDateTime } from '../lib/activityFormat'
import { formatPrice, type Booking } from '../data/catalog'

type ActivityTab = 'appointments' | 'quotations'

const ACTIVITY_TABS: { id: ActivityTab; label: string }[] = [
  { id: 'appointments', label: 'Appointments' },
  { id: 'quotations', label: 'Quotations' },
]

/** Desktop split view (lg+); mobile shows list until user picks an item */
function useLgUp() {
  const [lgUp, setLgUp] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches,
  )
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const sync = () => setLgUp(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])
  return lgUp
}

export function AppointmentsPage() {
  const { id: bookingIdParam } = useParams<{ id?: string }>()
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()
  const listOnly = Boolean((location.state as { listOnly?: boolean } | null)?.listOnly)
  const lgUp = useLgUp()
  const { bookings, quotes, isAuthenticated, getBooking } = useApp()

  const tab: ActivityTab =
    searchParams.get('tab') === 'quotations' ? 'quotations' : 'appointments'
  const quoteIdParam = searchParams.get('quote') ?? ''

  const sortedQuotes = useMemo(
    () => [...quotes].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [quotes],
  )

  const active = useMemo(
    () => bookings.filter((b) => b.status === 'upcoming' || b.status === 'in_progress'),
    [bookings],
  )
  const past = useMemo(
    () => bookings.filter((b) => b.status === 'completed' || b.status === 'cancelled'),
    [bookings],
  )

  const firstBookingId = useMemo(() => {
    const first = active[0] ?? past[0]
    return first?.id
  }, [active, past])

  const firstQuoteId = sortedQuotes[0]?.id

  const selectedBooking =
    tab === 'appointments' && bookingIdParam ? getBooking(bookingIdParam) : undefined

  const selectedQuote =
    tab === 'quotations' && quoteIdParam
      ? quotes.find((q) => q.id === quoteIdParam)
      : undefined

  useEffect(() => {
    if (listOnly || !lgUp) return

    if (tab === 'appointments') {
      if (!firstBookingId) {
        if (bookingIdParam) navigate('/appointments', { replace: true })
        return
      }
      if (!bookingIdParam || !getBooking(bookingIdParam)) {
        navigate(`/appointments/${firstBookingId}`, { replace: true })
      }
      return
    }

    if (!firstQuoteId) {
      if (quoteIdParam) {
        setSearchParams({ tab: 'quotations' }, { replace: true })
      }
      return
    }
    if (!quoteIdParam || !quotes.find((q) => q.id === quoteIdParam)) {
      setSearchParams({ tab: 'quotations', quote: firstQuoteId }, { replace: true })
    }
  }, [
    tab,
    firstBookingId,
    firstQuoteId,
    bookingIdParam,
    quoteIdParam,
    listOnly,
    lgUp,
    navigate,
    getBooking,
    quotes,
    setSearchParams,
  ])

  const setTab = (next: ActivityTab) => {
    if (next === 'quotations') {
      if (lgUp && firstQuoteId) {
        setSearchParams({ tab: 'quotations', quote: firstQuoteId }, { replace: true })
        navigate(`/appointments?tab=quotations&quote=${firstQuoteId}`, { replace: true })
      } else {
        setSearchParams({ tab: 'quotations' }, { replace: true })
        navigate('/appointments?tab=quotations', { replace: true })
      }
      return
    }
    setSearchParams({}, { replace: true })
    if (lgUp && firstBookingId) {
      navigate(`/appointments/${firstBookingId}`, { replace: true })
    } else {
      navigate('/appointments', { replace: true })
    }
  }

  const selectBooking = (id: string) => {
    navigate(`/appointments/${id}`)
  }

  const selectQuote = (id: string) => {
    setSearchParams({ tab: 'quotations', quote: id }, { replace: true })
    navigate(`/appointments?tab=quotations&quote=${id}`)
  }

  const showAppointmentPreview =
    tab === 'appointments' && bookingIdParam && selectedBooking && !listOnly

  const showQuotePreview =
    tab === 'quotations' && quoteIdParam && selectedQuote && !listOnly

  const showPreview = showAppointmentPreview || showQuotePreview

  const mobileBack = () => {
    if (tab === 'quotations') {
      setSearchParams({ tab: 'quotations' }, { replace: true })
      navigate('/appointments?tab=quotations', { state: { listOnly: true } })
    } else {
      navigate('/appointments', { state: { listOnly: true } })
    }
  }

  return (
    <AccountLayout wide bare>
      <div className="activity-shell">
        <div className="activity-page">
          <div
            className={`activity-list-col flex min-h-0 flex-col ${
              showPreview ? 'hidden lg:flex' : 'flex'
            }`}
          >
            <div className="activity-list-header shrink-0">
              <div className="flex items-center justify-between gap-3">
                <h1 className="activity-page__title text-brand-black">Activity</h1>
                <Link
                  to="/search"
                  aria-label="Search venues"
                  className="hidden h-8 w-8 items-center justify-center rounded-full text-brand-gray-600 hover:bg-brand-gray-100 lg:flex"
                >
                  <SearchIcon className="h-4 w-4" />
                </Link>
              </div>

              <div className="activity-tabs" role="tablist" aria-label="Activity type">
                {ACTIVITY_TABS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={tab === item.id}
                    className={`activity-tabs__btn ${tab === item.id ? 'activity-tabs__btn--active' : ''}`}
                    onClick={() => setTab(item.id)}
                  >
                    {item.label}
                    {item.id === 'quotations' && quotes.length > 0 && (
                      <span className="activity-tabs__count">{quotes.length}</span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="activity-list-scroll min-h-0 flex-1 overflow-y-auto">
              {!isAuthenticated && bookings.length === 0 && quotes.length === 0 ? (
                <div className="empty-state mt-10">
                  <p className="text-lg font-semibold">Sign in to see your activity</p>
                  <Link
                    to={loginPathWithRedirect('/appointments')}
                    className="btn-primary mt-6 inline-block"
                  >
                    Log in
                  </Link>
                </div>
              ) : tab === 'quotations' ? (
                <div>
                  <div className="mb-4 flex items-center justify-between">
                    <p className="activity-section-sub text-brand-gray-500">Custom quote requests</p>
                    <Link
                      to="/quote/new"
                      className="text-xs font-semibold text-brand-primary hover:underline"
                    >
                      New request
                    </Link>
                  </div>
                  <QuoteRequestList
                    quotes={quotes}
                    selectedId={quoteIdParam}
                    onSelect={selectQuote}
                  />
                </div>
              ) : (
                <>
                  <section className="activity-list-section activity-list-section--upcoming">
                    <div className="mb-2.5 flex items-baseline gap-1.5">
                      <h2 className="activity-section-title font-bold text-brand-black">Upcoming</h2>
                      <span className="activity-section-count text-brand-gray-400">{active.length}</span>
                    </div>
                    {active.length === 0 ? (
                      <div className="activity-empty-upcoming">
                        <div className="activity-empty-upcoming__icon" aria-hidden>
                          <CalendarMenuIcon className="h-8 w-8 text-white" />
                        </div>
                        <p className="activity-empty-upcoming__title">No upcoming appointments</p>
                        <p className="activity-empty-upcoming__text">
                          Your upcoming appointments will appear here when you book.
                        </p>
                        <Link to="/search" className="activity-empty-upcoming__cta">
                          Search venues
                        </Link>
                      </div>
                    ) : (
                      <ul className="activity-list">
                        {active.map((b) => (
                          <ActivityListItem
                            key={b.id}
                            booking={b}
                            selected={bookingIdParam === b.id}
                            onSelect={() => selectBooking(b.id)}
                          />
                        ))}
                      </ul>
                    )}
                  </section>

                  <section className="activity-list-section">
                    <h2 className="activity-section-title mb-2.5 font-bold text-brand-black">Past</h2>
                    {past.length === 0 ? (
                      <p className="text-xs text-brand-gray-500">No past appointments yet.</p>
                    ) : (
                      <ul className="activity-list">
                        {past.map((b) => (
                          <ActivityListItem
                            key={b.id}
                            booking={b}
                            selected={bookingIdParam === b.id}
                            onSelect={() => selectBooking(b.id)}
                          />
                        ))}
                      </ul>
                    )}
                  </section>
                </>
              )}
            </div>
          </div>

          <div
            className={`activity-preview-col activity-preview-panel min-h-0 min-w-0 flex-1 ${
              showPreview ? 'activity-preview-panel--open flex flex-col' : 'hidden lg:flex lg:flex-col'
            }`}
          >
            {showAppointmentPreview && selectedBooking ? (
              <>
                <button
                  type="button"
                  className="activity-mobile-back mb-3 flex lg:hidden"
                  onClick={mobileBack}
                >
                  ← Back
                </button>
                <ActivityDetailPanel booking={selectedBooking} />
              </>
            ) : showQuotePreview && selectedQuote ? (
              <>
                <button
                  type="button"
                  className="activity-mobile-back mb-3 flex lg:hidden"
                  onClick={mobileBack}
                >
                  ← Back
                </button>
                <QuoteDetailPanel key={selectedQuote.id} quote={selectedQuote} />
              </>
            ) : (
              <ActivityPreviewPlaceholder
                tab={tab}
                hasAppointments={active.length + past.length > 0}
                hasQuotes={quotes.length > 0}
              />
            )}
          </div>
        </div>
      </div>
    </AccountLayout>
  )
}

function ActivityPreviewPlaceholder({
  tab,
  hasAppointments,
  hasQuotes,
}: {
  tab: ActivityTab
  hasAppointments: boolean
  hasQuotes: boolean
}) {
  const hasItems = tab === 'quotations' ? hasQuotes : hasAppointments

  return (
    <div className="activity-surface-card activity-preview-empty flex flex-1 flex-col items-center justify-center p-8 text-center">
      <div className="activity-preview-empty__icon" aria-hidden>
        <CalendarMenuIcon className="h-6 w-6 text-white" />
      </div>
      {hasItems ? (
        <>
          <p className="mt-4 text-base font-semibold text-brand-black">No preview</p>
          <p className="mt-1 max-w-xs text-sm text-brand-gray-500">
            {tab === 'quotations'
              ? 'Select a quotation from the list to view details'
              : 'Select an appointment from the list to view details'}
          </p>
        </>
      ) : tab === 'quotations' ? (
        <>
          <p className="mt-4 text-base font-semibold text-brand-black">No quotations yet</p>
          <p className="mt-1 max-w-xs text-sm text-brand-gray-500">
            Request a quote from a garage to see it here
          </p>
          <Link
            to="/quote/new"
            className="activity-preview-empty__cta mt-4 inline-block"
          >
            New quote request
          </Link>
        </>
      ) : (
        <>
          <p className="mt-4 text-base font-semibold text-brand-black">No appointments yet</p>
          <p className="mt-1 max-w-xs text-sm text-brand-gray-500">
            Book a service to see activity here
          </p>
          <Link to="/search" className="activity-preview-empty__cta mt-4 inline-block">
            Search venues
          </Link>
        </>
      )}
    </div>
  )
}

function ActivityListItem({
  booking,
  selected,
  onSelect,
}: {
  booking: Booking
  selected: boolean
  onSelect: () => void
}) {
  const itemCount = booking.serviceIds?.length ?? 1
  const dateLine = formatActivityDateTime(booking.date, booking.time)

  return (
    <li>
      <button
        type="button"
        onClick={onSelect}
        className={`activity-list-item ${selected ? 'activity-list-item--selected' : ''}`}
      >
        <div className="activity-list-item__media">
          <img alt="" className="activity-list-item__thumb" src={booking.businessImageUrl} />
        </div>
        <div className="activity-list-item__content">
          <p className="activity-list-item__title">{booking.businessName}</p>
          <p className="activity-list-item__meta">{dateLine}</p>
          <p className="activity-list-item__meta">
            {formatPrice(booking.price)} · {itemCount} item{itemCount !== 1 ? 's' : ''}
          </p>
          <span className="activity-list-item__link">Book again</span>
        </div>
      </button>
    </li>
  )
}

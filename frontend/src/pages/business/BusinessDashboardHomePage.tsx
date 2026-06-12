import { useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  CalendarClock,
  CheckCircle2,
  Clock,
  FileText,
  Layers,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Users,
  Wallet,
  Wrench,
  Zap,
} from 'lucide-react'
import { SalesLineChart } from '../../components/business/overview/SalesLineChart'
import { useApp } from '../../context/AppContext'
import { BUSINESS_DASHBOARD_PATH, formatLKR } from '../../data/business'
import { mergePartnerQuotes } from '../../data/businessQuotes'
import { getQuoteJobTypeLabel } from '../../data/flows'
import { useBusiness } from '../../context/BusinessContext'
import { toDateString } from '../../lib/businessCalendarUtils'
import {
  formatOverviewDate,
  formatOverviewTime,
  getExtendedStats,
  getLast7DaySales,
  getNextAppointmentToday,
  getOverviewBookings,
  getRecentActivities,
  getTeamWorkload,
  getTodayStats,
  getTopServices,
  getUpcomingAppointments,
} from '../../lib/businessOverviewStats'
import { mergeBookingSources, mergeQuoteSources } from '../../lib/businessApiMappers'
import '../../business/business-overview.css'

export function BusinessDashboardHomePage() {
  const navigate = useNavigate()
  const { bookings, quotes } = useApp()
  const { profile, services, clients, team, appointments, quoteRequests } = useBusiness()

  const businessId = profile?.id ?? ''
  const businessName = profile?.name ?? 'Your business'
  const today = toDateString(new Date())

  const overviewBookings = useMemo(
    () =>
      mergeBookingSources(
        appointments.filter((b) => b.status !== 'cancelled'),
        getOverviewBookings(bookings, businessId, businessName),
      ),
    [appointments, bookings, businessId, businessName],
  )

  const stats = useMemo(() => getTodayStats(overviewBookings, today), [overviewBookings, today])
  const salesSeries = useMemo(() => getLast7DaySales(overviewBookings), [overviewBookings])
  const extended = useMemo(
    () => getExtendedStats(overviewBookings, today, salesSeries),
    [overviewBookings, today, salesSeries],
  )
  const nextAppointment = useMemo(
    () => getNextAppointmentToday(overviewBookings, today),
    [overviewBookings, today],
  )
  const pendingQuotes = useMemo(
    () =>
      mergeQuoteSources(quoteRequests, mergePartnerQuotes(quotes, businessId))
        .filter((q) => q.status === 'pending')
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [quoteRequests, quotes, businessId],
  )
  const upcoming = useMemo(
    () => getUpcomingAppointments(overviewBookings, today, 7),
    [overviewBookings, today],
  )
  const topServices = useMemo(() => getTopServices(overviewBookings, 6), [overviewBookings])
  const activities = useMemo(() => getRecentActivities(overviewBookings, 12), [overviewBookings])
  const teamWorkload = useMemo(
    () => getTeamWorkload(overviewBookings, today, team),
    [overviewBookings, today, team],
  )

  const weekSalesTotal = salesSeries.reduce((s, d) => s + d.amount, 0)
  const maxTeamWeek = Math.max(...teamWorkload.map((t) => t.weekCount), 1)

  const upcomingByDay = useMemo(() => {
    const groups = new Map<string, typeof upcoming>()
    for (const appt of upcoming) {
      const list = groups.get(appt.date) ?? []
      list.push(appt)
      groups.set(appt.date, list)
    }
    return [...groups.entries()]
  }, [upcoming])

  const greeting = profile?.name?.split(' ')[0] ?? 'Partner'

  return (
    <div className="biz-overview">
      <div className="biz-overview__mesh" aria-hidden />

      <header className="biz-overview__header">
        <div className="biz-overview__header-main">
          <p className="biz-overview__eyebrow">
            <Sparkles className="h-3.5 w-3.5" aria-hidden />
            Live workshop overview
          </p>
          <h1 className="biz-overview__title">Good day, {greeting}</h1>
          <p className="biz-overview__desc">
            {formatOverviewDate(today)} · {profile?.addressLine ?? 'Your location'} ·{' '}
            {profile?.serviceBayCount ?? 4} bays · {clients.length} clients on file
          </p>
        </div>
        <div className="biz-overview__header-actions">
          <Link to={`${BUSINESS_DASHBOARD_PATH}/calendar`} className="biz-overview__cta biz-overview__cta--primary">
            <Calendar className="h-4 w-4" aria-hidden />
            Calendar
          </Link>
          <Link to={`${BUSINESS_DASHBOARD_PATH}/jobs`} className="biz-overview__cta">
            Job cards
            <ArrowUpRight className="h-4 w-4" aria-hidden />
          </Link>
          <Link to={`${BUSINESS_DASHBOARD_PATH}/catalog`} className="biz-overview__cta">
            Add service
            <ArrowUpRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </header>

      <div className="biz-overview__metrics">
        <article className="biz-overview__metric biz-overview__metric--purple">
          <div className="biz-overview__metric-top">
            <span className="biz-overview__metric-icon"><Wallet className="h-5 w-5" /></span>
            {extended.salesTrendPct !== null && (
              <span className={`biz-overview__metric-trend ${extended.salesTrendPct >= 0 ? 'biz-overview__metric-trend--up' : 'biz-overview__metric-trend--down'}`}>
                {extended.salesTrendPct >= 0 ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
                {Math.abs(extended.salesTrendPct)}%
              </span>
            )}
          </div>
          <p className="biz-overview__metric-label">Today&apos;s sales</p>
          <p className="biz-overview__metric-value">{formatLKR(stats.sales)}</p>
          <p className="biz-overview__metric-hint">{formatLKR(weekSalesTotal)} last 7 days</p>
        </article>

        <article className="biz-overview__metric biz-overview__metric--blue">
          <div className="biz-overview__metric-top">
            <span className="biz-overview__metric-icon"><Calendar className="h-5 w-5" /></span>
            <span className="biz-overview__metric-pill">{extended.weekAppointmentCount} this week</span>
          </div>
          <p className="biz-overview__metric-label">Today&apos;s appointments</p>
          <p className="biz-overview__metric-value">{stats.appointmentCount}</p>
          <p className="biz-overview__metric-hint">{formatLKR(extended.expectedTodayRevenue)} expected revenue</p>
        </article>

        <article className="biz-overview__metric biz-overview__metric--green">
          <div className="biz-overview__metric-top">
            <span className="biz-overview__metric-icon"><CheckCircle2 className="h-5 w-5" /></span>
            <span className="biz-overview__metric-pill">{extended.inProgressCount} in bay</span>
          </div>
          <p className="biz-overview__metric-label">Completion rate</p>
          <p className="biz-overview__metric-value">{extended.completionRate}%</p>
          <p className="biz-overview__metric-hint">Avg ticket {formatLKR(extended.avgTicket)}</p>
        </article>

        <article className="biz-overview__metric biz-overview__metric--amber">
          <div className="biz-overview__metric-top">
            <span className="biz-overview__metric-icon"><Layers className="h-5 w-5" /></span>
            <span className="biz-overview__metric-pill">{services.length} services</span>
          </div>
          <p className="biz-overview__metric-label">Team members</p>
          <p className="biz-overview__metric-value">{team.length}</p>
          <p className="biz-overview__metric-hint">{team.map((t) => t.name.split(' ')[0]).join(' · ')}</p>
        </article>
      </div>

      <div className="biz-overview__bento">
        <section className="biz-overview__panel biz-overview__panel--chart">
          <div className="biz-overview__panel-head">
            <div>
              <h2 className="biz-overview__panel-title">Revenue trend</h2>
              <p className="biz-overview__panel-sub">Completed sales · last 7 days</p>
            </div>
            <div className="biz-overview__panel-stat">
              <span className="biz-overview__panel-stat-value">{formatLKR(weekSalesTotal)}</span>
              <span className="biz-overview__panel-stat-label">Week total</span>
            </div>
          </div>
          <SalesLineChart data={salesSeries} formatAmount={formatLKR} tall />
          <div className="biz-overview__chart-foot">
            {salesSeries.map((d) => (
              <div key={d.date} className="biz-overview__chart-foot-item">
                <span className="biz-overview__chart-foot-day">{d.label}</span>
                <span className="biz-overview__chart-foot-amt">{formatLKR(d.amount)}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="biz-overview__panel biz-overview__panel--next">
          <div className="biz-overview__panel-head">
            <div>
              <h2 className="biz-overview__panel-title">Next appointment</h2>
              <p className="biz-overview__panel-sub">Coming up today</p>
            </div>
            <CalendarClock className="h-5 w-5 biz-overview__panel-icon" aria-hidden />
          </div>
          {nextAppointment ? (
            <div className="biz-overview__next-card">
              <div className="biz-overview__next-glow" aria-hidden />
              <div className="biz-overview__next-time">
                <Clock className="h-4 w-4" aria-hidden />
                {formatOverviewTime(nextAppointment.time)}
              </div>
              <p className="biz-overview__next-client">{nextAppointment.clientLabel}</p>
              <p className="biz-overview__next-service">{nextAppointment.serviceName}</p>
              <div className="biz-overview__next-tags">
                <span>{nextAppointment.staffName}</span>
                <span>{formatLKR(nextAppointment.amount)}</span>
              </div>
              <Link to={`${BUSINESS_DASHBOARD_PATH}/jobs/${nextAppointment.id}`} className="biz-overview__next-link">
                Open job card <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <div className="biz-overview__empty-state">
              <Zap className="h-8 w-8 opacity-40" aria-hidden />
              <p>No more appointments today</p>
              <Link to={`${BUSINESS_DASHBOARD_PATH}/calendar`} className="biz-overview__empty-link">Schedule one</Link>
            </div>
          )}
        </section>

        <section className="biz-overview__panel biz-overview__panel--quotes">
          <div className="biz-overview__panel-head">
            <div>
              <h2 className="biz-overview__panel-title">Pending quotes to send</h2>
              <p className="biz-overview__panel-sub">
                {pendingQuotes.length} request{pendingQuotes.length === 1 ? '' : 's'} awaiting your quote
              </p>
            </div>
            <FileText className="h-5 w-5 biz-overview__panel-icon" aria-hidden />
          </div>
          <ul className="biz-overview__quotes-list">
            {pendingQuotes.length === 0 ? (
              <li className="biz-overview__empty">No pending quote requests right now.</li>
            ) : (
              pendingQuotes.map((quote) => (
                <li key={quote.id}>
                  <Link
                    to={`${BUSINESS_DASHBOARD_PATH}/quotes/${quote.id}/build`}
                    className="biz-overview__quote-row"
                  >
                    <span className="biz-overview__quote-icon" aria-hidden>
                      <FileText className="h-4 w-4" />
                    </span>
                    <span className="biz-overview__quote-body">
                      <span className="biz-overview__quote-title">{quote.vehicleLabel}</span>
                      <span className="biz-overview__quote-desc">{quote.description}</span>
                      <span className="biz-overview__quote-meta">
                        {getQuoteJobTypeLabel(quote.jobType)}
                        {quote.photoUrls.length > 0 &&
                          ` · ${quote.photoUrls.length} photo${quote.photoUrls.length === 1 ? '' : 's'}`}
                        {' · '}
                        {formatOverviewDate(quote.createdAt.slice(0, 10))}
                      </span>
                    </span>
                    <span className="biz-overview__quote-action">
                      Build quote
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                    </span>
                  </Link>
                </li>
              ))
            )}
          </ul>
          {pendingQuotes.length > 0 && (
            <Link to={`${BUSINESS_DASHBOARD_PATH}/quotes`} className="biz-overview__quotes-all">
              View all quotes
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          )}
        </section>

        <section className="biz-overview__panel biz-overview__panel--upcoming">
          <div className="biz-overview__panel-head">
            <div>
              <h2 className="biz-overview__panel-title">Upcoming week</h2>
              <p className="biz-overview__panel-sub">Next 7 days · {upcoming.length} appointments</p>
            </div>
            <Users className="h-5 w-5 biz-overview__panel-icon" aria-hidden />
          </div>
          <div className="biz-overview__upcoming-scroll">
            {upcomingByDay.length === 0 ? (
              <p className="biz-overview__empty">No upcoming bookings this week.</p>
            ) : (
              upcomingByDay.map(([date, dayAppts]) => (
                <div key={date} className="biz-overview__upcoming-day">
                  <div className="biz-overview__upcoming-day-head">
                    <span className="biz-overview__upcoming-date">{formatOverviewDate(date)}</span>
                    <span className="biz-overview__upcoming-count">{dayAppts.length} appt{dayAppts.length === 1 ? '' : 's'}</span>
                  </div>
                  <ul className="biz-overview__upcoming-list">
                    {dayAppts.map((appt) => (
                      <li key={appt.id} className="biz-overview__upcoming-row">
                        <span className="biz-overview__upcoming-time">{formatOverviewTime(appt.time)}</span>
                        <span className="biz-overview__upcoming-info">
                          <strong>{appt.clientLabel}</strong>
                          <span>{appt.serviceName}</span>
                        </span>
                        <span className="biz-overview__upcoming-staff">{appt.staffName.split(' ')[0]}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="biz-overview__panel biz-overview__panel--team">
          <div className="biz-overview__panel-head">
            <div>
              <h2 className="biz-overview__panel-title">Team workload</h2>
              <p className="biz-overview__panel-sub">Bookings per technician</p>
            </div>
          </div>
          <ul className="biz-overview__team-list">
            {teamWorkload.map((member) => (
              <li key={member.staffId}>
                <button
                  type="button"
                  className="biz-overview__team-row biz-overview__team-row--link"
                  aria-label={`Open ${member.staffName}'s calendar`}
                  onClick={() =>
                    navigate(`${BUSINESS_DASHBOARD_PATH}/calendar?staff=${member.staffId}`)
                  }
                >
                  <div className="biz-overview__team-avatar">{member.staffName.slice(0, 2).toUpperCase()}</div>
                  <div className="biz-overview__team-main">
                    <span className="biz-overview__team-name">{member.staffName}</span>
                    <span className="biz-overview__team-meta">
                      {member.todayCount} today · {member.weekCount} this week
                      {member.revenue > 0 ? ` · ${formatLKR(member.revenue)}` : ''}
                    </span>
                    <span
                      className="biz-overview__team-bar"
                      style={{ width: `${Math.max(12, (member.weekCount / maxTeamWeek) * 100)}%` }}
                      aria-hidden
                    />
                  </div>
                  <ArrowUpRight className="biz-overview__team-chevron h-4 w-4" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="biz-overview__panel biz-overview__panel--services">
          <div className="biz-overview__panel-head">
            <div>
              <h2 className="biz-overview__panel-title">Top services</h2>
              <p className="biz-overview__panel-sub">Most booked in your workshop</p>
            </div>
            <Wrench className="h-5 w-5 biz-overview__panel-icon" aria-hidden />
          </div>
          <div className="biz-overview__services-grid">
            {topServices.map((service, index) => (
              <article key={service.name} className="biz-overview__service-card">
                <span className="biz-overview__service-rank">#{index + 1}</span>
                <h3 className="biz-overview__service-name">{service.name}</h3>
                <p className="biz-overview__service-meta">
                  {service.count} bookings
                  {service.revenue > 0 && <> · {formatLKR(service.revenue)}</>}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="biz-overview__panel biz-overview__panel--activity">
          <div className="biz-overview__panel-head">
            <div>
              <h2 className="biz-overview__panel-title">Appointment activity</h2>
              <p className="biz-overview__panel-sub">Payments, bookings & job updates</p>
            </div>
            <Sparkles className="h-5 w-5 biz-overview__panel-icon" aria-hidden />
          </div>
          <ul className="biz-overview__activity-grid">
            {activities.map((item) => (
              <li key={item.id} className={`biz-overview__activity-card biz-overview__activity-card--${item.tone}`}>
                <span className="biz-overview__activity-dot" aria-hidden />
                <div>
                  <p className="biz-overview__activity-title">{item.title}</p>
                  <p className="biz-overview__activity-detail">{item.detail}</p>
                </div>
                <span className="biz-overview__activity-date">{formatOverviewDate(item.at)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}

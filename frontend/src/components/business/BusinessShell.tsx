import { useEffect } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { BUSINESS_NAV } from '../../data/business'
import { useBusiness } from '../../context/BusinessContext'
import { LoadingScreen } from '../ui/LoadingScreen'
import { BusinessDashboardHeader } from './BusinessDashboardHeader'
import { BusinessNavIcon } from './BusinessIcons'
import '../../business/business-dashboard.css'

function BusinessRouteScroll() {
  const { pathname, search } = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    document.documentElement.scrollTop = 0
    document.body.scrollTop = 0
  }, [pathname, search])

  return null
}

export function BusinessShell() {
  const { loading } = useBusiness()

  return (
    <div className="business-theme business-shell">
      <aside className="biz-sidebar" aria-label="Business workspace">
        <div className="biz-sidebar__brand">
          <span className="biz-sidebar__logo">Mercoto</span>
          <span className="biz-sidebar__tag">Business</span>
        </div>

        <nav className="biz-sidebar__nav">
          {BUSINESS_NAV.map((item) => (
            <NavLink
              key={item.id}
              to={item.path}
              end={item.path === '/business/dashboard'}
              className={({ isActive }) =>
                `biz-sidebar__link ${isActive ? 'biz-sidebar__link--active' : ''}`
              }
            >
              <BusinessNavIcon name={item.icon} className="biz-sidebar__icon" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="biz-main">
        <BusinessRouteScroll />
        <BusinessDashboardHeader />
        <main className="biz-content">
          <Outlet />
          {loading ? (
            <LoadingScreen
              variant="business"
              inline
              fullScreen={false}
              className="mercoto-loader--shell"
            />
          ) : null}
        </main>
      </div>

      <nav className="biz-mobile-nav lg:hidden" aria-label="Business sections">
        {BUSINESS_NAV.slice(0, 5).map((item) => (
          <NavLink
            key={item.id}
            to={item.path}
            end={item.path === '/business/dashboard'}
            className={({ isActive }) =>
              `biz-mobile-nav__link ${isActive ? 'biz-mobile-nav__link--active' : ''}`
            }
          >
            <BusinessNavIcon name={item.icon} className="h-5 w-5" />
            <span>{item.shortLabel ?? item.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}

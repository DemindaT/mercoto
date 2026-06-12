import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CircleHelp,
  LayoutGrid,
  ListOrdered,
  MoreHorizontal,
  Sparkles,
  Store,
  Tag,
  Users,
} from 'lucide-react'
import {
  FOR_BUSINESS_MOBILE_NAV_MORE,
  FOR_BUSINESS_MOBILE_NAV_PRIMARY,
} from '../../data/forBusinessContent'
import { businessGetStartedPath, businessSignInPath } from '../../lib/businessAuthRedirect'

const PRIMARY_ICONS = {
  platform: LayoutGrid,
  steps: ListOrdered,
  industries: Users,
  pricing: Tag,
} as const

const MORE_ICONS = {
  marketplace: Store,
  faq: CircleHelp,
} as const

function sectionFromHash(hash: string): string {
  return hash.replace(/^#/, '')
}

export function BusinessLandingMobileNav() {
  const [activeSection, setActiveSection] = useState('platform')
  const [moreOpen, setMoreOpen] = useState(false)
  const sheetRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const sectionIds = [
      ...FOR_BUSINESS_MOBILE_NAV_PRIMARY.map((i) => i.sectionId),
      ...FOR_BUSINESS_MOBILE_NAV_MORE.map((i) => i.sectionId),
    ]
    const nodes = sectionIds
      .map((id) => document.getElementById(id))
      .filter((n): n is HTMLElement => Boolean(n))

    if (nodes.length === 0) return

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (visible?.target.id) setActiveSection(visible.target.id)
      },
      { rootMargin: '-40% 0px -50% 0px', threshold: [0, 0.15, 0.4] },
    )

    nodes.forEach((n) => io.observe(n))
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    const syncFromHash = () => {
      const id = sectionFromHash(window.location.hash)
      if (id) setActiveSection(id)
    }
    syncFromHash()
    window.addEventListener('hashchange', syncFromHash)
    return () => window.removeEventListener('hashchange', syncFromHash)
  }, [])

  useEffect(() => {
    if (!moreOpen) return
    const onDocClick = (e: MouseEvent) => {
      if (sheetRef.current && !sheetRef.current.contains(e.target as Node)) {
        setMoreOpen(false)
      }
    }
    document.addEventListener('click', onDocClick)
    return () => document.removeEventListener('click', onDocClick)
  }, [moreOpen])

  const moreActive = FOR_BUSINESS_MOBILE_NAV_MORE.some((i) => i.sectionId === activeSection)

  return (
    <nav
      className="fb-landing-mobile-nav fixed inset-x-0 bottom-0 z-50 md:hidden"
      aria-label="Business page navigation"
    >
      <div className="fb-landing-mobile-nav__pill mx-3 mb-[max(0.5rem,env(safe-area-inset-bottom))]">
        <ul className="fb-landing-mobile-nav__list">
          {FOR_BUSINESS_MOBILE_NAV_PRIMARY.map((item) => {
            const Icon = PRIMARY_ICONS[item.sectionId as keyof typeof PRIMARY_ICONS]
            const active = activeSection === item.sectionId
            return (
              <li key={item.href} className="fb-landing-mobile-nav__item">
                <a
                  href={item.href}
                  className={`fb-landing-mobile-nav__link ${active ? 'fb-landing-mobile-nav__link--active' : ''}`}
                  aria-current={active ? 'location' : undefined}
                  onClick={() => {
                    setActiveSection(item.sectionId)
                    setMoreOpen(false)
                  }}
                >
                  <Icon className="fb-landing-mobile-nav__icon" strokeWidth={1.75} aria-hidden />
                  <span className="fb-landing-mobile-nav__label">{item.shortLabel}</span>
                </a>
              </li>
            )
          })}

          <li className="fb-landing-mobile-nav__item fb-landing-mobile-nav__item--more">
            <div ref={sheetRef} className="relative h-full w-full">
              <button
                type="button"
                className={`fb-landing-mobile-nav__link w-full ${moreOpen || moreActive ? 'fb-landing-mobile-nav__link--active' : ''}`}
                aria-expanded={moreOpen}
                aria-haspopup="menu"
                onClick={(e) => {
                  e.stopPropagation()
                  setMoreOpen((v) => !v)
                }}
              >
                <MoreHorizontal className="fb-landing-mobile-nav__icon" strokeWidth={1.75} aria-hidden />
                <span className="fb-landing-mobile-nav__label">More</span>
              </button>

              <div
                role="menu"
                className={`fb-landing-mobile-nav__sheet ${moreOpen ? 'fb-landing-mobile-nav__sheet--open' : ''}`}
              >
                <p className="fb-landing-mobile-nav__sheet-title">Business menu</p>
                <ul className="fb-landing-mobile-nav__sheet-list">
                  {FOR_BUSINESS_MOBILE_NAV_MORE.map((item) => {
                    const Icon = MORE_ICONS[item.sectionId as keyof typeof MORE_ICONS]
                    const active = activeSection === item.sectionId
                    return (
                      <li key={item.href}>
                        <a
                          role="menuitem"
                          href={item.href}
                          className={`fb-landing-mobile-nav__sheet-link ${active ? 'fb-landing-mobile-nav__sheet-link--active' : ''}`}
                          onClick={() => {
                            setActiveSection(item.sectionId)
                            setMoreOpen(false)
                          }}
                        >
                          <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden />
                          <span>{item.label}</span>
                        </a>
                      </li>
                    )
                  })}
                </ul>
                <div className="fb-landing-mobile-nav__sheet-actions">
                  <Link
                    to={businessSignInPath()}
                    className="fb-landing-mobile-nav__sheet-btn fb-landing-mobile-nav__sheet-btn--outline"
                    onClick={() => setMoreOpen(false)}
                  >
                    Sign in
                  </Link>
                  <Link
                    to={businessGetStartedPath()}
                    className="fb-landing-mobile-nav__sheet-btn fb-landing-mobile-nav__sheet-btn--primary"
                    onClick={() => setMoreOpen(false)}
                  >
                    <Sparkles className="h-4 w-4" aria-hidden />
                    Get started
                  </Link>
                </div>
              </div>
            </div>
          </li>
        </ul>
      </div>
    </nav>
  )
}

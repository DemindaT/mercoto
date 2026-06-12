import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  ACCOUNT_BOTTOM_NAV_HOME,
  ACCOUNT_BOTTOM_NAV_LEFT,
  ACCOUNT_BOTTOM_NAV_MORE,
  ACCOUNT_BOTTOM_NAV_RIGHT,
  type AccountNavItem,
} from '../../data/accountNav'
import { MoreIcon } from '../icons'

function isNavActive(
  pathname: string,
  path: string,
  match: 'exact' | 'prefix' = 'exact',
  hash?: string,
  currentHash?: string,
): boolean {
  if (hash) return pathname === path && currentHash === `#${hash}`
  if (match === 'prefix') return pathname === path || pathname.startsWith(`${path}/`)
  return pathname === path
}

function isMoreItemActive(pathname: string, hash: string, items: AccountNavItem[]): boolean {
  return items.some((item) => isNavActive(pathname, item.path, item.match, item.hash, hash))
}

function BottomNavItem({
  item,
  pathname,
  hash,
}: {
  item: AccountNavItem
  pathname: string
  hash: string
}) {
  const active = isNavActive(pathname, item.path, item.match, item.hash, hash)
  const to = item.hash ? `${item.path}#${item.hash}` : item.path
  const label = item.shortLabel ?? item.label

  return (
    <li className="account-bottom-nav__item">
      <Link
        to={to}
        className={`account-bottom-nav__link ${active ? 'account-bottom-nav__link--active' : ''}`}
        aria-current={active ? 'page' : undefined}
      >
        <span className="account-bottom-nav__link-inner">
          <item.Icon className="account-bottom-nav__icon" aria-hidden />
          <span className="account-bottom-nav__label">{label}</span>
        </span>
      </Link>
    </li>
  )
}

export function AccountBottomNav() {
  const { pathname, hash } = useLocation()
  const [moreOpen, setMoreOpen] = useState(false)
  const sheetRef = useRef<HTMLDivElement>(null)
  const moreActive = isMoreItemActive(pathname, hash, ACCOUNT_BOTTOM_NAV_MORE)

  useEffect(() => {
    setMoreOpen(false)
  }, [pathname, hash])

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

  return (
    <nav className="account-bottom-nav lg:hidden" aria-label="Account navigation">
      <div className="account-bottom-nav__pill">
        <ul className="account-bottom-nav__list">
          {ACCOUNT_BOTTOM_NAV_LEFT.map((item) => (
            <BottomNavItem key={`${item.label}-${item.path}`} item={item} pathname={pathname} hash={hash} />
          ))}
          <BottomNavItem item={ACCOUNT_BOTTOM_NAV_HOME} pathname={pathname} hash={hash} />
          {ACCOUNT_BOTTOM_NAV_RIGHT.map((item) => (
            <BottomNavItem key={`${item.label}-${item.path}`} item={item} pathname={pathname} hash={hash} />
          ))}
          <li className="account-bottom-nav__item account-bottom-nav__item--more">
            <div ref={sheetRef} className="relative h-full w-full">
              <button
                type="button"
                className={`account-bottom-nav__link w-full ${moreOpen || moreActive ? 'account-bottom-nav__link--active' : ''}`}
                aria-expanded={moreOpen}
                aria-haspopup="menu"
                onClick={(e) => {
                  e.stopPropagation()
                  setMoreOpen((v) => !v)
                }}
              >
                <span className="account-bottom-nav__link-inner">
                  <MoreIcon className="account-bottom-nav__icon" aria-hidden />
                  <span className="account-bottom-nav__label">More</span>
                </span>
              </button>

              <div
                role="menu"
                className={`account-more-sheet ${moreOpen ? 'account-more-sheet--open' : ''}`}
              >
                <p className="account-more-sheet__title">More</p>
                <ul className="account-more-sheet__list">
                  {ACCOUNT_BOTTOM_NAV_MORE.map((item) => {
                    const active = isNavActive(
                      pathname,
                      item.path,
                      item.match,
                      item.hash,
                      hash,
                    )
                    const to = item.hash ? `${item.path}#${item.hash}` : item.path

                    return (
                      <li key={`${item.label}-${item.path}${item.hash ?? ''}`}>
                        <Link
                          role="menuitem"
                          to={to}
                          className={`account-more-sheet__link ${active ? 'account-more-sheet__link--active' : ''}`}
                          onClick={() => setMoreOpen(false)}
                        >
                          <item.Icon className="account-more-sheet__icon" aria-hidden />
                          <span>{item.label}</span>
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </div>
            </div>
          </li>
        </ul>
      </div>
    </nav>
  )
}

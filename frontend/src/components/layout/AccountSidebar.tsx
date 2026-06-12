import { Link, useLocation } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import {
  ACCOUNT_SIDEBAR_ITEMS,
  ACCOUNT_SIDEBAR_SERVICES,
  type AccountNavItem,
} from '../../data/accountNav'

function isActive(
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

function SidebarLink({
  item,
  active,
  onNavigate,
}: {
  item: AccountNavItem
  active: boolean
  onNavigate?: () => void
}) {
  const to = item.hash ? `${item.path}#${item.hash}` : item.path
  return (
    <li>
      <Link
        to={to}
        onClick={onNavigate}
        className={`account-sidebar__link ${active ? 'account-sidebar__link--active' : ''}`}
      >
        <item.Icon className="account-sidebar__icon" aria-hidden />
        <span>{item.label}</span>
      </Link>
    </li>
  )
}

/** Desktop sidebar — mobile uses {@link AccountBottomNav} */
export function AccountSidebar() {
  const { pathname, hash } = useLocation()
  const { user } = useApp()

  return (
    <aside className="account-sidebar hidden lg:flex" aria-label="Account navigation">
      {user && <p className="account-sidebar__user">{user.name}</p>}

      <nav className="account-sidebar__desktop">
        <ul className="account-sidebar__list">
          {ACCOUNT_SIDEBAR_ITEMS.map((item) => (
            <SidebarLink
              key={item.label}
              item={item}
              active={isActive(pathname, item.path, item.match, item.hash, hash)}
            />
          ))}
        </ul>

        <div className="account-sidebar__divider" />

        <p className="account-sidebar__section-label">Services</p>
        <ul className="account-sidebar__list">
          {ACCOUNT_SIDEBAR_SERVICES.map((item) => (
            <SidebarLink
              key={item.label}
              item={item}
              active={isActive(pathname, item.path, item.match, item.hash, hash)}
            />
          ))}
        </ul>
      </nav>
    </aside>
  )
}

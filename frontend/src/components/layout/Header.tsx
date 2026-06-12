import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import {
  CalendarMenuIcon,
  ChevronDownIcon,
  HeartIcon,
  LogoutIcon,
  Logo,
  MenuIcon,
  SearchIcon,
  ShopIcon,
  UserIcon,
} from '../icons'
import { SearchBar } from '../home/SearchBar'
import { useApp } from '../../context/AppContext'
import {
  PROFILE_MENU_ACCOUNT,
  PROFILE_MENU_PARTNER_LINKS,
  PROFILE_MENU_SERVICES,
} from '../../data/accountNav'
import { DEFAULT_LOCATION } from '../../data/searchOptions'
import { PROFILE_AVATAR } from '../../data/home'

const menuIconClass = 'h-4 w-4 shrink-0 text-brand-gray-500'
const menuItemClass =
  'flex w-full items-center gap-3 px-4 py-2.5 text-sm font-normal text-brand-gray-700 hover:bg-brand-gray-50 hover:text-brand-primary'

const navIconBtn = 'nav-pill !h-11 !w-11 !p-0 justify-center shrink-0'

type Props = {
  /** Lighter bar at top of home hero; becomes solid when user scrolls */
  overlay?: boolean
  /** Centered search pill on desktop (account & search pages — never on home) */
  showSearch?: boolean
  /** Merged with /for-business hero cover — transparent until scroll leaves cover */
  forBusiness?: boolean
  /** Set by For Business page when user scrolls past the hero cover */
  forBusinessPastCover?: boolean
}

export function Header({
  overlay = false,
  showSearch = false,
  forBusiness = false,
  forBusinessPastCover = false,
}: Props) {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const { user, isAuthenticated, logout } = useApp()
  const navigate = useNavigate()
  const location = useLocation()
  const [params] = useSearchParams()

  const isHome = location.pathname === '/'
  const isForBusinessLanding =
    forBusiness || location.pathname === '/for-business'
  const forBusinessInCover = isForBusinessLanding && !forBusinessPastCover
  const showHeaderSearch = showSearch && !isHome && !isForBusinessLanding
  /** Mobile/tablet: icon only — no search bar in header on any page */
  const showMobileSearchIcon = !isHome

  const searchQ = params.get('q') ?? ''
  const searchLocation = params.get('location') ?? DEFAULT_LOCATION
  const searchDate = params.get('date') ?? ''
  const searchTime = params.get('time') ?? ''

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (open && containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('click', onDocClick)
    return () => document.removeEventListener('click', onDocClick)
  }, [open])

  const avatar = user?.avatarUrl ?? PROFILE_AVATAR
  const onSearchPage = location.pathname === '/search'

  const headerClass = forBusinessInCover
    ? 'header-for-business header-seamless'
    : isForBusinessLanding && forBusinessPastCover
      ? 'header-seamless header-scrolled !bg-white'
      : overlay && !scrolled
        ? 'header-home-blend !bg-transparent'
        : scrolled
          ? 'header-seamless header-scrolled !bg-white'
          : 'header-seamless !bg-white'

  const logoClass = forBusinessInCover
    ? 'h-7 w-auto text-white sm:h-8'
    : 'h-7 w-auto text-brand-primary sm:h-8'

  const iconBtnClass = forBusinessInCover
    ? 'nav-pill nav-pill--on-dark !h-11 !w-11 !p-0 justify-center shrink-0'
    : navIconBtn

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-[background,box-shadow,color] duration-500 ${headerClass}`}
    >
      <div
        className={`mx-auto max-w-[1600px] ${
          showHeaderSearch
            ? 'account-header--optional-search'
            : 'px-4 sm:px-6 lg:px-8'
        }`}
      >
        <div
          className={
            showHeaderSearch
              ? 'flex h-16 w-full items-center sm:h-[4.5rem] lg:header-row--search lg:w-full'
              : 'flex h-16 w-full items-center sm:h-[4.5rem]'
          }
        >
          <Link
            className={`flex shrink-0 items-center ${showHeaderSearch ? 'header-logo' : ''}`}
            to="/"
          >
            <Logo className={logoClass} />
          </Link>

          {showHeaderSearch && (
            <div className="header-search-slot min-w-0">
              <SearchBar
                variant="header"
                initialQ={onSearchPage ? searchQ : ''}
                initialLocation={onSearchPage ? searchLocation : DEFAULT_LOCATION}
                initialDate={onSearchPage ? searchDate : ''}
                initialTime={onSearchPage ? searchTime : 'Any time'}
              />
            </div>
          )}

          <div
            className={`header-actions flex shrink-0 items-center ${
              showHeaderSearch ? 'ml-auto' : 'ml-auto'
            }`}
          >
            <div className="flex items-center gap-1.5 sm:gap-2">
              {showMobileSearchIcon && (
                <Link
                  to="/search"
                  aria-label="Search"
                  className={`${iconBtnClass} lg:hidden`}
                >
                  <SearchIcon className="h-5 w-5" />
                </Link>
              )}

              <Link aria-label="Favorites" className={iconBtnClass} to="/favorites">
                <HeartIcon className="h-5 w-5" />
                <span className="sr-only">Favorites</span>
              </Link>
              <Link aria-label="Shops" className={iconBtnClass} to="/shops">
                <ShopIcon className="h-5 w-5" />
                <span className="sr-only">Shops</span>
              </Link>
              <Link
                aria-label="Appointments"
                className={`${iconBtnClass} max-lg:hidden`}
                to="/appointments"
              >
                <CalendarMenuIcon className="h-5 w-5" />
                <span className="sr-only">Appointments</span>
              </Link>
            </div>

            <div className="header-profile-menu relative z-[210] ml-2.5 sm:ml-3" ref={containerRef}>
              <button
                type="button"
                className={
                  isAuthenticated
                    ? forBusinessInCover
                      ? 'nav-pill nav-pill--on-dark header-profile-btn flex items-center gap-1 !h-11 rounded-full p-1 pl-1 pr-2'
                      : 'nav-pill header-profile-btn flex items-center gap-1 !h-11 rounded-full p-1 pl-1 pr-2'
                    : `${iconBtnClass} header-menu-btn`
                }
                onClick={(e) => {
                  e.stopPropagation()
                  setOpen((v) => !v)
                }}
                aria-expanded={open}
                aria-haspopup="menu"
                aria-label={isAuthenticated ? 'Account menu' : 'Menu'}
              >
                {isAuthenticated ? (
                  <>
                    <img
                      alt=""
                      className="h-9 w-9 rounded-full object-cover sm:h-10 sm:w-10"
                      src={avatar}
                    />
                    <ChevronDownIcon
                      className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`}
                    />
                  </>
                ) : (
                  <MenuIcon className="h-5 w-5 text-brand-gray-700" />
                )}
              </button>

              <div
                role="menu"
                className={`header-profile-dropdown absolute right-0 z-[220] mt-2 w-64 origin-top-right rounded-xl border border-brand-gray-200 bg-white py-1.5 shadow-xl transition-all ${
                  open ? 'scale-100 opacity-100' : 'pointer-events-none scale-95 opacity-0'
                }`}
              >
                {isAuthenticated ? (
                  <>
                    <p className="border-b border-brand-gray-100 px-4 py-2.5 text-sm font-semibold text-brand-black">
                      {user?.name}
                    </p>
                    <p className="px-4 pb-1 pt-2.5 text-[10px] font-bold uppercase tracking-wide text-brand-gray-400">
                      Services
                    </p>
                    {PROFILE_MENU_SERVICES.map((item) => (
                      <Link
                        key={item.label}
                        role="menuitem"
                        className={menuItemClass}
                        to={item.hash ? `${item.path}#${item.hash}` : item.path}
                        onClick={() => setOpen(false)}
                      >
                        <item.Icon className={menuIconClass} />
                        {item.label}
                      </Link>
                    ))}
                    <hr className="my-1 border-brand-gray-100" />
                    <p className="px-4 pb-1 pt-1 text-[10px] font-bold uppercase tracking-wide text-brand-gray-400">
                      Account
                    </p>
                    {PROFILE_MENU_ACCOUNT.map((item) => (
                      <Link
                        key={item.label}
                        role="menuitem"
                        className={menuItemClass}
                        to={item.hash ? `${item.path}#${item.hash}` : item.path}
                        onClick={() => setOpen(false)}
                      >
                        <item.Icon className={menuIconClass} />
                        {item.label}
                      </Link>
                    ))}
                    <hr className="my-1 border-brand-gray-100" />
                    {PROFILE_MENU_PARTNER_LINKS.map((item) => (
                      <Link
                        key={item.label}
                        role="menuitem"
                        className={menuItemClass}
                        to={item.path}
                        onClick={() => setOpen(false)}
                      >
                        <item.Icon className={menuIconClass} />
                        {item.label}
                      </Link>
                    ))}
                    <hr className="my-1 border-brand-gray-100" />
                    <button
                      type="button"
                      role="menuitem"
                      className={`${menuItemClass} text-error hover:bg-error/5 hover:text-error`}
                      onClick={() => {
                        logout()
                        setOpen(false)
                        navigate('/')
                      }}
                    >
                      <LogoutIcon className={`${menuIconClass} text-error`} />
                      Log out
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      role="menuitem"
                      className={menuItemClass}
                      to="/login"
                      onClick={() => setOpen(false)}
                    >
                      <UserIcon className={menuIconClass} />
                      Log in
                    </Link>
                    <Link
                      role="menuitem"
                      className={`${menuItemClass} font-semibold text-brand-primary hover:text-brand-primary`}
                      to="/signup"
                      onClick={() => setOpen(false)}
                    >
                      <UserIcon className={`${menuIconClass} text-brand-primary`} />
                      Sign up
                    </Link>
                    <hr className="my-1 border-brand-gray-100" />
                    {PROFILE_MENU_PARTNER_LINKS.map((item) => (
                      <Link
                        key={item.label}
                        role="menuitem"
                        className={menuItemClass}
                        to={item.path}
                        onClick={() => setOpen(false)}
                      >
                        <item.Icon className={menuIconClass} />
                        {item.label}
                      </Link>
                    ))}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}

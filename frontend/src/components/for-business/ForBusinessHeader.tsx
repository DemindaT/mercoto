import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDownIcon, Logo, MenuIcon } from '../icons'
import { FOR_BUSINESS_NAV } from '../../data/forBusinessContent'
import { businessGetStartedPath, businessSignInPath } from '../../lib/businessAuthRedirect'

type Props = {
  pastCover?: boolean
}

export function ForBusinessHeader({ pastCover = false }: Props) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    const close = () => setMenuOpen(false)
    document.addEventListener('click', close)
    return () => document.removeEventListener('click', close)
  }, [menuOpen])

  return (
    <header
      className={`fb-header sticky top-0 z-50 w-full transition-[background,box-shadow] duration-300 ${
        pastCover || scrolled ? 'fb-header--solid' : 'fb-header--on-cover'
      }`}
    >
      <div className="fb-shell fb-header__inner">
        <Link className="fb-header__logo" to="/">
          <Logo className="h-7 w-auto text-brand-primary sm:h-8" />
        </Link>

        <nav className="fb-header__nav" aria-label="For business">
          {FOR_BUSINESS_NAV.map((item) => (
            <a key={item.href} href={item.href} className="fb-header__nav-link">
              {item.label}
            </a>
          ))}
        </nav>

        <div className="fb-header__actions">
          <Link to={businessSignInPath()} className="fb-header__login">
            Log in
          </Link>
          <Link to={businessGetStartedPath()} className="fb-header__cta">
            Get started
          </Link>

          <button
            type="button"
            className="fb-header__menu-btn"
            aria-expanded={menuOpen}
            aria-label="Open menu"
            onClick={(e) => {
              e.stopPropagation()
              setMenuOpen((v) => !v)
            }}
          >
            <MenuIcon className="h-5 w-5" />
            <ChevronDownIcon
              className={`h-4 w-4 transition-transform ${menuOpen ? 'rotate-180' : ''}`}
            />
          </button>
        </div>
      </div>

      <div
        className={`fb-header__mobile-panel ${menuOpen ? 'fb-header__mobile-panel--open' : ''}`}
        onClick={(e) => e.stopPropagation()}
      >
        {FOR_BUSINESS_NAV.map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="fb-header__mobile-link"
            onClick={() => setMenuOpen(false)}
          >
            {item.label}
          </a>
        ))}
        <Link
          to={businessSignInPath()}
          className="fb-header__mobile-link"
          onClick={() => setMenuOpen(false)}
        >
          Log in
        </Link>
        <Link
          to={businessGetStartedPath()}
          className="fb-header__cta fb-header__cta--block"
          onClick={() => setMenuOpen(false)}
        >
          Get started
        </Link>
      </div>
    </header>
  )
}

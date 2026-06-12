import { Link } from 'react-router-dom'
import { Logo } from '../icons'

const CLIENT_LINKS = [
  { label: 'Search garages', to: '/search' },
  { label: 'Shops', to: '/shops' },
  { label: 'Favorites', to: '/favorites' },
  { label: 'My appointments', to: '/appointments' },
  { label: 'Log in', to: '/login' },
  { label: 'Sign up', to: '/signup' },
]

const BUSINESS_LINKS = [
  { label: 'Mercoto for Business', to: '/for-business' },
  { label: 'List your garage', to: '/for-business/signup' },
  { label: 'Sell spare parts', to: '/sell-parts/welcome' },
]

const COMPANY_LINKS = [
  { label: 'About Mercoto', href: '#' },
  { label: 'Help centre', href: '#' },
  { label: 'Privacy', href: '#' },
  { label: 'Terms', href: '#' },
]

export function Footer() {
  return (
    <footer className="mt-auto border-t border-brand-gray-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-5 lg:gap-10">
          <div className="min-w-0 lg:col-span-2">
            <Link to="/">
              <Logo />
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-brand-gray-500">
              Book vehicle services and buy spare parts from trusted shops across Sri Lanka — one
              marketplace for drivers.
            </p>
          </div>
          <div className="footer-links-grid col-span-full grid min-w-0 grid-cols-3 gap-x-3 gap-y-6 sm:gap-x-6 lg:col-span-3">
            <div className="footer-links-col min-w-0">
              <h4 className="footer-links-col__title mb-2 text-xs font-semibold text-brand-black sm:mb-4 sm:text-sm">
                For drivers
              </h4>
              <ul className="space-y-1.5 sm:space-y-2.5">
                {CLIENT_LINKS.map((item) => (
                  <li key={item.label}>
                    <Link
                      to={item.to}
                      className="text-xs text-brand-gray-500 transition-colors hover:text-brand-primary sm:text-sm"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="footer-links-col min-w-0">
              <h4 className="footer-links-col__title mb-2 text-xs font-semibold text-brand-black sm:mb-4 sm:text-sm">
                For business
              </h4>
              <ul className="space-y-1.5 sm:space-y-2.5">
                {BUSINESS_LINKS.map((item) => (
                  <li key={item.label}>
                    <Link
                      to={item.to}
                      className="text-xs text-brand-gray-500 transition-colors hover:text-brand-primary sm:text-sm"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="footer-links-col min-w-0">
              <h4 className="footer-links-col__title mb-2 text-xs font-semibold text-brand-black sm:mb-4 sm:text-sm">
                Company
              </h4>
              <ul className="space-y-1.5 sm:space-y-2.5">
                {COMPANY_LINKS.map((item) => (
                  <li key={item.label}>
                    <a
                      href={item.href}
                      className="text-xs text-brand-gray-500 transition-colors hover:text-brand-primary sm:text-sm"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-brand-gray-100 pt-8 sm:flex-row">
          <p className="text-xs text-brand-gray-500">
            © {new Date().getFullYear()} Mercoto. All rights reserved.
          </p>
          <p className="text-xs text-brand-gray-400">Colombo · Gampaha · Island-wide</p>
        </div>
      </div>
    </footer>
  )
}

import { Link } from 'react-router-dom'
import { Store } from 'lucide-react'
import { FOR_BUSINESS_NAV } from '../../data/forBusinessContent'
import { businessGetStartedPath, businessSignInPath } from '../../lib/businessAuthRedirect'

export function BusinessLandingNav() {
  return (
    <header className="sticky top-0 z-50 bg-transparent">
      <div className="mx-auto flex h-16 w-full max-w-[90rem] items-center justify-between gap-3 px-3 sm:h-[4.5rem] sm:px-5 lg:px-6 xl:px-8">
        <Link to="/" className="flex min-w-0 items-center gap-2">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-600 text-sm font-bold text-white shadow-lg shadow-violet-600/20">
            M
          </span>
          <span className="truncate text-sm font-bold tracking-tight text-slate-900 sm:text-base">
            Mercoto for Business
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="For business">
          {FOR_BUSINESS_NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-violet-600"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:border-violet-300 hover:bg-violet-50 hover:text-violet-600"
          >
            <Store className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden />
            Marketplace
          </Link>
          <Link
            to={businessGetStartedPath()}
            className="inline-flex items-center justify-center rounded-full bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/15 transition-colors hover:bg-violet-500"
          >
            Get Started
          </Link>
          <Link
            to={businessSignInPath()}
            className="text-sm font-semibold text-slate-600 transition-colors hover:text-violet-600"
          >
            Sign In
          </Link>
        </div>

        <Link
          to={businessGetStartedPath()}
          className="inline-flex shrink-0 items-center justify-center rounded-full bg-violet-600 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-violet-600/15 sm:text-sm lg:hidden"
        >
          Get Started
        </Link>
      </div>
    </header>
  )
}

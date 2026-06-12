import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { BusinessHeroMobileShowcase } from './BusinessHeroMobileShowcase'
import { BusinessHeroPreview } from './BusinessHeroPreview'
import { HERO_FEATURE_CHIPS, HERO_STATS } from '../../data/forBusinessContent'
import { businessGetStartedPath } from '../../lib/businessAuthRedirect'

export function BusinessLandingHero() {
  const sectionRef = useRef<HTMLElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.08 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <section
      ref={sectionRef}
      className={`fb-landing-hero relative px-3 pb-14 pt-2 sm:px-5 sm:pb-20 sm:pt-4 lg:px-6 lg:pb-20 xl:px-8 ${visible ? 'fb-landing-hero--visible' : ''}`}
    >
      <div className="mx-auto grid max-w-[90rem] items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <div className="text-center lg:text-left">
          <span className="fb-hero-enter fb-hero-enter--1 inline-flex items-center gap-1.5 rounded-full border border-violet-100 bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-600">
            <span className="fb-hero-live-dot h-1.5 w-1.5 rounded-full bg-violet-600" />
            Mercoto for Business
          </span>

          <h1 className="fb-hero-enter fb-hero-enter--2 mt-5 text-[2rem] font-extrabold leading-[1.1] tracking-tight text-slate-900 sm:mt-6 sm:text-5xl lg:text-5xl">
            More bookings.
            <span className="block text-violet-600">Less admin.</span>
          </h1>

          <p className="fb-hero-enter fb-hero-enter--3 mt-3 text-sm font-medium text-slate-600 sm:text-base lg:hidden">
            Run your garage, parts shop, or mobile service — all on Mercoto.
          </p>
          <p className="fb-hero-enter fb-hero-enter--3 mt-6 hidden text-lg leading-relaxed text-slate-500 lg:block">
            The partner platform for Sri Lankan garages, parts stores, and mobile mechanics —
            everything you need to run and grow in one place.
          </p>

          <BusinessHeroMobileShowcase />

          <div className="fb-hero-enter fb-hero-enter--4 mt-6 hidden flex-wrap justify-center gap-2 lg:flex lg:justify-start">
            {HERO_FEATURE_CHIPS.map((chip) => (
              <a
                key={chip}
                href="#platform"
                className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-600 transition-colors hover:border-violet-300 hover:text-violet-600"
              >
                {chip}
              </a>
            ))}
          </div>

          <div className="fb-hero-enter fb-hero-enter--5 mt-8 flex flex-col gap-3 sm:mt-10 sm:flex-row sm:justify-center lg:justify-start">
            <Link
              to={businessGetStartedPath()}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-violet-600 px-8 py-3.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/15 transition-colors hover:bg-violet-500"
            >
              Get started free
              <ChevronRight className="h-4 w-4" />
            </Link>
            <a
              href="#steps"
              className="hidden items-center justify-center rounded-full border border-slate-200 px-8 py-3.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 sm:inline-flex"
            >
              See how easy it is
            </a>
          </div>
        </div>

        <BusinessHeroPreview />
      </div>

      <div className="mx-auto mt-10 grid max-w-[90rem] grid-cols-2 gap-3 sm:mt-16 sm:gap-6 lg:grid-cols-4 lg:justify-items-center lg:gap-6 lg:text-center">
        {HERO_STATS.map((s, index) => (
          <div
            key={s.label}
            className={`fb-hero-stat fb-hero-enter rounded-2xl border border-violet-100/80 bg-white/90 px-3 py-4 text-center shadow-sm shadow-violet-600/5 backdrop-blur-sm sm:rounded-none sm:border-0 sm:bg-transparent sm:px-0 sm:py-0 sm:shadow-none sm:backdrop-blur-none lg:text-center`}
            style={{ '--fb-hero-stat-delay': `${0.35 + index * 0.08}s` } as CSSProperties}
          >
            <p className="text-2xl font-extrabold tracking-tight text-violet-600 sm:text-4xl lg:text-5xl">
              {s.value}
            </p>
            <p className="mt-1 text-[0.6875rem] font-medium leading-snug text-slate-500 sm:mt-2 sm:text-sm lg:text-base">
              {s.label}
            </p>
          </div>
        ))}
      </div>
    </section>
  )
}

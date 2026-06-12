import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/client'
import type { BusinessSummary } from '../api/client'
import { AppointmentCounter } from '../components/home/AppointmentCounter'
import { BusinessCarousel } from '../components/home/BusinessCarousel'
import { CategoryMarquee } from '../components/home/CategoryMarquee'
import { OffersSection } from '../components/home/OffersSection'
import { ReviewsSection } from '../components/home/ReviewsSection'
import { SearchBar } from '../components/home/SearchBar'
import { SparePartsSection } from '../components/home/SparePartsSection'
import { Footer } from '../components/layout/Footer'
import { Header } from '../components/layout/Header'
import { RECOMMENDED_BUSINESSES } from '../data/home'

const FALLBACK: BusinessSummary[] = RECOMMENDED_BUSINESSES.map((b) => ({ ...b }))

export function HomePage() {
  const [businesses, setBusinesses] = useState<BusinessSummary[]>(FALLBACK)
  const [apiStatus, setApiStatus] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const [health, recommended] = await Promise.all([
          api.health(),
          api.businesses.recommended(),
        ])
        if (!cancelled) {
          setApiStatus(health.status)
          if (recommended.length > 0) setBusinesses(recommended)
        }
      } catch {
        if (!cancelled) setApiStatus('offline')
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div className="home-page liquid-page relative flex min-h-screen flex-col">
      <div className="home-page-ambience pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        <span className="home-page-blob home-page-blob--hero" />
        <span className="home-page-blob home-page-blob--mid-left" />
        <span className="home-page-blob home-page-blob--mid-right" />
        <span className="home-page-blob home-page-blob--bottom" />
      </div>
      <div className="home-top relative z-10">
        <Header overlay />
        <section className="relative pb-3 pt-6 sm:pb-4 sm:pt-10 lg:pt-14">
          <div className="relative mx-auto max-w-7xl px-3 text-center sm:px-6 lg:px-8">
            <h1 className="home-hero-title mb-4 text-3xl font-extrabold leading-tight tracking-tight text-brand-black sm:mb-6 sm:text-4xl lg:text-[2.75rem]">
            Book your vehicle care
          </h1>
            <AppointmentCounter />
            <SearchBar />
            <CategoryMarquee />
            {apiStatus && (
              <p className="sr-only" aria-live="polite">
                API status: {apiStatus}
              </p>
            )}
          </div>
        </section>
      </div>

      <main className="home-main relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 bg-white px-3 pb-12 sm:gap-14 sm:px-6 sm:pb-16 lg:px-8">
        <OffersSection />
        <SparePartsSection />
        <BusinessCarousel
          businesses={businesses}
          title="Book again"
          showRebook
        />
        <BusinessCarousel businesses={businesses} title="" href="/search" />
        <ReviewsSection />
        <section>
          <h2 className="home-section-title mb-3 text-lg font-bold tracking-tight text-brand-black sm:mb-5 sm:text-2xl">
            Browse by city
          </h2>
          <div className="flex flex-wrap gap-2">
            {['Colombo', 'Gampaha', 'Negombo', 'Battaramulla', 'Kandy'].map((city) => (
              <Link
                key={city}
                to={`/search?location=${encodeURIComponent(city)}`}
                className="city-pill glass glass-elevated rounded-full px-3 py-1.5 text-xs font-medium text-brand-black transition-colors hover:text-brand-primary sm:px-5 sm:py-2 sm:text-sm"
              >
                {city}
              </Link>
            ))}
          </div>
        </section>
      </main>

      <div className="home-page-footer relative z-10">
        <Footer />
      </div>
    </div>
  )
}

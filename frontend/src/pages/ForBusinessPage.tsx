import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, ChevronDown, ChevronRight } from 'lucide-react'
import { BusinessFeatureCard } from '../components/for-business/BusinessFeatureCard'
import { BusinessLandingCover } from '../components/for-business/BusinessLandingCover'
import { BusinessLandingHero } from '../components/for-business/BusinessLandingHero'
import { BusinessLandingMobileNav } from '../components/for-business/BusinessLandingMobileNav'
import { BusinessLandingNav } from '../components/for-business/BusinessLandingNav'
import { BusinessRegistrationSteps } from '../components/for-business/BusinessRegistrationSteps'
import { BusinessSuitedGrid } from '../components/for-business/BusinessSuitedGrid'
import { Footer } from '../components/layout/Footer'
import {
  FAQ_ITEMS,
  MARKETPLACE_STATS,
  PLATFORM_FEATURES,
  PRICING_PLANS,
  SUITED_FOR_BUSINESSES,
} from '../data/forBusinessContent'

function FaqItem({ question, answer }: { question: string; answer: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div
      className={`overflow-hidden rounded-2xl border bg-white transition-shadow ${
        open ? 'border-violet-200 shadow-md shadow-violet-600/5' : 'border-slate-100'
      }`}
    >
      <button
        type="button"
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="text-sm font-semibold text-slate-900">{question}</span>
        <ChevronDown
          className={`h-5 w-5 shrink-0 text-violet-600 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>
      {open && (
        <p className="border-t border-slate-100 px-5 pb-4 text-sm leading-relaxed text-slate-500">
          {answer}
        </p>
      )}
    </div>
  )
}

export function ForBusinessPage() {
  return (
    <div className="min-h-screen bg-white pb-[calc(4.5rem+env(safe-area-inset-bottom,0px))] text-slate-900 md:pb-0">
      <BusinessLandingCover>
        <BusinessLandingNav />
        <BusinessLandingHero />
      </BusinessLandingCover>

      {/* Platform features */}
      <section id="platform" className="bg-slate-50 px-3 py-24 sm:px-5 lg:px-6 xl:px-8">
        <div className="mx-auto max-w-[90rem]">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wide text-violet-600">
              Platform
            </p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Everything to run your automotive business
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-3 sm:mt-14 sm:gap-4 md:grid-cols-3 md:gap-5 lg:gap-6 xl:gap-8">
            {PLATFORM_FEATURES.map((feature) => (
              <BusinessFeatureCard key={feature.id} feature={feature} />
            ))}
          </div>
        </div>
      </section>

      <BusinessRegistrationSteps />

      {/* Who it's for */}
      <section id="industries" className="relative overflow-hidden bg-white px-3 py-24 sm:px-5 lg:px-6 xl:px-8">
        <div
          className="pointer-events-none absolute bottom-0 left-0 h-72 w-72 rounded-full bg-violet-200/30 blur-3xl"
          aria-hidden
        />
        <div className="relative mx-auto max-w-[90rem]">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wide text-violet-600">
              Who it&apos;s for
            </p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Built for businesses just like yours
            </h2>
          </div>
          <BusinessSuitedGrid items={SUITED_FOR_BUSINESSES} />
        </div>
      </section>

      {/* Marketplace */}
      <section id="marketplace" className="bg-slate-50 px-3 py-20 sm:px-5 sm:py-24 lg:px-6 xl:px-8">
        <div className="mx-auto max-w-[90rem]">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-violet-600 via-violet-700 to-violet-900 px-5 py-10 text-center shadow-xl shadow-violet-900/20 sm:px-10 sm:py-14">
            <div
              className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl"
              aria-hidden
            />
            <div
              className="pointer-events-none absolute -bottom-20 -left-10 h-48 w-48 rounded-full bg-violet-400/20 blur-2xl"
              aria-hidden
            />

            <p className="relative text-xs font-semibold uppercase tracking-widest text-violet-200">
              Marketplace
            </p>
            <h2 className="relative mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-3xl lg:text-4xl">
              Get found by vehicle owners
            </h2>
            <p className="relative mx-auto mt-3 max-w-md text-sm text-violet-100 sm:text-base">
              One Mercoto listing — book, sell parts, collect reviews.
            </p>

            <div className="relative mx-auto mt-8 grid max-w-xl grid-cols-3 gap-2 sm:mt-10 sm:gap-4">
              {MARKETPLACE_STATS.map((s) => (
                <div
                  key={s.label}
                  className="rounded-2xl border border-white/15 bg-white/10 px-2 py-4 backdrop-blur-sm sm:px-4 sm:py-5"
                >
                  <p className="text-xl font-extrabold tracking-tight text-white sm:text-2xl lg:text-3xl">
                    {s.value}
                  </p>
                  <p className="mt-1 text-[0.65rem] font-semibold leading-tight text-violet-100 sm:text-xs">
                    {s.label}
                  </p>
                </div>
              ))}
            </div>

            <Link
              to="/for-business/signup"
              className="relative mt-8 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-violet-900 shadow-lg transition-colors hover:bg-violet-50 sm:mt-10"
            >
              List on Marketplace
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="bg-white px-3 py-24 sm:px-5 lg:px-6 xl:px-8">
        <div className="mx-auto max-w-[90rem]">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wide text-violet-600">Pricing</p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Simple plans that grow with you
            </h2>
          </div>

          <div className="mx-auto mt-10 grid max-w-5xl gap-6 sm:mt-14 sm:grid-cols-2">
            {PRICING_PLANS.map((plan) => (
              <article
                key={plan.id}
                className={`rounded-2xl border bg-white p-8 ${
                  plan.highlighted
                    ? 'border-violet-200 shadow-lg shadow-violet-600/10'
                    : 'border-slate-100'
                }`}
              >
                {plan.highlighted && (
                  <span className="mb-4 inline-block rounded-full bg-violet-50 px-2.5 py-0.5 text-xs font-bold uppercase text-violet-600">
                    Popular
                  </span>
                )}
                <h3 className="text-lg font-bold text-slate-900">{plan.name}</h3>
                <p
                  className={`mt-2 text-3xl font-extrabold tracking-tight ${
                    plan.highlighted ? 'text-violet-600' : 'text-slate-900'
                  }`}
                >
                  {plan.price}
                </p>
                <p className="text-sm text-slate-500">{plan.period}</p>
                <p className="mt-3 text-sm text-slate-500">{plan.description}</p>
                <ul className="mt-6 space-y-2.5">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-slate-600">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-violet-600" strokeWidth={2.5} />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  to={plan.to}
                  className={`mt-8 inline-flex w-full justify-center rounded-full px-6 py-3 text-sm font-semibold transition-colors ${
                    plan.highlighted
                      ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/15 hover:bg-violet-500'
                      : 'border border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {plan.cta}
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="bg-slate-50 px-3 py-24 sm:px-5 lg:px-6 xl:px-8">
        <div className="mx-auto max-w-3xl">
          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-wide text-violet-600">FAQ</p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
              Questions from partners
            </h2>
          </div>
          <div className="mt-10 space-y-3">
            {FAQ_ITEMS.map((item) => (
              <FaqItem key={item.q} question={item.q} answer={item.a} />
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="bg-white px-3 py-24 sm:px-5 lg:px-6 xl:px-8">
        <div className="mx-auto max-w-[90rem]">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-violet-900 to-violet-800 px-6 py-16 text-center shadow-xl shadow-violet-900/20 sm:px-12 sm:py-20">
            <div
              className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-violet-500/30 blur-3xl"
              aria-hidden
            />
            <div className="relative">
              <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                Ready to grow your business?
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-violet-100">
                Join Mercoto partners across Sri Lanka — set up your profile in minutes.
              </p>
              <Link
                to="/for-business/signup"
                className="mt-8 inline-flex items-center justify-center gap-2 rounded-full bg-white px-8 py-3.5 text-sm font-semibold text-violet-900 shadow-lg shadow-black/10 transition-colors hover:bg-violet-50"
              >
                Get started now
                <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
      <BusinessLandingMobileNav />
    </div>
  )
}

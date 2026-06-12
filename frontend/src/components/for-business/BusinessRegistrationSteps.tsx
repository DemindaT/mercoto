import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Clock, Sparkles, UserPlus, Building2, Rocket, Check } from 'lucide-react'
import { REGISTRATION_HIGHLIGHT, REGISTRATION_STEPS } from '../../data/forBusinessContent'
import { BusinessSlideStartCta } from './BusinessSlideStartCta'

const STEP_ICONS = [UserPlus, Building2, Rocket] as const

const FOOTER_PERKS = ['Free to start', 'No card required', 'Go live same day'] as const

export function BusinessRegistrationSteps() {
  const sectionRef = useRef<HTMLElement>(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setInView(true)
          observer.disconnect()
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <section
      ref={sectionRef}
      id="steps"
      className={`relative px-3 py-20 sm:px-5 sm:py-28 lg:px-6 xl:px-8 ${inView ? 'fb-steps-visible' : ''}`}
    >
      <div
        className="pointer-events-none absolute inset-x-0 top-1/2 h-64 -translate-y-1/2 bg-violet-300/20 blur-3xl"
        aria-hidden
      />

      <div className="relative mx-auto w-full max-w-[90rem]">
        <div className="fb-steps-glow-shell overflow-hidden rounded-3xl border border-violet-200 bg-gradient-to-br from-violet-600 via-violet-600 to-violet-700 p-1 shadow-2xl shadow-violet-600/25">
          <div className="relative overflow-hidden rounded-[1.35rem] bg-white px-6 py-10 sm:px-10 sm:py-14">
            <div
              className="pointer-events-none absolute -left-20 top-10 h-48 w-48 rounded-full bg-violet-200/40 blur-3xl"
              aria-hidden
            />
            <div
              className="pointer-events-none absolute -right-16 bottom-20 h-56 w-56 rounded-full bg-violet-100/60 blur-3xl"
              aria-hidden
            />

            <div className="relative flex flex-col items-center text-center">
              <span className="fb-steps-badge inline-flex items-center gap-2 rounded-full bg-violet-600 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-violet-600/30">
                <Sparkles className="h-3.5 w-3.5 fb-steps-sparkle" aria-hidden />
                Easy onboarding
              </span>

              <div className="fb-steps-headline relative mt-8 flex items-end justify-center gap-3">
                <span
                  className="fb-steps-number text-[5rem] font-extrabold leading-none tracking-tighter text-violet-600 sm:text-[6.5rem]"
                  aria-hidden
                >
                  {REGISTRATION_HIGHLIGHT.stepsCount}
                </span>
                <div className="mb-3 text-left sm:mb-4">
                  <p className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                    simple steps
                  </p>
                  <p className="fb-steps-gradient-text text-lg font-semibold">to register</p>
                </div>
              </div>

              <div className="fb-steps-time mt-6 inline-flex items-center gap-2 rounded-full border border-violet-200 bg-violet-50 px-4 py-2 text-sm font-semibold text-violet-700 shadow-sm">
                <Clock className="h-4 w-4 text-violet-600 fb-steps-clock-tick" aria-hidden />
                Done in {REGISTRATION_HIGHLIGHT.totalTime}
              </div>
            </div>

            <ol className="relative mt-14 grid gap-6 sm:gap-8 lg:grid-cols-3 lg:gap-5">
              <div
                className="fb-steps-connector pointer-events-none absolute left-[16.666%] right-[16.666%] top-[4.5rem] hidden h-0.5 lg:block"
                aria-hidden
              />
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="fb-steps-connector-dot pointer-events-none absolute top-[4.25rem] hidden h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-violet-500 shadow-[0_0_12px_rgba(139,92,246,0.8)] lg:block"
                  style={{
                    left: `${16.666 + i * 33.333}%`,
                    animationDelay: `${i * 0.35}s`,
                  }}
                  aria-hidden
                />
              ))}

              {REGISTRATION_STEPS.map((item, index) => {
                const Icon = STEP_ICONS[index] ?? UserPlus
                const stepDelay = 0.18 + index * 0.16
                return (
                  <li
                    key={item.step}
                    className="fb-steps-card group relative"
                    style={{ '--fb-step-delay': `${stepDelay}s` } as CSSProperties}
                  >
                    <div className="fb-steps-panel flex flex-col items-center rounded-2xl border border-slate-100 bg-gradient-to-b from-white to-violet-50/30 px-5 py-8 text-center shadow-sm transition-[transform,box-shadow,border-color] duration-300 group-hover:-translate-y-1 group-hover:border-violet-200 group-hover:shadow-lg group-hover:shadow-violet-600/10">
                      <div className="fb-steps-icon-float relative mb-1">
                        <div className="fb-steps-icon relative z-10 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-violet-700 text-white shadow-xl shadow-violet-600/35">
                          <span className="fb-steps-step-badge absolute -right-1 -top-1 flex h-7 w-7 items-center justify-center rounded-full bg-white text-xs font-extrabold text-violet-600 shadow-md ring-2 ring-violet-100">
                            {item.step}
                          </span>
                          <Icon className="fb-steps-icon-glyph h-8 w-8" strokeWidth={1.75} aria-hidden />
                        </div>
                      </div>

                      <span className="fb-steps-pill mt-5 inline-block rounded-full bg-violet-100/80 px-3 py-1 text-[0.6875rem] font-bold uppercase tracking-wide text-violet-700">
                        Step {item.step} · {item.time}
                      </span>
                      <h3 className="fb-steps-title mt-3 text-lg font-bold text-slate-900">
                        {item.title}
                      </h3>
                    </div>
                  </li>
                )
              })}
            </ol>

            <div className="fb-steps-footer relative mt-12 overflow-hidden rounded-2xl border border-violet-200/80 bg-gradient-to-b from-violet-50/90 to-white px-6 py-10 sm:px-10 sm:py-12">
              <div
                className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violet-300 to-transparent"
                aria-hidden
              />

              <p className="text-center text-lg font-bold text-slate-900">
                {REGISTRATION_HIGHLIGHT.tagline}
              </p>

              <div className="mt-8 flex justify-center">
                <BusinessSlideStartCta to="/for-business/signup" />
              </div>

              <ul className="fb-steps-perks mt-8 flex flex-wrap items-center justify-center gap-2 sm:gap-3">
                {FOOTER_PERKS.map((perk) => (
                  <li
                    key={perk}
                    className="inline-flex items-center gap-1.5 rounded-full border border-violet-100 bg-white/90 px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-sm"
                  >
                    <Check className="h-3.5 w-3.5 text-violet-600" strokeWidth={2.5} aria-hidden />
                    {perk}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

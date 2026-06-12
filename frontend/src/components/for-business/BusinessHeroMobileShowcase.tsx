import { useEffect, useState } from 'react'
import { Calendar, TrendingUp } from 'lucide-react'
import { HERO_BOOKING_SLOTS } from '../../data/forBusinessContent'

export function BusinessHeroMobileShowcase() {
  const [slotIndex, setSlotIndex] = useState(0)

  useEffect(() => {
    const id = window.setInterval(
      () => setSlotIndex((i) => (i + 1) % HERO_BOOKING_SLOTS.length),
      2600,
    )
    return () => window.clearInterval(id)
  }, [])

  return (
    <div className="relative mx-auto mt-8 w-full max-w-sm lg:hidden" aria-hidden>
      <div className="relative overflow-hidden rounded-3xl border border-violet-100/60 bg-white/80 p-4 shadow-lg shadow-violet-600/8 backdrop-blur-sm">
        <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-violet-200/35 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-10 -left-8 h-24 w-24 rounded-full bg-violet-300/25 blur-2xl" />

        <div className="relative flex items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-violet-600 to-violet-500 px-3 py-2.5 text-white">
          <div className="min-w-0 text-left">
            <p className="truncate text-xs font-semibold">Colombo Auto Care</p>
            <p className="text-[0.625rem] text-violet-100">Business dashboard</p>
          </div>
          <span className="rounded-full bg-white/20 px-2.5 py-1 text-[0.625rem] font-bold tracking-wide">
            LIVE
          </span>
        </div>

        <div className="relative mt-3 grid grid-cols-2 gap-2">
          <div className="rounded-xl border border-violet-100 bg-violet-50 px-2.5 py-2.5 text-left">
            <p className="text-[0.625rem] font-semibold uppercase tracking-wide text-violet-600">
              Bookings today
            </p>
            <p className="mt-1 text-xl font-extrabold tracking-tight text-violet-700">24</p>
          </div>
          <div className="rounded-xl border border-emerald-100 bg-emerald-50 px-2.5 py-2.5 text-left">
            <p className="text-[0.625rem] font-semibold uppercase tracking-wide text-emerald-600">
              Profile reach
            </p>
            <p className="mt-1 flex items-center gap-1 text-xl font-extrabold tracking-tight text-emerald-700">
              +26% <TrendingUp className="h-3.5 w-3.5" strokeWidth={2.25} aria-hidden />
            </p>
          </div>
        </div>

        <p
          key={slotIndex}
          className="fb-hero-slot-line relative mt-3 flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white px-2.5 py-2.5 text-[0.6875rem] font-semibold text-slate-700"
        >
          <Calendar className="h-3.5 w-3.5 shrink-0 text-violet-600" aria-hidden />
          {HERO_BOOKING_SLOTS[slotIndex]}
        </p>
      </div>
    </div>
  )
}

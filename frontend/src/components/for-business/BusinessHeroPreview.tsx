import { useEffect, useState } from 'react'
import { Calendar, Store } from 'lucide-react'
import { HERO_BOOKING_SLOTS } from '../../data/forBusinessContent'

export function BusinessHeroPreview() {
  const [slotIndex, setSlotIndex] = useState(0)

  useEffect(() => {
    const id = window.setInterval(
      () => setSlotIndex((i) => (i + 1) % HERO_BOOKING_SLOTS.length),
      2800,
    )
    return () => window.clearInterval(id)
  }, [])

  return (
    <div
      className="relative mx-auto hidden min-h-[360px] w-full max-w-lg lg:block lg:max-w-xl"
      aria-hidden
    >
      <div className="absolute right-0 top-0 z-20 w-[32%] min-w-[6.75rem] max-w-[9.5rem] rounded-2xl border border-slate-100 bg-white p-3.5 shadow-lg shadow-violet-600/10 sm:right-1 sm:w-[34%] sm:p-4">
        <span className="inline-block h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]" />
        <span className="ml-1.5 text-[0.625rem] leading-tight text-slate-500 sm:text-[0.6875rem]">
          Today&apos;s bookings
        </span>
        <p className="mt-1 text-2xl font-extrabold text-violet-600 sm:text-3xl">24</p>
      </div>

      <div className="absolute left-0 top-[20%] z-10 w-[68%] max-w-[17.5rem] rounded-2xl border border-slate-100 bg-white p-5 shadow-lg shadow-violet-600/15 sm:w-[72%] sm:max-w-[19rem]">
        <div className="mb-4 flex items-center gap-2">
          <Store className="h-5 w-5 text-violet-600" strokeWidth={2} />
          <span className="text-sm font-bold text-slate-900">Colombo Auto Care</span>
        </div>
        <div className="flex flex-col gap-2">
          {HERO_BOOKING_SLOTS.map((slot, i) => (
            <div
              key={slot}
              className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs transition-all ${
                i === slotIndex
                  ? 'bg-violet-50 text-violet-700 translate-x-1'
                  : 'bg-slate-50 text-slate-500'
              }`}
            >
              <Calendar className="h-3.5 w-3.5 shrink-0 opacity-70" />
              {slot}
            </div>
          ))}
        </div>
        <span className="mt-4 inline-block rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-bold text-white">
          + New booking
        </span>
      </div>

      <span className="absolute bottom-[6%] right-0 z-20 rounded-full bg-violet-600 px-3.5 py-1.5 text-[0.6875rem] font-bold text-white shadow-lg shadow-violet-600/25">
        Live on Mercoto
      </span>
    </div>
  )
}

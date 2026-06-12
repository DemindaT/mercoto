import type { ReactNode } from 'react'

type Props = {
  children: ReactNode
}

/** Shared header + hero surface — one background, no seam */
export function BusinessLandingCover({ children }: Props) {
  return (
    <div className="fb-landing-cover relative isolate overflow-hidden bg-white">
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden>
        <div className="fb-hero-blob fb-hero-blob--a absolute -top-32 left-1/2 h-[32rem] w-[32rem] -translate-x-1/3 rounded-full bg-violet-200/45 blur-3xl sm:h-[36rem] sm:w-[36rem]" />
        <div className="fb-hero-blob fb-hero-blob--b absolute -right-12 top-0 h-72 w-72 rounded-full bg-violet-100/55 blur-3xl" />
        <div className="fb-hero-blob fb-hero-blob--c absolute bottom-0 left-0 h-56 w-56 rounded-full bg-violet-300/20 blur-3xl lg:hidden" />
      </div>
      <div className="relative z-10">{children}</div>
    </div>
  )
}

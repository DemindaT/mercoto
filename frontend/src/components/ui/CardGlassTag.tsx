import type { ReactNode } from 'react'

type Props = {
  children: ReactNode
  className?: string
}

/** Fresha-style frosted pill tag on card images (Featured, offers, etc.) */
export function CardGlassTag({ children, className = '' }: Props) {
  return (
    <span
      className={`glass-tag absolute left-2 top-2 z-[1] inline-flex items-center rounded-full px-2 py-1 text-[10px] leading-none text-brand-black sm:left-3 sm:top-3 sm:px-3 sm:py-1.5 sm:text-xs ${className}`}
    >
      {children}
    </span>
  )
}

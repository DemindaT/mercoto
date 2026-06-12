import type { ReactNode } from 'react'
import { Header } from '../layout/Header'
import { Footer } from '../layout/Footer'

type Props = {
  children: ReactNode
  /** Hide default site header for admin full-bleed */
  minimal?: boolean
}

export function SellPartsLayout({ children, minimal }: Props) {
  if (minimal) {
    return <div className="sell-parts-page flex min-h-screen flex-col">{children}</div>
  }

  return (
    <div className="sell-parts-page flex min-h-screen flex-col">
      <Header />
      <div className="sell-parts-page__inner flex-1">{children}</div>
      <Footer />
    </div>
  )
}

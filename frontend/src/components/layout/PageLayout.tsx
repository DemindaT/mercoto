import type { ReactNode } from 'react'
import { Header } from './Header'
import { Footer } from './Footer'

type Props = {
  children: ReactNode
  hero?: boolean
  hideFooter?: boolean
}

export function PageLayout({ children, hero = false, hideFooter = false }: Props) {
  return (
    <div className="liquid-page flex min-h-screen min-w-0 flex-col">
      <Header overlay={hero} />
      <div className="min-w-0 flex-1">{children}</div>
      {!hideFooter && <Footer />}
    </div>
  )
}

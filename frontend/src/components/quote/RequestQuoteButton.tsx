import type { ReactNode } from 'react'
import { useQuoteNavigation } from '../../hooks/useQuoteNavigation'

type Props = {
  businessId: string
  className?: string
  children: ReactNode
}

export function RequestQuoteButton({ businessId, className, children }: Props) {
  const goToQuote = useQuoteNavigation()

  return (
    <button type="button" className={className} onClick={() => goToQuote(businessId)}>
      {children}
    </button>
  )
}

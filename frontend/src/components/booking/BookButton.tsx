import type { ReactNode } from 'react'
import { useBookNavigation } from '../../hooks/useBookNavigation'

type Props = {
  businessId: string
  serviceId?: string
  className?: string
  children: ReactNode
}

export function BookButton({ businessId, serviceId, className, children }: Props) {
  const goToBook = useBookNavigation()

  return (
    <button
      type="button"
      className={className}
      onClick={() => goToBook(businessId, serviceId)}
    >
      {children}
    </button>
  )
}

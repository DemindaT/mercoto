import { Link } from 'react-router-dom'

type Props = {
  to: string
  label?: string
  className?: string
}

/** Consistent back navigation above page titles */
export function BackLink({ to, label = 'Back', className = '' }: Props) {
  return (
    <Link
      to={to}
      className={`mb-3 inline-flex items-center text-sm font-semibold text-brand-primary hover:underline ${className}`}
    >
      ← {label}
    </Link>
  )
}

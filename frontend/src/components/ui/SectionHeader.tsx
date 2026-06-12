import { Link } from 'react-router-dom'

type Props = {
  title: string
  subtitle?: string
  href?: string
  linkLabel?: string
}

export function SectionHeader({ title, subtitle, href, linkLabel = 'View all' }: Props) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-brand-black sm:text-3xl">{title}</h2>
        {subtitle && <p className="mt-1.5 text-sm text-brand-gray-500 sm:text-base">{subtitle}</p>}
      </div>
      {href && (
        <Link
          to={href}
          className="shrink-0 text-sm font-semibold text-brand-primary hover:text-brand-accent"
        >
          {linkLabel} →
        </Link>
      )}
    </div>
  )
}

import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'

type Props = {
  to: string
  title: string
  description: string
  icon: ReactNode
  step: number
}

export function PathCard({ to, title, description, icon, step }: Props) {
  return (
    <Link
      to={to}
      className="group flex gap-4 rounded-2xl border border-brand-gray-200 bg-white p-5 shadow-[var(--shadow-elevated)] transition-all hover:border-brand-primary/30 hover:shadow-[var(--shadow-search)]"
    >
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-primary/10 text-brand-primary">
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold text-brand-gray-500">Path {step}</p>
        <h3 className="mt-0.5 text-lg font-bold text-brand-black group-hover:text-brand-primary">
          {title}
        </h3>
        <p className="mt-1 text-sm text-brand-gray-600">{description}</p>
      </div>
      <span className="shrink-0 self-center text-brand-gray-400 group-hover:text-brand-primary">
        →
      </span>
    </Link>
  )
}

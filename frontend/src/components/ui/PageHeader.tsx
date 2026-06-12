import type { ReactNode } from 'react'
import { BackLink } from './BackLink'

type Props = {
  title: string
  subtitle?: string
  action?: ReactNode
  backTo?: string
  backLabel?: string
}

export function PageHeader({ title, subtitle, action, backTo, backLabel }: Props) {
  return (
    <div className="mb-5">
      {backTo && <BackLink to={backTo} label={backLabel} />}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="page-title">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-brand-gray-500">{subtitle}</p>}
        </div>
        {action}
      </div>
    </div>
  )
}

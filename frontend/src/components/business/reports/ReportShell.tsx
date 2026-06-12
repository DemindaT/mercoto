import type { ReactNode } from 'react'
import '../../../business/business-reports.css'

type Props = {
  children: ReactNode
}

export function ReportShell({ children }: Props) {
  return (
    <div className="biz-reports">
      <div className="biz-reports__mesh" aria-hidden />
      <div className="biz-reports__inner">{children}</div>
    </div>
  )
}

import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { BUSINESS_DASHBOARD_PATH } from '../../../data/business'

type Props = {
  title: string
  description: string
}

export function ReportDetailHeader({ title, description }: Props) {
  return (
    <header className="biz-reports__head biz-reports__head--detail">
      <div>
        <Link to={`${BUSINESS_DASHBOARD_PATH}/reports`} className="biz-reports__back">
          <ArrowLeft className="h-4 w-4" aria-hidden />
          All reports
        </Link>
        <h1 className="biz-reports__title">{title}</h1>
        <p className="biz-reports__desc">{description}</p>
      </div>
    </header>
  )
}

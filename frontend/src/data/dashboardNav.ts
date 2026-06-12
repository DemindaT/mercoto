import type { ComponentType } from 'react'
import { CalendarMenuIcon, CarIcon } from '../components/icons'

export type DashboardNavItem = {
  label: string
  path: string
  description?: string
  Icon: ComponentType<{ className?: string }>
}

/** Service shortcuts in profile menu (Messages lives under Account) */
export const DASHBOARD_NAV_ITEMS: DashboardNavItem[] = [
  {
    label: 'Comparison',
    path: '/compare',
    description: 'Side-by-side garage checklist',
    Icon: CalendarMenuIcon,
  },
  {
    label: 'Custom quotation',
    path: '/quote/new',
    description: 'Photos, bids, and formal quotes',
    Icon: CarIcon,
  },
]

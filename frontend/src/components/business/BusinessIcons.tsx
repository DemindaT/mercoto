import {
  BarChart3,
  CalendarDays,
  ClipboardList,
  FileText,
  Home,
  LayoutGrid,
  Settings,
  Store,
  User,
  UserCog,
  Users,
  Wrench,
  type LucideIcon,
} from 'lucide-react'
import type { BusinessNavIconName } from '../../data/business'

const ICONS: Record<BusinessNavIconName, LucideIcon> = {
  home: Home,
  quotes: FileText,
  jobs: Wrench,
  calendar: CalendarDays,
  catalog: LayoutGrid,
  clients: Users,
  reports: BarChart3,
  appointments: ClipboardList,
  stores: Store,
  members: UserCog,
  account: User,
  settings: Settings,
}

type Props = {
  name: BusinessNavIconName
  className?: string
}

export function BusinessNavIcon({ name, className = 'h-5 w-5' }: Props) {
  const Icon = ICONS[name]
  return <Icon className={className} strokeWidth={1.75} aria-hidden />
}

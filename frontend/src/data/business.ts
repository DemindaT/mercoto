/** Partner workspace — nav, demo data, helpers */

export const BUSINESS_DASHBOARD_PATH = '/business/dashboard'

export type BusinessNavIconName =
  | 'home'
  | 'quotes'
  | 'jobs'
  | 'calendar'
  | 'catalog'
  | 'clients'
  | 'reports'
  | 'appointments'
  | 'stores'
  | 'members'
  | 'account'
  | 'settings'

export type BusinessNavChild = {
  path: string
  label: string
}

export type BusinessNavItem = {
  id: string
  label: string
  /** Shorter label for mobile bottom nav */
  shortLabel?: string
  path: string
  icon: BusinessNavIconName
  children?: BusinessNavChild[]
}

export const BUSINESS_NAV: BusinessNavItem[] = [
  { id: 'home', label: 'Overview', shortLabel: 'Home', path: BUSINESS_DASHBOARD_PATH, icon: 'home' },
  {
    id: 'appointments',
    label: 'Appointments',
    shortLabel: 'Appts',
    path: `${BUSINESS_DASHBOARD_PATH}/appointments`,
    icon: 'appointments',
  },
  {
    id: 'calendar',
    label: 'Calendar',
    shortLabel: 'Calendar',
    path: `${BUSINESS_DASHBOARD_PATH}/calendar`,
    icon: 'calendar',
  },
  {
    id: 'quotes',
    label: 'Quotes',
    shortLabel: 'Quotes',
    path: `${BUSINESS_DASHBOARD_PATH}/quotes`,
    icon: 'quotes',
  },
  {
    id: 'jobs',
    label: 'Job cards',
    shortLabel: 'Jobs',
    path: `${BUSINESS_DASHBOARD_PATH}/jobs`,
    icon: 'jobs',
  },
  {
    id: 'catalog',
    label: 'Catalog',
    shortLabel: 'Catalog',
    path: `${BUSINESS_DASHBOARD_PATH}/catalog`,
    icon: 'catalog',
  },
  {
    id: 'clients',
    label: 'Clients',
    shortLabel: 'Clients',
    path: `${BUSINESS_DASHBOARD_PATH}/clients`,
    icon: 'clients',
  },
  {
    id: 'reports',
    label: 'Reports',
    shortLabel: 'Reports',
    path: `${BUSINESS_DASHBOARD_PATH}/reports`,
    icon: 'reports',
  },
  {
    id: 'stores',
    label: 'Stores',
    shortLabel: 'Stores',
    path: `${BUSINESS_DASHBOARD_PATH}/stores`,
    icon: 'stores',
  },
  {
    id: 'members',
    label: 'Members',
    shortLabel: 'Team',
    path: `${BUSINESS_DASHBOARD_PATH}/members`,
    icon: 'members',
  },
  {
    id: 'account',
    label: 'Your profile',
    shortLabel: 'Profile',
    path: `${BUSINESS_DASHBOARD_PATH}/account`,
    icon: 'account',
  },
  {
    id: 'settings',
    label: 'Settings',
    path: `${BUSINESS_DASHBOARD_PATH}/settings`,
    icon: 'settings',
  },
]

export type ServiceCategory = {
  id: string
  label: string
}

export const DEFAULT_SERVICE_CATEGORIES: ServiceCategory[] = [
  { id: 'mechanic', label: 'Mechanic' },
  { id: 'detailing', label: 'Detailing' },
  { id: 'tyres', label: 'Tyres' },
  { id: 'electrical', label: 'Electrical' },
]

/** Default catalog categories — prefer `serviceCategories` from BusinessContext when editable. */
export const SERVICE_CATEGORIES = DEFAULT_SERVICE_CATEGORIES

export type ServiceCategoryId = string

export function slugifyServiceCategoryLabel(label: string): string {
  const slug = label
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  return slug || 'category'
}

export type BusinessWorkspaceProfile = {
  id: string
  name: string
  addressLine: string
  address?: string
  city?: string
  district?: string
  phone: string
  logoUrl?: string
  serviceBayCount: number
}

export type BusinessService = {
  id: string
  name: string
  durationMin: number
  category: ServiceCategoryId
  /** Optional bullet points describing what the service covers */
  includes?: string[]
  /** Optional menu price range — omit both when price should not be shown. */
  priceMin?: number
  priceMax?: number
}

export type ServicePriceType = 'none' | 'fixed' | 'range'

const SERVICE_CATEGORY_COLOR_PALETTE = [
  '#38bdf8',
  '#a78bfa',
  '#fbbf24',
  '#34d399',
  '#f472b6',
  '#fb923c',
  '#818cf8',
  '#2dd4bf',
]

export const SERVICE_CATEGORY_COLORS: Record<string, string> = {
  mechanic: '#38bdf8',
  detailing: '#a78bfa',
  tyres: '#fbbf24',
  electrical: '#34d399',
}

export function serviceCategoryColor(categoryId: string): string {
  const preset = SERVICE_CATEGORY_COLORS[categoryId]
  if (preset) return preset
  let hash = 0
  for (let i = 0; i < categoryId.length; i += 1) {
    hash = categoryId.charCodeAt(i) + ((hash << 5) - hash)
  }
  return SERVICE_CATEGORY_COLOR_PALETTE[Math.abs(hash) % SERVICE_CATEGORY_COLOR_PALETTE.length]
}

export const SERVICE_DURATION_PRESETS: { label: string; minutes: number }[] = [
  { label: '15 min', minutes: 15 },
  { label: '30 min', minutes: 30 },
  { label: '45 min', minutes: 45 },
  { label: '1 hr', minutes: 60 },
  { label: '1 hr, 30 min', minutes: 90 },
  { label: '2 hr', minutes: 120 },
  { label: '2 hr, 30 min', minutes: 150 },
  { label: '3 hr', minutes: 180 },
  { label: '4 hr', minutes: 240 },
]

export function inferServicePriceType(
  service: Pick<BusinessService, 'priceMin' | 'priceMax'>,
): ServicePriceType {
  const { priceMin, priceMax } = service
  if (priceMin == null && priceMax == null) return 'none'
  if (priceMin != null && priceMax != null && priceMin !== priceMax) return 'range'
  return 'fixed'
}

export function formatServiceDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  if (mins === 0) return hours === 1 ? '1 hr' : `${hours} hr`
  const hourLabel = hours === 1 ? '1 hr' : `${hours} hr`
  return `${hourLabel}, ${mins} min`
}

/** Human-readable menu price; null when no price is set. */
export function formatServicePriceRange(
  service: Pick<BusinessService, 'priceMin' | 'priceMax'>,
): string | null {
  const { priceMin, priceMax } = service
  if (priceMin == null && priceMax == null) return null
  if (priceMin != null && priceMax != null) {
    if (priceMin === priceMax) return formatLKR(priceMin)
    return `${formatLKR(priceMin)} – ${formatLKR(priceMax)}`
  }
  if (priceMin != null) return `From ${formatLKR(priceMin)}`
  return `Up to ${formatLKR(priceMax!)}`
}

/** Single amount for bookings/invoices when a range is stored. */
export function serviceBookingPrice(service: Pick<BusinessService, 'priceMin' | 'priceMax'>): number {
  return service.priceMin ?? service.priceMax ?? 0
}

export type BusinessClientVehicle = {
  id: string
  make: string
  model: string
  registration: string
  serviceHistory: { id: string; date: string; service: string; amount: number }[]
}

export type BusinessClient = {
  id: string
  name: string
  email: string
  phone: string
  createdAt: string
  blocked?: boolean
  vehicles: BusinessClientVehicle[]
}

export function clientInitial(name: string): string {
  const trimmed = name.trim()
  if (!trimmed) return '?'
  return trimmed.charAt(0).toUpperCase()
}

export function clientSalesTotal(client: BusinessClient): number {
  return client.vehicles.reduce(
    (sum, vehicle) =>
      sum + vehicle.serviceHistory.reduce((vehicleSum, entry) => vehicleSum + entry.amount, 0),
    0,
  )
}

export function formatClientCreatedDate(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

export function formatClientSales(amount: number): string {
  return new Intl.NumberFormat('en-LK', {
    style: 'currency',
    currency: 'LKR',
    maximumFractionDigits: 0,
  }).format(amount)
}

export type TeamMember = {
  id: string
  membershipId?: string
  name: string
  email?: string
  role: string
  joinedAtUtc?: string
  commissionType: 'fixed' | 'percent'
  commissionValue: number
}

export type TeamJoinRequest = {
  id: string
  userId: string
  name: string
  email: string
  message: string
  status: string
  createdAtUtc: string
}

export const TEAM_ROLES = ['Owner', 'Manager', 'Staff'] as const
export type TeamRole = (typeof TEAM_ROLES)[number]

export function canManageTeam(role: string | undefined): boolean {
  return role === 'Owner' || role === 'Manager'
}

export type SaleRecord = {
  id: string
  technicianId: string
}

export function formatLKR(amount: number): string {
  return new Intl.NumberFormat('en-LK', {
    style: 'currency',
    currency: 'LKR',
    maximumFractionDigits: 0,
  }).format(amount)
}

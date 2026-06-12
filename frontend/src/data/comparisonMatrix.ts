import type { BusinessSummary } from '../api/client'
import { RECOMMENDED_BUSINESSES } from './home'
import { SERVICE_PACKAGES } from './flows'

export type ComparePriority = 'budget' | 'rated' | 'fastest'

export interface ServiceTask {
  id: string
  label: string
}

/** Master checklist rows for transparent “6 vs 5 things” comparisons */
export const PACKAGE_TASKS: Record<string, ServiceTask[]> = {
  'svc-10k': [
    { id: 'oil', label: 'Replace Engine Oil' },
    { id: 'oil-filter', label: 'Replace Oil Filter' },
    { id: 'air-filter', label: 'Inspect / Replace Air Filter' },
    { id: 'fluids', label: 'Top-up Fluids (Coolant, Washer)' },
    { id: 'brake-inspect', label: 'Brake System Inspection' },
    { id: 'multi-point', label: 'Multi-Point Safety Inspection' },
    { id: 'tyre-pressure', label: 'Tyre Pressure & Tread Check' },
    { id: 'report', label: 'Digital Service Report' },
  ],
  'svc-20k': [
    { id: 'oil', label: 'Replace Engine Oil (Full Synthetic)' },
    { id: 'oil-filter', label: 'Replace Oil Filter' },
    { id: 'cabin-filter', label: 'Replace Cabin Filter' },
    { id: 'spark', label: 'Spark Plug Inspection' },
    { id: 'brake-fluid', label: 'Brake Fluid Test' },
    { id: 'alignment', label: 'Wheel Alignment Check' },
    { id: 'suspension', label: 'Suspension & Steering Check' },
    { id: 'battery', label: 'Battery Health Test' },
    { id: 'report', label: 'Manufacturer Schedule Report' },
  ],
  'svc-ac': [
    { id: 'leak', label: 'AC Leak Test' },
    { id: 'gas', label: 'Refrigerant Recharge' },
    { id: 'cabin-filter', label: 'Cabin Filter Replacement' },
    { id: 'condenser', label: 'Condenser Clean' },
    { id: 'odor', label: 'Evaporator Anti-Bacterial Treatment' },
    { id: 'report', label: 'AC Performance Report' },
  ],
}

/** Per-garage inclusion patterns (demo — varies by garage index) */
const INCLUSION_PATTERNS: Record<string, boolean[][]> = {
  'svc-10k': [
    [true, true, true, true, true, true, true, true],
    [true, true, true, true, true, false, true, true],
    [true, true, false, true, true, true, false, true],
    [true, true, true, false, true, true, true, false],
    [true, true, true, true, false, true, true, true],
    [true, true, true, true, true, true, false, true],
  ],
  'svc-20k': [
    [true, true, true, true, true, true, true, true, true],
    [true, true, true, true, true, false, true, true, true],
    [true, true, true, false, true, true, true, true, false],
    [true, true, false, true, true, true, false, true, true],
    [true, true, true, true, true, true, true, false, true],
    [true, true, true, true, false, true, true, true, true],
  ],
  'svc-ac': [
    [true, true, true, true, true, true],
    [true, true, true, true, false, true],
    [true, true, true, false, true, true],
    [true, true, false, true, true, false],
    [true, true, true, true, true, false],
    [true, true, true, true, false, true],
  ],
}

export interface GarageComparisonColumn {
  businessId: string
  business: BusinessSummary
  price: number
  distanceKm: number
  rating: number
  turnaroundHours: number
  includedCount: number
  taskInclusion: Record<string, boolean>
  /** Detail shown under checkmark or in tooltip (e.g. "Fully Synthetic") */
  taskSpecifics: Record<string, string | undefined>
}

/** Demo specifics keyed by package → task */
const PACKAGE_TASK_SPECIFICS: Record<string, Record<string, string[]>> = {
  'svc-10k': {
    oil: ['Fully Synthetic 5W-30', 'Semi-Synthetic 10W-40', 'Fully Synthetic 0W-20'],
    'oil-filter': ['OEM grade', 'Bosch premium', 'OEM grade'],
    'air-filter': ['Inspect only', 'Replace if needed', 'Replace included'],
    fluids: ['Standard top-up', 'Premium fluids', 'Standard top-up'],
  },
  'svc-20k': {
    oil: ['Full Synthetic', 'Castrol Edge', 'Mobil 1'],
    'cabin-filter': ['Activated carbon', 'Standard paper', 'HEPA type'],
  },
  'svc-ac': {
    gas: ['R134a recharge', 'R1234yf recharge', 'R134a recharge'],
    'cabin-filter': ['Included', 'Add-on available', 'Included'],
  },
}

export function getWinnerColumnId(columns: GarageComparisonColumn[]): string | null {
  if (columns.length === 0) return null
  /* Columns are pre-sorted by active priority — first column is the winner */
  return columns[0]!.businessId
}

export const COMPARE_GARAGE_COUNT = 3

export function getComparisonMatrix(
  packageId: string,
  priority: ComparePriority,
  businessIds: string[],
): { tasks: ServiceTask[]; columns: GarageComparisonColumn[] } {
  const pkg = SERVICE_PACKAGES.find((p) => p.id === packageId)
  const tasks = PACKAGE_TASKS[packageId] ?? PACKAGE_TASKS['svc-10k']!
  const patterns = INCLUSION_PATTERNS[packageId] ?? INCLUSION_PATTERNS['svc-10k']!
  const base = pkg?.basePriceFrom ?? 20000

  const businesses = businessIds
    .map((id) => RECOMMENDED_BUSINESSES.find((b) => b.id === id))
    .filter((b): b is (typeof RECOMMENDED_BUSINESSES)[number] => !!b)

  let columns: GarageComparisonColumn[] = businesses.map((b, i) => {
    const garageIndex = RECOMMENDED_BUSINESSES.findIndex((x) => x.id === b.id)
    const patternIdx = garageIndex >= 0 ? garageIndex : i
    const pattern = patterns[patternIdx % patterns.length]!
    const taskInclusion: Record<string, boolean> = {}
    tasks.forEach((t, ti) => {
      taskInclusion[t.id] = pattern[ti] ?? false
    })
    const includedCount = Object.values(taskInclusion).filter(Boolean).length
    const specPool = PACKAGE_TASK_SPECIFICS[packageId] ?? {}
    const taskSpecifics: Record<string, string | undefined> = {}
    tasks.forEach((t) => {
      if (!taskInclusion[t.id]) return
      const variants = specPool[t.id]
      taskSpecifics[t.id] = variants?.[patternIdx % (variants?.length ?? 1)]
    })
    return {
      businessId: b.id,
      business: { ...b },
      price: base + patternIdx * 2800 + Number.parseInt(b.id, 10) * 750,
      distanceKm: 0.8 + i * 2.1,
      rating: b.rating,
      turnaroundHours: 2 + (i % 3) * 1.5,
      includedCount,
      taskInclusion,
      taskSpecifics,
    }
  })

  columns = [...columns].sort((a, b) => {
    switch (priority) {
      case 'budget':
        return a.price - b.price
      case 'rated':
        return b.rating - a.rating
      case 'fastest':
        return a.turnaroundHours - b.turnaroundHours
      default:
        return 0
    }
  })

  return { tasks, columns }
}

export const COMPARE_PRIORITY_OPTIONS: {
  id: ComparePriority
  label: string
}[] = [
  { id: 'budget', label: 'Budget' },
  { id: 'rated', label: 'Top Rated' },
  { id: 'fastest', label: 'Fastest' },
]

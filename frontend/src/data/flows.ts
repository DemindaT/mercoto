import type { BusinessSummary } from '../api/client'
import { RECOMMENDED_BUSINESSES } from './home'

/** Plates already in system (demo — triggers shared access flow) */
export const EXISTING_PLATES = ['WP-CAB-1234', 'CAB-1234', 'ABC-1234']

export type ServicePhase =
  | 'scheduled'
  | 'checked_in'
  | 'in_progress'
  | 'quality_control'
  | 'ready'
  | 'completed'

export const SERVICE_PHASES: { id: ServicePhase; label: string }[] = [
  { id: 'scheduled', label: 'Scheduled' },
  { id: 'checked_in', label: 'Checked in' },
  { id: 'in_progress', label: 'In progress' },
  { id: 'quality_control', label: 'Quality control' },
  { id: 'ready', label: 'Ready for pickup' },
  { id: 'completed', label: 'Completed' },
]

export interface TrackerEvent {
  id: string
  at: string
  title: string
  detail?: string
  imageUrl?: string
}

export interface SupplementRequest {
  id: string
  title: string
  reason: string
  photoUrl: string
  extraCost: number
  extraMinutes: number
  status: 'pending' | 'approved' | 'declined'
}

export interface ServicePackage {
  id: string
  name: string
  description: string
  typicalDurationMin: number
  basePriceFrom: number
}

export const SERVICE_PACKAGES: ServicePackage[] = [
  {
    id: 'svc-10k',
    name: '10,000 km service',
    description: 'Oil change, filters, fluid top-up, multi-point inspection.',
    typicalDurationMin: 90,
    basePriceFrom: 18500,
  },
  {
    id: 'svc-20k',
    name: '20,000 km service',
    description: 'Full service per manufacturer schedule including brake check.',
    typicalDurationMin: 150,
    basePriceFrom: 32000,
  },
  {
    id: 'svc-ac',
    name: 'AC service & recharge',
    description: 'Leak test, cabin filter, gas recharge.',
    typicalDurationMin: 60,
    basePriceFrom: 12000,
  },
]

export interface PackageQuote {
  businessId: string
  business: BusinessSummary
  price: number
  distanceKm: number
  etaDays: number
}

export function getPackageQuotes(packageId: string): PackageQuote[] {
  const pkg = SERVICE_PACKAGES.find((p) => p.id === packageId)
  const base = pkg?.basePriceFrom ?? 20000
  return RECOMMENDED_BUSINESSES.slice(0, 6).map((b, i) => ({
    businessId: b.id,
    business: b,
    price: base + i * 2500 + Number.parseInt(b.id, 10) * 800,
    distanceKm: 1.2 + i * 1.8,
    etaDays: i % 2,
  }))
}

export type QuoteStatus =
  | 'pending'
  | 'bid_received'
  | 'accepted'
  | 'declined'
  | 'scheduling'

export const QUOTE_STATUS_LABELS: Record<
  QuoteStatus,
  { label: string; tone: 'neutral' | 'info' | 'success' | 'warning' | 'error' }
> = {
  pending: { label: 'Awaiting garage review', tone: 'neutral' },
  bid_received: { label: 'Quote received', tone: 'info' },
  scheduling: { label: 'Pick appointment time', tone: 'warning' },
  accepted: { label: 'Accepted', tone: 'success' },
  declined: { label: 'Declined', tone: 'error' },
}

export function getQuoteStatusLabel(status: QuoteStatus): string {
  return QUOTE_STATUS_LABELS[status]?.label ?? status
}

/** Job / service category for custom quotation requests */
export const QUOTE_JOB_TYPES = [
  { id: 'general', label: 'General service', hint: 'Oil change, filters, scheduled maintenance' },
  { id: 'detailing', label: 'Detailing & wash', hint: 'Wash, wax, interior deep clean' },
  { id: 'repairs', label: 'Repairs & mechanical', hint: 'Brakes, suspension, engine work' },
  { id: 'bodywork', label: 'Bodywork & paint', hint: 'Dents, scratches, panel paint' },
  { id: 'tyres', label: 'Tyres & wheels', hint: 'Fitting, alignment, balancing' },
  { id: 'tuning', label: 'Engine tuning', hint: 'ECU maps, performance upgrades' },
  { id: 'mods', label: 'Modifications', hint: 'Exhaust, suspension, custom fit-out' },
  { id: 'electrical', label: 'Electrical & diagnostics', hint: 'Warning lights, wiring, ECU faults' },
  { id: 'ac', label: 'AC & climate', hint: 'Recharge, leaks, cabin filter' },
  { id: 'other', label: 'Other', hint: 'Describe your job in the next step' },
] as const

export type QuoteJobTypeId = (typeof QUOTE_JOB_TYPES)[number]['id']

export function getQuoteJobTypeLabel(id: QuoteJobTypeId | string | undefined): string {
  if (!id) return 'Not specified'
  return QUOTE_JOB_TYPES.find((t) => t.id === id)?.label ?? id
}

export interface QuoteRequest {
  id: string
  businessId: string
  businessName: string
  businessImageUrl: string
  vehicleLabel: string
  jobType?: QuoteJobTypeId
  description: string
  photoUrls: string[]
  status: QuoteStatus
  createdAt: string
  bidAmount?: number
  bidNote?: string
  bidDurationMin?: number
  estimateMin?: number
  estimateMax?: number
  /** Itemised quote sent from partner workspace */
  digitalQuote?: {
    lineItems: { id: string; description: string; quantity: number; unitPrice: number }[]
    subtotal: number
    tax: number
    taxRate?: number
    discountAmount?: number
    discountType?: 'fixed' | 'percent'
    discountValue?: number
    grandTotal: number
    invoiceNotes?: string
    sentAt: string
    validUntil?: string
  }
}

export interface CartItem {
  id: string
  partId: string
  name: string
  price: number
  imageUrl: string
  shopName: string
  qty: number
}

export type ChatSender = 'user' | 'garage'

export interface ChatMessage {
  id: string
  sender: ChatSender
  text: string
  at: string
}

export interface ChatThread {
  id: string
  businessId: string
  businessName: string
  businessImageUrl: string
  messages: ChatMessage[]
  lastMessage: string
  updatedAt: string
  unread: number
}

const h = (hoursAgo: number) => new Date(Date.now() - hoursAgo * 3600000).toISOString()

export const DEMO_CHAT_THREADS: ChatThread[] = [
  {
    id: 'chat-1',
    businessId: '2',
    businessName: 'Gampaha Auto Spa & Detailing',
    businessImageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuD5eJqJP7PGkevXijTOXH-xQa5jJtOvMTpeBk4dNsd6oYCDyfnux4yXsQDUu3vZdGcn3UaSdZ7JjkDVoST__w0IvrA15_e3YZomMVjHSnD3p6cZXcmdcFndu1sZreMY-lFP3pNUIPCdCh-41-R8XJlcpo7GgA2T2mRUGZ6qKg0yaEgUAGpDsam7vR9kGlqnvjSe3igLbdn8GNR0gBlTmeIBVzoTHWYxVeejnjrB_qqd9RBxmV3Z6iy1kslZyYYmXjcGrxLOnKWTWJzZ',
    messages: [
      {
        id: 'c1-m1',
        sender: 'user',
        text: 'Hi — do you still have ceramic coating slots this week?',
        at: h(5),
      },
      {
        id: 'c1-m2',
        sender: 'garage',
        text: 'Hello! Yes, we have bay availability. Which vehicle are you bringing in?',
        at: h(4.5),
      },
      {
        id: 'c1-m3',
        sender: 'user',
        text: 'Toyota Corolla 2021, pearl white. Looking for full ceramic with paint prep.',
        at: h(4),
      },
      {
        id: 'c1-m4',
        sender: 'garage',
        text: 'Perfect. Package starts at LKR 85,000 with 2-stage correction. We can fit you in tomorrow at 2 PM.',
        at: h(1),
      },
    ],
    lastMessage: 'Perfect. Package starts at LKR 85,000 with 2-stage correction. We can fit you in tomorrow at 2 PM.',
    updatedAt: h(1),
    unread: 1,
  },
  {
    id: 'chat-2',
    businessId: '1',
    businessName: 'Apex Auto Care',
    businessImageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBGPTx1bU3JmLcDRX4ZbasFX6D3GaJvdGrxQOZstkWQQwpGy4WQMKCUhYnVymCUJnJBCXlaPArOsRVlizl7PrAZTjKF6EbV3B--43GMHD9ed-82iHLMES_LN8m573c3q3RK7VfEZuz4hVnPPbldZmHV3hAzLbf37Za8LukjYmG-R4axWLHc_a0w4qVmqmwH05ogdRUCMumZ4-A8Sv73SOrk4PGgN0ZPCL-ZOnpUoplt-StYq9jmtwhpJPptKPmdKvMarOyHJlVTKwyj',
    messages: [
      {
        id: 'c2-m1',
        sender: 'garage',
        text: 'Good morning — we received your 10,000 km service enquiry.',
        at: h(30),
      },
      {
        id: 'c2-m2',
        sender: 'user',
        text: 'Thanks. Can you confirm if brake fluid change is included?',
        at: h(28),
      },
      {
        id: 'c2-m3',
        sender: 'garage',
        text: 'Yes, it’s in the manufacturer schedule. Your formal quote is ready in the app.',
        at: h(26),
      },
    ],
    lastMessage: 'Yes, it’s in the manufacturer schedule. Your formal quote is ready in the app.',
    updatedAt: h(26),
    unread: 0,
  },
]

export const DEMO_TRACKER_EVENTS: TrackerEvent[] = [
  {
    id: 'te-1',
    at: new Date().toISOString(),
    title: 'Checked in',
    detail: 'Your vehicle has arrived at the workshop.',
  },
  {
    id: 'te-2',
    at: new Date().toISOString(),
    title: 'Service started',
    detail: 'Technician assigned — bay 3.',
  },
  {
    id: 'te-3',
    at: new Date().toISOString(),
    title: 'Visual update',
    detail: 'New oil filter installed.',
    imageUrl:
      'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=600&q=80',
  },
]

export const DEMO_SUPPLEMENT: SupplementRequest = {
  id: 'sup-1',
  title: 'Front brake pads replacement',
  reason: 'Pads are below minimum thickness — unsafe to continue without replacement.',
  photoUrl: 'https://images.unsplash.com/photo-1625047509248-ec889cbff25f?w=600&q=80',
  extraCost: 14500,
  extraMinutes: 45,
  status: 'pending',
}

export function normalizePlate(reg: string): string {
  return reg.replace(/\s+/g, '').toUpperCase()
}

export function plateExists(reg: string): boolean {
  const n = normalizePlate(reg)
  return EXISTING_PLATES.some((p) => normalizePlate(p) === n)
}

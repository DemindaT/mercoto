import type { BusinessSummary } from '../api/client'
import { RECOMMENDED_BUSINESSES } from './home'

export type DayHours = { day: string; range: string }

export interface BusinessDetail extends BusinessSummary {
  description: string
  address: string
  hours: string
  phone: string
  tagline: string
  aboutExtended: string
  gallery: string[]
  amenities: string[]
  venueType: string
  statusLine: string
  openingHours: DayHours[]
}

export interface ServiceItem {
  id: string
  businessId: string
  name: string
  durationMinutes: number
  price: number
  category: string
  description?: string
}

export interface StaffMember {
  id: string
  businessId: string
  name: string
  role: string
  avatarUrl: string
  rating: number
}

export interface Review {
  id: string
  businessId: string
  author: string
  rating: number
  text: string
  date: string
}

export type BookingStatus = 'upcoming' | 'in_progress' | 'completed' | 'cancelled'

/** Partner calendar — Fresha-style appointment status */
export type AppointmentStatus =
  | 'booked'
  | 'confirmed'
  | 'arrived'
  | 'started'
  | 'no_show'

export type ServicePhase =
  | 'scheduled'
  | 'checked_in'
  | 'in_progress'
  | 'quality_control'
  | 'ready'
  | 'completed'

export interface BookingTrackerEvent {
  id: string
  at: string
  title: string
  detail?: string
  imageUrl?: string
}

export interface BookingSupplement {
  id: string
  title: string
  reason: string
  photoUrl: string
  extraCost: number
  extraMinutes: number
  status: 'pending' | 'approved' | 'declined'
}

/** Line item on a partner calendar appointment */
export type BookingServiceLine = {
  id: string
  serviceId?: string
  name: string
  durationMinutes: number
  price: number
}

export interface Booking {
  id: string
  businessId: string
  businessName: string
  businessImageUrl: string
  serviceId: string
  serviceName: string
  serviceIds?: string[]
  /** Appointment services (supports multiple + custom pricing) */
  serviceLines?: BookingServiceLine[]
  staffId: string | null
  staffName: string
  vehicleId?: string
  vehicleLabel?: string
  date: string
  time: string
  status: BookingStatus
  price: number
  location: string
  durationMinutes: number
  createdAt: string
  jobCardStatus?: 'draft' | 'confirmed'
  /** Partner calendar workflow (booked → confirmed → arrived → started) */
  appointmentStatus?: AppointmentStatus
  /** Live service tracker */
  servicePhase?: ServicePhase
  trackerEvents?: BookingTrackerEvent[]
  supplement?: BookingSupplement
  invoicePaid?: boolean
  rated?: boolean
  quoteId?: string
  /** Variable-price estimate before QC finalization */
  estimateMin?: number
  estimateMax?: number
  /** Exact line items after manager locks invoice */
  lockedInvoice?: {
    lineItems: { id: string; description: string; quantity: number; unitPrice: number }[]
    subtotal: number
    tax: number
    grandTotal: number
    lockedAt: string
  }
}

export interface UserAddresses {
  home?: string
  work?: string
}

export interface UserProfile {
  id: string
  name: string
  firstName?: string
  lastName?: string
  email: string
  phone?: string
  phoneVerified?: boolean
  dateOfBirth?: string
  gender?: string
  addresses?: UserAddresses
  authProvider?: 'google' | 'phone' | 'email'
  avatarUrl: string
}

const DEFAULT_WEEKDAY_HOURS: DayHours[] = [
  { day: 'Monday', range: '8:00 AM - 8:00 PM' },
  { day: 'Tuesday', range: '8:00 AM - 8:00 PM' },
  { day: 'Wednesday', range: '8:00 AM - 8:00 PM' },
  { day: 'Thursday', range: '8:00 AM - 8:00 PM' },
  { day: 'Friday', range: '8:00 AM - 8:00 PM' },
  { day: 'Saturday', range: '8:00 AM - 8:00 PM' },
  { day: 'Sunday', range: '9:00 AM - 6:00 PM' },
]

const DETAILS: Record<string, Omit<BusinessDetail, keyof BusinessSummary>> = {
  '1': {
    description: 'Premium vehicle care in the heart of Colombo with certified technicians.',
    tagline: 'Certified service · Same-day booking',
    venueType: 'Auto Care Centre',
    statusLine: 'Closed - opens tomorrow at 8:00 AM',
    openingHours: DEFAULT_WEEKDAY_HOURS,
    aboutExtended:
      'Apex Auto Care has served Colombo drivers for over 12 years. Our workshop offers manufacturer-approved servicing, advanced diagnostics, and premium detailing under one roof. Walk-ins welcome; online bookings get priority slots.',
    address: '42 Independence Ave, Colombo 07',
    hours: 'Mon–Sat 8:00–20:00, Sun 9:00–18:00',
    phone: '+94 11 234 5678',
    gallery: [
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBGPTx1bU3JmLcDRX4ZbasFX6D3GaJvdGrxQOZstkWQQwpGy4WQMKCUhYnVymCUJnJBCXlaPArOsRVlizl7PrAZTjKF6EbV3B--43GMHD9ed-82iHLMES_LN8m573c3q3RK7VfEZuz4hVnPPbldZmHV3hAzLbf37Za8LukjYmG-R4axWLHc_a0w4qVmqmwH05ogdRUCMumZ4-A8Sv73SOrk4PGgN0ZPCL-ZOnpUoplt-StYq9jmtwhpJPptKPmdKvMarOyHJlVTKwyj',
      'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=1200&q=80',
      'https://images.unsplash.com/photo-1625047509248-ec889cbff25f?w=1200&q=80',
      'https://images.unsplash.com/photo-1619642751034-765dfdf9c0e7?w=1200&q=80',
    ],
    amenities: ['Instant confirmation', 'Parking available', 'Free Wi-Fi', 'Card payments'],
  },
  '2': {
    description: 'Full-service auto spa specializing in detailing and ceramic coatings.',
    tagline: 'Detailing studio · Ceramic coatings',
    venueType: 'Detailing Studio',
    statusLine: 'Open now - closes at 9:00 PM',
    openingHours: [
      { day: 'Monday', range: '7:30 AM - 9:00 PM' },
      { day: 'Tuesday', range: '7:30 AM - 9:00 PM' },
      { day: 'Wednesday', range: '7:30 AM - 9:00 PM' },
      { day: 'Thursday', range: '7:30 AM - 9:00 PM' },
      { day: 'Friday', range: '7:30 AM - 9:00 PM' },
      { day: 'Saturday', range: '7:30 AM - 9:00 PM' },
      { day: 'Sunday', range: '7:30 AM - 9:00 PM' },
    ],
    aboutExtended:
      'Gampaha Auto Spa blends European detailing techniques with local expertise. From express washes to multi-stage paint correction, every package includes a quality check before handover.',
    address: 'Station Rd, Gampaha',
    hours: 'Mon–Sun 7:30–21:00',
    phone: '+94 33 222 3344',
    gallery: [
      'https://lh3.googleusercontent.com/aida-public/AB6AXuD5eJqJP7PGkevXijTOXH-xQa5jJtOvMTpeBk4dNsd6oYCDyfnux4yXsQDUu3vZdGcn3UaSdZ7JjkDVoST__w0IvrA15_e3YZomMVjHSnD3p6cZXcmdcFndu1sZreMY-lFP3pNUIPCdCh-41-R8XJlcpo7GgA2T2mRUGZ6qKg0yaEgUAGpDsam7vR9kGlqnvjSe3igLbdn8GNR0gBlTmeIBVzoTHWYxVeejnjrB_qqd9RBxmV3Z6iy1kslZyYYmXjcGrxLOnKWTWJzZ',
      'https://images.unsplash.com/photo-1520340358384-6c5b0c0a0a0a?w=1200&q=80',
      'https://images.unsplash.com/photo-1507136562917-55363d61f8f0?w=1200&q=80',
    ],
    amenities: ['Instant confirmation', 'Indoor bay', 'Eco products', 'Fleet discounts'],
  },
  '3': {
    description: 'Performance tuning, ECU remapping, and custom modifications.',
    tagline: 'Dyno tuning · Custom builds',
    venueType: 'Performance Garage',
    statusLine: 'Closed - opens Tuesday at 9:00 AM',
    openingHours: [
      { day: 'Monday', range: 'Closed' },
      { day: 'Tuesday', range: '9:00 AM - 7:00 PM' },
      { day: 'Wednesday', range: '9:00 AM - 7:00 PM' },
      { day: 'Thursday', range: '9:00 AM - 7:00 PM' },
      { day: 'Friday', range: '9:00 AM - 7:00 PM' },
      { day: 'Saturday', range: '9:00 AM - 7:00 PM' },
      { day: 'Sunday', range: '9:00 AM - 7:00 PM' },
    ],
    aboutExtended:
      'Redline Tuning is Negombo\'s performance headquarters. We work with standalone ECUs, turbo upgrades, and custom exhaust fabrication. Consultations are free for first-time visitors.',
    address: 'Beach Rd, Negombo',
    hours: 'Tue–Sun 9:00–19:00',
    phone: '+94 31 445 6677',
    gallery: [
      'https://lh3.googleusercontent.com/aida-public/AB6AXuB63Dy7pZjjX7CjfLSdjv1GPVCz1m5W4bjygZwFJOMlID1rSa8x9-1ZSD7O2Svhvh0a8URoOBA6YrmF-E6gAyQCkJDwitDSKOykpqeJ934CgdcFn_CAVL9K9df8nlJsfMhYaaffnUd-jPS6sN05N15TKghjV1dvb-qIIQJyEXDBkpqY3_N0i6IGLEeBpWLTDZIyd0e9IorBHnw52F_6fRySDwfHhXVpaBjA353oKuFLan6CfLryLnY0LWDXBcyub89IKBJcufl92ThA',
      'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1200&q=80',
      'https://images.unsplash.com/photo-1583121274602-3e2820dae71b?w=1200&q=80',
    ],
    amenities: ['Instant confirmation', 'Dyno available', 'Parts sourcing'],
  },
  '4': {
    description: 'Tyre fitting, wheel alignment, and alloy wheel specialists.',
    tagline: 'Tyres · Alignment · Alloys',
    venueType: 'Tyre & Wheel Centre',
    statusLine: 'Open now - closes at 6:00 PM',
    openingHours: DEFAULT_WEEKDAY_HOURS.map((d) =>
      d.day === 'Sunday' ? { day: 'Sunday', range: 'Closed' } : { ...d, range: '8:00 AM - 6:00 PM' },
    ),
    aboutExtended:
      'WheelMasters stocks leading tyre brands and offers laser alignment, balancing, and puncture repair. Trade accounts available for garages and fleet operators.',
    address: 'Galle Rd, Colombo 03',
    hours: 'Mon–Sat 8:00–18:00',
    phone: '+94 11 778 9900',
    gallery: [
      'https://lh3.googleusercontent.com/aida-public/AB6AXuB_tfjbsR9sjFSzvFp_Wxp9XXLiwCu8u4V_y3zT_KzqgYd1QjD34eLomSEtOrv4oihwtGTO2w39L9VCOlsMNGn5sXyYZb8Iwxno9xmRdev26eVxllgXQhWqFoWULg75iLzi18n_4qex981kS1TsDUy7Kbt6GTJPyAYrpYOb3XRTHJ1lIJlkIDuZNzdyxZR2b-hjFSRwlcxTF6igdCylTQLn-ITXfbtOzzi3tRa9TaIm2lDnIyuBYAydCN5-AUB0QOqjddqnWytNzmOt',
      'https://images.unsplash.com/photo-1597868169336-789a0b0acb44?w=1200&q=80',
      'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1200&q=80',
    ],
    amenities: ['Instant confirmation', 'Same-day fitting', 'Parking available'],
  },
  '5': {
    description: 'Paint correction, PPF, and showroom-grade detailing packages.',
    tagline: 'Paint correction · PPF install',
    venueType: 'Detailing Studio',
    statusLine: 'Closed - opens Monday at 8:00 AM',
    openingHours: [
      { day: 'Monday', range: '8:00 AM - 6:00 PM' },
      { day: 'Tuesday', range: '8:00 AM - 6:00 PM' },
      { day: 'Wednesday', range: '8:00 AM - 6:00 PM' },
      { day: 'Thursday', range: '8:00 AM - 6:00 PM' },
      { day: 'Friday', range: '8:00 AM - 6:00 PM' },
      { day: 'Saturday', range: '8:00 AM - 2:00 PM' },
      { day: 'Sunday', range: 'Closed' },
    ],
    aboutExtended:
      'Precision Detailing Hub focuses on long-term paint health. Our certified installers apply paint protection film and ceramic coatings with multi-year warranties.',
    address: 'Battaramulla Pannipitiya Rd',
    hours: 'Mon–Fri 8:00–18:00, Sat 8:00–14:00',
    phone: '+94 11 556 7788',
    gallery: [
      'https://lh3.googleusercontent.com/aida/ADBb0ugQkf5XV5HNie-SS73roIhjtjB3WFh2al049fD5BPEP4Pl0sOa8d-MpWxU41VdroTMi61piMBubsXZFOHP-UkezL1taXhQsrsOVBcA_IOpDfv4AUmJGFM8Qvr1HZmqlKTQQbXdrY1ARmHMzSgopM_W5Lvt7nPw9WYf9I8D-ByiPIyKKrkB1LfZtUKUQ0cS7FrHTku4YgSwlYrcms2CULPoroT0qonP8GaQtPq1B5kJwo_SE7ykm9xRteOLS',
      'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1200&q=80',
      'https://images.unsplash.com/photo-1617788138017-80ad40651399?w=1200&q=80',
    ],
    amenities: ['Instant confirmation', 'Climate-controlled bay', 'PPF certified'],
  },
}

export function getBusinessGallery(id: string): string[] {
  const detail = getBusinessDetail(id)
  return detail?.gallery ?? []
}

export function getBusinessDetail(id: string): BusinessDetail | null {
  const base = RECOMMENDED_BUSINESSES.find((b) => b.id === id)
  const extra = DETAILS[id]
  if (!base || !extra) return null
  return { ...base, ...extra }
}

export function getAllBusinesses(): BusinessDetail[] {
  return RECOMMENDED_BUSINESSES.map((b) => getBusinessDetail(b.id)!)
}

export const SERVICES: ServiceItem[] = [
  { id: 's1', businessId: '1', name: 'Full Service & Oil Change', durationMinutes: 90, price: 12500, category: 'General Service' },
  { id: 's2', businessId: '1', name: 'Ceramic Coating', durationMinutes: 240, price: 85000, category: 'Detailing & Wash' },
  { id: 's3', businessId: '1', name: 'Brake Inspection', durationMinutes: 45, price: 4500, category: 'Repairs' },
  { id: 's1b', businessId: '1', name: 'AC Service & Recharge', durationMinutes: 60, price: 12000, category: 'AC & Climate' },
  { id: 's1c', businessId: '1', name: 'Wheel Alignment', durationMinutes: 45, price: 5500, category: 'Tyres & Wheels' },
  { id: 's4', businessId: '2', name: 'Premium Wash & Wax', durationMinutes: 60, price: 6500, category: 'Detailing & Wash' },
  { id: 's5', businessId: '2', name: 'Interior Deep Clean', durationMinutes: 120, price: 15000, category: 'Detailing & Wash' },
  { id: 's6', businessId: '3', name: 'ECU Stage 1 Tune', durationMinutes: 180, price: 95000, category: 'Engine Tuning' },
  { id: 's7', businessId: '3', name: 'Exhaust Upgrade Fit', durationMinutes: 120, price: 35000, category: 'Modifications' },
  { id: 's8', businessId: '4', name: 'Wheel Alignment (4 wheels)', durationMinutes: 45, price: 5500, category: 'Tyres & Wheels' },
  { id: 's9', businessId: '4', name: 'Tyre Fitting (set of 4)', durationMinutes: 60, price: 8000, category: 'Tyres & Wheels' },
  { id: 's10', businessId: '5', name: 'Paint Correction (2-stage)', durationMinutes: 300, price: 120000, category: 'Painting' },
  { id: 's11', businessId: '5', name: 'Express Detail', durationMinutes: 90, price: 18000, category: 'Detailing & Wash' },
]

export const STAFF: StaffMember[] = [
  { id: 'st1', businessId: '1', name: 'Nimal Perera', role: 'Lead Technician', avatarUrl: 'https://i.pravatar.cc/150?u=nimal', rating: 4.9 },
  { id: 'st2', businessId: '1', name: 'Kasun Silva', role: 'Detailing Specialist', avatarUrl: 'https://i.pravatar.cc/150?u=kasun', rating: 4.8 },
  { id: 'st3', businessId: '2', name: 'Amara Fernando', role: 'Spa Manager', avatarUrl: 'https://i.pravatar.cc/150?u=amara', rating: 5.0 },
  { id: 'st4', businessId: '3', name: 'Ravi Jayawardena', role: 'Tuning Engineer', avatarUrl: 'https://i.pravatar.cc/150?u=ravi', rating: 4.9 },
  { id: 'st5', businessId: '4', name: 'Dilshan Wick', role: 'Wheel Specialist', avatarUrl: 'https://i.pravatar.cc/150?u=dilshan', rating: 4.7 },
  { id: 'st6', businessId: '5', name: 'Priya Mendis', role: 'Master Detailer', avatarUrl: 'https://i.pravatar.cc/150?u=priya', rating: 5.0 },
]

export const REVIEWS: Review[] = [
  {
    id: 'r1',
    businessId: '1',
    author: 'Tharindu M.',
    rating: 5,
    text: 'Excellent service and transparent pricing. The team explained every step and the car was ready on time. Will book again.',
    date: '2026-05-28T22:15:00',
  },
  {
    id: 'r2',
    businessId: '1',
    author: 'Sarah K.',
    rating: 5,
    text: 'Ceramic coating looks incredible. Team was professional, friendly, and the finish is showroom quality.',
    date: '2026-05-27T16:40:00',
  },
  {
    id: 'r1b',
    businessId: '1',
    author: 'Asela C.',
    rating: 5,
    text: 'Great job on the full service. Very thorough inspection report.',
    date: '2026-05-27T11:20:00',
  },
  {
    id: 'r1c',
    businessId: '1',
    author: 'Naduli Y.',
    rating: 5,
    text: 'Quick brake check and honest advice. No upselling.',
    date: '2026-05-27T08:35:00',
  },
  {
    id: 'r1d',
    businessId: '1',
    author: 'Sandiya L.',
    rating: 5,
    text: 'I had a very good experience at Apex Auto Care. Booking online was easy and the waiting lounge was comfortable.',
    date: '2026-05-26T16:50:00',
  },
  {
    id: 'r1e',
    businessId: '1',
    author: 'Kaveesha M.',
    rating: 5,
    text: 'Best detailing in Colombo. Worth every rupee.',
    date: '2026-05-26T12:51:00',
  },
  { id: 'r3', businessId: '2', author: 'Jason L.', rating: 4, text: 'Great wash package. Slightly busy on weekends.', date: '2026-05-01T14:00:00' },
  { id: 'r4', businessId: '3', author: 'Mike R.', rating: 5, text: 'Best tune in Negombo. Noticeable power gains.', date: '2026-03-15T10:00:00' },
  { id: 'r5', businessId: '5', author: 'Anjali P.', rating: 5, text: 'Paint correction removed years of swirl marks.', date: '2026-05-18T09:30:00' },
]

export function getServicesForBusiness(businessId: string): ServiceItem[] {
  return SERVICES.filter((s) => s.businessId === businessId)
}

export function getStaffForBusiness(businessId: string): StaffMember[] {
  return STAFF.filter((s) => s.businessId === businessId)
}

export function getReviewsForBusiness(businessId: string): Review[] {
  return REVIEWS.filter((r) => r.businessId === businessId)
}

export function getServiceById(id: string): ServiceItem | undefined {
  return SERVICES.find((s) => s.id === id)
}

export function formatPrice(lkr: number): string {
  return `LKR ${lkr.toLocaleString('en-LK')}`
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  if (mins === 0) return `${hours} hr`
  return `${hours} hr, ${mins} min`
}

export function formatReviewDate(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
}

export function getNearbyBusinesses(businessId: string, limit = 8): BusinessDetail[] {
  const current = getBusinessDetail(businessId)
  if (!current) return []
  const loc = current.location.toLowerCase()
  return getAllBusinesses()
    .filter((b) => b.id !== businessId)
    .sort((a, b) => {
      const aNear = a.location.toLowerCase().includes(loc) ? 0 : 1
      const bNear = b.location.toLowerCase().includes(loc) ? 0 : 1
      return aNear - bNear
    })
    .slice(0, limit)
}

export function getAvailableSlots(): { date: string; times: string[] }[] {
  const slots: { date: string; times: string[] }[] = []
  const times = ['09:00', '10:30', '12:00', '14:00', '15:30', '17:00', '18:30']
  const today = new Date()
  for (let d = 0; d < 14; d++) {
    const date = new Date(today)
    date.setDate(today.getDate() + d)
    if (date.getDay() === 0) continue
    slots.push({
      date: date.toISOString().slice(0, 10),
      times: d === 0 ? times.filter((t) => t >= '12:00') : times,
    })
  }
  return slots
}

export function searchBusinesses(params: {
  q?: string
  location?: string
  category?: string
}): BusinessDetail[] {
  let list = getAllBusinesses()
  const q = params.q?.toLowerCase().trim()
  const loc = params.location?.toLowerCase().trim()
  const cat = params.category?.toLowerCase().trim()

  if (q) {
    list = list.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.location.toLowerCase().includes(q) ||
        getServicesForBusiness(b.id).some((s) => s.name.toLowerCase().includes(q)),
    )
  }
  if (loc) {
    list = list.filter((b) => b.location.toLowerCase().includes(loc))
  }
  if (cat && cat !== 'offers') {
    const bizIds = new Set(
      SERVICES.filter((s) => s.category.toLowerCase().includes(cat)).map((s) => s.businessId),
    )
    if (cat === 'colombo' || cat === 'gampaha') {
      list = list.filter((b) => b.location.toLowerCase().includes(cat))
    } else if (bizIds.size > 0) {
      list = list.filter((b) => bizIds.has(b.id))
    }
  }
  return list
}

/** Sample past bookings so Activity page matches demo layout when empty */
export const DEMO_ACTIVITY_BOOKINGS: Booking[] = [
  {
    id: 'demo-bk-1',
    businessId: '2',
    businessName: 'Gampaha Auto Spa & Detailing',
    businessImageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuD5eJqJP7PGkevXijTOXH-xQa5jJtOvMTpeBk4dNsd6oYCDyfnux4yXsQDUu3vZdGcn3UaSdZ7JjkDVoST__w0IvrA15_e3YZomMVjHSnD3p6cZXcmdcFndu1sZreMY-lFP3pNUIPCdCh-41-R8XJlcpo7GgA2T2mRUGZ6qKg0yaEgUAGpDsam7vR9kGlqnvjSe3igLbdn8GNR0gBlTmeIBVzoTHWYxVeejnjrB_qqd9RBxmV3Z6iy1kslZyYYmXjcGrxLOnKWTWJzZ',
    serviceId: 's4',
    serviceName: 'Premium Wash & Wax',
    staffId: null,
    staffName: 'Any available',
    date: '2026-01-15',
    time: '14:00',
    status: 'completed',
    price: 6500,
    location: 'Gampaha',
    durationMinutes: 60,
    createdAt: new Date('2026-01-15').toISOString(),
    invoicePaid: true,
    rated: false,
  },
  {
    id: 'demo-bk-2',
    businessId: '1',
    businessName: 'Apex Auto Care',
    businessImageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBGPTx1bU3JmLcDRX4ZbasFX6D3GaJvdGrxQOZstkWQQwpGy4WQMKCUhYnVymCUJnJBCXlaPArOsRVlizl7PrAZTjKF6EbV3B--43GMHD9ed-82iHLMES_LN8m573c3q3RK7VfEZuz4hVnPPbldZmHV3hAzLbf37Za8LukjYmG-R4axWLHc_a0w4qVmqmwH05ogdRUCMumZ4-A8Sv73SOrk4PGgN0ZPCL-ZOnpUoplt-StYq9jmtwhpJPptKPmdKvMarOyHJlVTKwyj',
    serviceId: 's1',
    serviceName: 'Full Service & Oil Change',
    staffId: null,
    staffName: 'Any available',
    date: '2026-01-22',
    time: '12:30',
    status: 'completed',
    price: 12500,
    location: 'Colombo 07',
    durationMinutes: 90,
    createdAt: new Date('2026-01-22').toISOString(),
    invoicePaid: true,
    rated: false,
  },
]

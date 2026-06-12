/** Mercoto For Business — content & assets */

/** Feature card imagery — automotive / workshop (Unsplash) */
export const FEATURE_IMAGES = {
  bookings:
    'https://images.unsplash.com/photo-1487754180451-c456f719a409?w=800&h=500&fit=crop&q=85',
  customers:
    'https://images.unsplash.com/photo-1489824904134-891ab165c8b7?w=800&h=500&fit=crop&q=85',
  team:
    'https://images.unsplash.com/photo-1619642751034-765dfed7b880?w=800&h=500&fit=crop&q=85',
  parts:
    'https://images.unsplash.com/photo-1625047509248-ec889cbff50f?w=800&h=500&fit=crop&q=85',
  payments:
    'https://images.unsplash.com/photo-1568992587947-868a62a9f521?w=800&h=500&fit=crop&q=85',
  growth:
    'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=800&h=500&fit=crop&q=85',
} as const

export const HERO_BOOKING_SLOTS = [
  '09:00 Full service',
  '11:30 Brake check',
  '14:00 Oil change',
  '16:00 Diagnostics',
] as const

export const HERO_FEATURE_CHIPS = [
  'Bookings',
  'Customers',
  'Payments',
  'Parts',
  'Marketplace',
] as const

export const FOR_BUSINESS_NAV = [
  { label: 'Features', href: '#platform' },
  { label: '3 steps', href: '#steps' },
  { label: "Who it's for", href: '#industries' },
  { label: 'Marketplace', href: '#marketplace' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'FAQ', href: '#faq' },
] as const

/** Mobile bottom bar — primary section links */
export const FOR_BUSINESS_MOBILE_NAV_PRIMARY = [
  { label: 'Features', shortLabel: 'Features', href: '#platform', sectionId: 'platform' },
  { label: '3 steps', shortLabel: 'Steps', href: '#steps', sectionId: 'steps' },
  {
    label: "Who it's for",
    shortLabel: 'For you',
    href: '#industries',
    sectionId: 'industries',
  },
  { label: 'Pricing', shortLabel: 'Pricing', href: '#pricing', sectionId: 'pricing' },
] as const

/** Mobile bottom bar — “More” sheet */
export const FOR_BUSINESS_MOBILE_NAV_MORE = [
  { label: 'Marketplace', href: '#marketplace', sectionId: 'marketplace' },
  { label: 'FAQ', href: '#faq', sectionId: 'faq' },
] as const

export const REGISTRATION_STEPS = [
  { step: 1, title: 'Create your account', time: '2 min' },
  { step: 2, title: 'Add your business', time: '15 min' },
  { step: 3, title: 'Go live on Mercoto', time: 'Instant' },
] as const

export const REGISTRATION_HIGHLIGHT = {
  stepsCount: 3,
  totalTime: '~20 minutes',
  tagline: 'That’s it — you’re ready for customers',
} as const

export const HERO_STATS = [
  { value: '12k+', label: 'Appointments booked' },
  { value: '180+', label: 'Garages & partners' },
  { value: 'Island-wide', label: 'Sri Lanka coverage' },
  { value: '450+', label: 'Active users on Mercoto' },
] as const

export type PlatformFeature = {
  id: string
  title: string
  summary: string
  highlights: readonly string[]
  image: string
  imageAlt: string
}

export const PLATFORM_FEATURES: PlatformFeature[] = [
  {
    id: 'bookings',
    title: 'Bookings & calendar',
    summary:
      'Run your bays from one calendar — online booking, deposits, and reminders included.',
    highlights: [
      'Multi-bay view on phone, tablet, or desktop',
      'Vehicle and service details on every appointment',
      'Deposits to cut no-shows',
      'Automatic confirmations and reminders',
    ],
    image: FEATURE_IMAGES.bookings,
    imageAlt: 'Mechanic scheduling service in a modern garage',
  },
  {
    id: 'customers',
    title: 'Customers & quotes',
    summary:
      'Keep every driver, vehicle, and visit in one place — plus quote requests from your profile.',
    highlights: [
      'Full service history per client',
      'Two-way messaging from Activity',
      'Custom repair quotes drivers can accept online',
      'Reviews from verified appointments',
    ],
    image: FEATURE_IMAGES.customers,
    imageAlt: 'Mechanic consulting a customer about vehicle repair',
  },
  {
    id: 'team',
    title: 'Team & workshop',
    summary:
      'Give each technician and front-desk role the right access, shifts, and bay assignments.',
    highlights: [
      'Role-based permissions',
      'Scheduled shifts and bay availability',
      'Per-technician pricing where needed',
      'Tablet-friendly bay workflow',
    ],
    image: FEATURE_IMAGES.team,
    imageAlt: 'Automotive technicians working in a body shop',
  },
  {
    id: 'parts',
    title: 'Parts & inventory',
    summary:
      'List spare parts on Mercoto with photos and stock — sell alongside workshop services.',
    highlights: [
      'Marketplace listings with condition and price',
      'Branded parts store profile',
      'Click & collect for local buyers',
      'One checkout for services and parts',
    ],
    image: FEATURE_IMAGES.parts,
    imageAlt: 'Spare parts shelves in an automotive store',
  },
  {
    id: 'payments',
    title: 'Payments & checkout',
    summary:
      'Take payment when the job is done — cards, pay links, and clear policies in one flow.',
    highlights: [
      'Checkout at appointment or counter',
      'Upfront payment on online bookings',
      'Saved cards for returning customers',
      'Refunds without breaking your reports',
    ],
    image: FEATURE_IMAGES.payments,
    imageAlt: 'Contactless payment at an auto service counter',
  },
  {
    id: 'growth',
    title: 'Marketplace & growth',
    summary:
      'Get found by drivers searching for garages and parts — then bring them back with offers.',
    highlights: [
      '24/7 booking from the Mercoto app',
      'Direct booking links for web and social',
      'Promotions for quiet days',
      'See which channels drive bookings',
    ],
    image: FEATURE_IMAGES.growth,
    imageAlt: 'Driver discovering local automotive services',
  },
]

export type SuitedForBusiness = {
  id: string
  title: string
  description: string
  image: string
  to: string
}

/** Fresha-style “built for businesses like yours” */
export const SUITED_FOR_BUSINESSES: SuitedForBusiness[] = [
  {
    id: 'garages',
    title: 'Garages & workshops',
    description: 'Service centres with multiple bays',
    image:
      'https://images.unsplash.com/photo-1487754180451-c456f719a409?w=480&h=640&fit=crop&q=85',
    to: '/for-business/signup',
  },
  {
    id: 'body',
    title: 'Body & paint',
    description: 'Collision repair and refinishing',
    image:
      'https://images.unsplash.com/photo-1619642751034-765dfed7b880?w=480&h=640&fit=crop&q=85',
    to: '/for-business/signup',
  },
  {
    id: 'tyres',
    title: 'Tyre & wheel',
    description: 'Fitting, alignment, and balancing',
    image:
      'https://images.unsplash.com/photo-1597868169334-3296816b8214?w=480&h=640&fit=crop&q=85',
    to: '/for-business/signup',
  },
  {
    id: 'electrical',
    title: 'Electrical & AC',
    description: 'Diagnostics and climate systems',
    image:
      'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=480&h=640&fit=crop&q=85',
    to: '/for-business/signup',
  },
  {
    id: 'parts',
    title: 'Spare parts stores',
    description: 'Retail and click & collect',
    image:
      'https://images.unsplash.com/photo-1625047509248-ec889cbff50f?w=480&h=640&fit=crop&q=85',
    to: '/sell-parts/welcome',
  },
  {
    id: 'mobile',
    title: 'Mobile mechanics',
    description: 'On-site service across the island',
    image:
      'https://images.unsplash.com/photo-1489824904134-891ab165c8b7?w=480&h=640&fit=crop&q=85',
    to: '/for-business/signup',
  },
  {
    id: 'detailing',
    title: 'Detailing',
    description: 'Wash, polish, and protection',
    image:
      'https://images.unsplash.com/photo-1601362840999-7dd6d258f5f1?w=480&h=640&fit=crop&q=85',
    to: '/for-business/signup',
  },
  {
    id: 'fleet',
    title: 'Fleet workshops',
    description: 'Commercial vehicle maintenance',
    image:
      'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=480&h=640&fit=crop&q=85',
    to: '/for-business/signup',
  },
]

export const PRICING_PLANS = [
  {
    id: 'solo',
    name: 'Independent',
    price: 'LKR 0',
    period: 'to start · no card required',
    description: 'Ideal for solo mechanics and single-bay garages.',
    features: [
      'One calendar and partner login',
      'Online booking page',
      'Client profiles and reviews',
      'Mercoto Marketplace listing',
      '20 free messages per month',
    ],
    cta: 'Get started free',
    to: '/for-business/signup',
    highlighted: true,
  },
  {
    id: 'team',
    name: 'Team',
    price: 'Custom',
    period: 'per bookable technician / month',
    description: 'For workshops with multiple bays and staff.',
    features: [
      'Multiple calendars and roles',
      'Team shifts and permissions',
      'Marketing and email campaigns',
      'Advanced reporting',
      'Priority partner support',
    ],
    cta: 'Talk to sales',
    to: '/for-business/signup',
    highlighted: false,
  },
] as const

export const MARKETPLACE_STATS = [
  { value: '+26%', label: 'More bookings' },
  { value: '24/7', label: 'Online booking' },
  { value: '1', label: 'Profile for all' },
] as const

export const FAQ_ITEMS = [
  {
    q: 'Who is Mercoto for Business built for?',
    a: 'Garages, workshops, mobile mechanics, and spare parts stores across Sri Lanka that want online bookings, quotes, and payments in one partner hub.',
  },
  {
    q: 'How much does it cost to get started?',
    a: 'You can create a partner profile and receive bookings free on the Independent plan. Team tools are optional as you grow.',
  },
  {
    q: 'Can I offer services and sell parts?',
    a: 'Yes. Workshops list services and bays; parts sellers use Sell Parts for inventory with photos and store details.',
  },
  {
    q: 'How do custom repair quotes work?',
    a: 'Drivers request quotes from your profile. You reply with itemised pricing they can accept in Activity.',
  },
  {
    q: 'How long does setup take?',
    a: 'Most partners finish a basic profile in under 30 minutes. We can help import your service menu from an existing price list.',
  },
  {
    q: 'Is there a fee for marketplace bookings?',
    a: 'A one-time introduction fee may apply when a new customer discovers you through Mercoto search. Repeat visits from that customer stay with you.',
  },
] as const

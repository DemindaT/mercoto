/** Options for header / search bar dropdowns (Fresha-style) */

export const TREATMENT_OPTIONS = [
  { value: '', label: 'All services' },
  { value: 'General Service', label: 'General Service' },
  { value: 'Detailing & Wash', label: 'Detailing & Wash' },
  { value: 'Repairs', label: 'Repairs' },
  { value: 'Painting', label: 'Painting' },
  { value: 'Engine Tuning', label: 'Engine Tuning' },
  { value: 'Modifications', label: 'Modifications' },
  { value: 'Tyres & Wheels', label: 'Tyres & Wheels' },
] as const

export const LOCATION_OPTIONS = [
  { value: 'Colombo', label: 'Colombo' },
  { value: 'Gampaha', label: 'Gampaha' },
  { value: 'Negombo', label: 'Negombo' },
  { value: 'Kandy', label: 'Kandy' },
  { value: 'Matara', label: 'Matara' },
] as const

export const DEFAULT_LOCATION = 'Colombo'

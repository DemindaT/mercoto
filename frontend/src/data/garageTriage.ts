export type DamageZoneId =
  | 'front-bumper'
  | 'hood'
  | 'roof'
  | 'rear-bumper'
  | 'front-left'
  | 'front-right'
  | 'rear-left'
  | 'rear-right'
  | 'driver-door'
  | 'passenger-door'

export interface DamageMark {
  zoneId: DamageZoneId
  note: string
  photoUrl?: string
}

export interface TriageSession {
  id: string
  bookingId?: string
  licensePlate: string
  make: string
  model: string
  year: string
  vin: string
  odometer: number
  fuelPercent: number
  damageMarks: DamageMark[]
  customerSignature?: boolean
  startedAt: string
}

export const DAMAGE_ZONES: { id: DamageZoneId; label: string; cx: number; cy: number }[] = [
  { id: 'hood', label: 'Hood', cx: 50, cy: 28 },
  { id: 'roof', label: 'Roof', cx: 50, cy: 42 },
  { id: 'front-bumper', label: 'Front', cx: 50, cy: 12 },
  { id: 'rear-bumper', label: 'Rear', cx: 50, cy: 88 },
  { id: 'front-left', label: 'FL', cx: 22, cy: 35 },
  { id: 'front-right', label: 'FR', cx: 78, cy: 35 },
  { id: 'rear-left', label: 'RL', cx: 22, cy: 65 },
  { id: 'rear-right', label: 'RR', cx: 78, cy: 65 },
  { id: 'driver-door', label: 'Driver', cx: 18, cy: 50 },
  { id: 'passenger-door', label: 'Passenger', cx: 82, cy: 50 },
]

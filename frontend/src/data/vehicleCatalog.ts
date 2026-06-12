/** Make → models for dependent dropdowns (Digital Glovebox) */
export const VEHICLE_MAKES: Record<string, string[]> = {
  Toyota: ['Prius', 'Corolla', 'Hilux', 'Yaris', 'Camry'],
  Honda: ['Civic', 'Fit', 'CR-V', 'City'],
  Nissan: ['Leaf', 'Sunny', 'X-Trail'],
  BMW: ['320d', 'X3', '118i'],
  'Mercedes-Benz': ['C200', 'E220', 'GLA'],
  Hyundai: ['i10', 'Elantra', 'Tucson'],
  Suzuki: ['Swift', 'Wagon R', 'Vitara'],
}

export const VEHICLE_YEARS = Array.from({ length: 25 }, (_, i) =>
  String(new Date().getFullYear() - i),
)

export const FUEL_TRANSMISSION_OPTIONS = [
  'Petrol · Manual',
  'Petrol · Automatic',
  'Diesel · Manual',
  'Diesel · Automatic',
  'Hybrid · Automatic',
  'EV · Automatic',
] as const

export type FuelTransmission = (typeof FUEL_TRANSMISSION_OPTIONS)[number]

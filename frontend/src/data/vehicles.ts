export interface Vehicle {
  id: string
  brand: string
  model: string
  registration: string
  vin: string
  year: string
  fuelTransmission: string
  color?: string
}

export function vehicleLabel(v: Vehicle): string {
  const parts = [v.brand, v.model, v.registration].filter(Boolean)
  return parts.join(' · ')
}

export function emptyVehicle(): Omit<Vehicle, 'id'> {
  return {
    brand: '',
    model: '',
    registration: '',
    vin: '',
    year: '',
    fuelTransmission: '',
    color: '',
  }
}

export function isVehicleComplete(v: Omit<Vehicle, 'id'>): boolean {
  return !!(
    v.brand.trim() &&
    v.model.trim() &&
    v.registration.trim() &&
    v.vin.trim() &&
    v.year.trim() &&
    v.fuelTransmission.trim()
  )
}

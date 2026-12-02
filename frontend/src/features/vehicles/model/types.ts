export type VehicleType = 'TILT' | 'REFRIGERATOR' | 'TANKER' | 'FLATBED' | 'CONTAINER'

export interface Vehicle {
  id: number
  registrationNumber: string
  type: VehicleType
  capacityKg: number
  volumeM3: number
  heightM: number
  emptyWeightKg: number
  driverId: number | null
  driverName: string | null
  vin: string | null
  brand: string | null
  model: string | null
  productionYear: number | null
  inspectionValidUntil: string | null
  insuranceValidUntil: string | null
  tachographValidUntil: string | null
  mileageKm: number | null
  nextServiceDate: string | null
  notes: string | null
}

export interface VehicleRequest {
  registrationNumber: string
  type: VehicleType
  capacityKg: number
  volumeM3: number
  heightM: number
  emptyWeightKg: number
  driverId: number | null
  vin: string | null
  brand: string | null
  model: string | null
  productionYear: number | null
  inspectionValidUntil: string | null
  insuranceValidUntil: string | null
  tachographValidUntil: string | null
  mileageKm: number | null
  nextServiceDate: string | null
  notes: string | null
}

export interface DriverOption {
  id: number
  name: string
}

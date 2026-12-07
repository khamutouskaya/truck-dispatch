export type DriverStatus = 'AVAILABLE' | 'ON_ROUTE' | 'RESTING' | 'OFF_DUTY'

export type LocationSource = 'MANUAL' | 'PHONE' | 'SIMULATION'

export interface Driver {
  id: number
  firstName: string
  lastName: string
  phone: string | null
  status: DriverStatus
  currentLat: number | null
  currentLon: number | null
  locationUpdatedAt: string | null
  locationSource: LocationSource | null
  drivingTimeTodayMin: number
  drivingTimeWeekMin: number
  continuousDrivingMin: number
  extendedDaysWeek: number
  drivingTimeLastWeekMin: number
  birthDate: string | null
  pesel: string | null
  idDocumentNumber: string | null
  address: string | null
  email: string | null
  licenseNumber: string | null
  licenseCategories: string | null
  licenseValidUntil: string | null
  driverCardNumber: string | null
  driverCardValidUntil: string | null
  medicalValidUntil: string | null
  qualificationValidUntil: string | null
  adr: boolean
  adrValidUntil: string | null
  hiredAt: string | null
  emergencyContactName: string | null
  emergencyContactPhone: string | null
  notes: string | null
}

export interface DriverRequest {
  firstName: string
  lastName: string
  phone: string | null
  birthDate: string | null
  pesel: string | null
  idDocumentNumber: string | null
  address: string | null
  email: string | null
  licenseNumber: string | null
  licenseCategories: string | null
  licenseValidUntil: string | null
  driverCardNumber: string | null
  driverCardValidUntil: string | null
  medicalValidUntil: string | null
  qualificationValidUntil: string | null
  adr: boolean
  adrValidUntil: string | null
  hiredAt: string | null
  emergencyContactName: string | null
  emergencyContactPhone: string | null
  notes: string | null
}

export type VehicleType = 'TILT' | 'REFRIGERATOR' | 'TANKER' | 'FLATBED' | 'CONTAINER'

export interface DriverVehicle {
  id: number
  registrationNumber: string
  type: VehicleType
  capacityKg: number
  volumeM3: number
  heightM: number
  emptyWeightKg: number
  driverId: number | null
  driverName: string | null
}

export interface DriverVehicleAssignment {
  driverId: number
  vehicle: DriverVehicle | null
}

export type DriverOrderStatus = 'NEW' | 'ASSIGNED' | 'IN_PROGRESS' | 'DONE' | 'CANCELLED'

export interface DriverOrder {
  id: number
  loadingNodeName: string
  unloadingNodeName: string
  loadingDeadline: string
  deliveryDeadline: string
  status: DriverOrderStatus
  assignedDriverId: number | null
}

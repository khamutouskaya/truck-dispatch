export type DriverStatus = 'AVAILABLE' | 'ON_ROUTE' | 'RESTING' | 'OFF_DUTY'
export type LocationSource = 'MANUAL' | 'PHONE' | 'SIMULATION'
export type OrderStatus = 'NEW' | 'ASSIGNED' | 'IN_PROGRESS' | 'DONE' | 'CANCELLED'
export type VehicleType = 'TILT' | 'REFRIGERATOR' | 'TANKER' | 'FLATBED' | 'CONTAINER'

export interface MyDriver {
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
}

export interface MyVehicle {
  id: number
  registrationNumber: string
  type: VehicleType
  capacityKg: number
  volumeM3: number
}

export interface MyProfile {
  driver: MyDriver
  vehicle: MyVehicle | null
}

export interface MyOrder {
  id: number
  loadingNodeName: string
  unloadingNodeName: string
  cargoWeightKg: number
  cargoVolumeM3: number
  requiredVehicleType: VehicleType
  loadingDeadline: string
  deliveryDeadline: string
  status: OrderStatus
  createdAt: string
}

export interface LocationRequest {
  lat: number
  lon: number
}

export interface CityOption {
  id: number
  name: string
  lat: number
  lon: number
}

import type { StatusTone } from '@/shared/styles/tokens.ts'
import type { DriverStatus, LocationSource, OrderStatus, VehicleType } from './types.ts'

export const driverStatusLabels: Record<DriverStatus, string> = {
  AVAILABLE: 'Dostępny',
  ON_ROUTE: 'W trasie',
  RESTING: 'Odpoczynek',
  OFF_DUTY: 'Poza służbą',
}

export const driverStatusTones: Record<DriverStatus, StatusTone> = {
  AVAILABLE: 'positive',
  ON_ROUTE: 'progress',
  RESTING: 'neutral',
  OFF_DUTY: 'negative',
}

export const locationSourceLabels: Record<LocationSource, string> = {
  MANUAL: 'ręcznie',
  PHONE: 'telefon',
  SIMULATION: 'symulacja',
}

export const orderStatusLabels: Record<OrderStatus, string> = {
  NEW: 'Nowe',
  ASSIGNED: 'Przydzielone',
  IN_PROGRESS: 'W realizacji',
  DONE: 'Zakończone',
  CANCELLED: 'Anulowane',
}

export const orderStatusTones: Record<OrderStatus, StatusTone> = {
  NEW: 'info',
  ASSIGNED: 'positive',
  IN_PROGRESS: 'progress',
  DONE: 'neutral',
  CANCELLED: 'neutral',
}

export const vehicleTypeLabels: Record<VehicleType, string> = {
  TILT: 'Plandeka',
  REFRIGERATOR: 'Chłodnia',
  TANKER: 'Cysterna',
  FLATBED: 'Platforma',
  CONTAINER: 'Kontenerowa',
}

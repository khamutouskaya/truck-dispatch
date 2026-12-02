import type { StatusTone } from '@/shared/styles/tokens.ts'
import type { DriverOrderStatus, DriverStatus, LocationSource, VehicleType } from './types.ts'

export const driverStatuses: DriverStatus[] = ['AVAILABLE', 'ON_ROUTE', 'RESTING', 'OFF_DUTY']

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

export function driverFullName(driver: { firstName: string; lastName: string }): string {
  return `${driver.firstName} ${driver.lastName}`
}

export const vehicleTypeLabels: Record<VehicleType, string> = {
  TILT: 'Plandeka',
  REFRIGERATOR: 'Chłodnia',
  TANKER: 'Cysterna',
  FLATBED: 'Platforma',
  CONTAINER: 'Kontenerowa',
}

export const orderStatusLabels: Record<DriverOrderStatus, string> = {
  NEW: 'Nowe',
  ASSIGNED: 'Przydzielone',
  IN_PROGRESS: 'W realizacji',
  DONE: 'Zakończone',
  CANCELLED: 'Anulowane',
}

export const orderStatusTones: Record<DriverOrderStatus, StatusTone> = {
  NEW: 'info',
  ASSIGNED: 'positive',
  IN_PROGRESS: 'progress',
  DONE: 'neutral',
  CANCELLED: 'neutral',
}

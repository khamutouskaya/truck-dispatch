import type { VehicleType } from './types.ts'

export const vehicleTypes: VehicleType[] = ['TILT', 'REFRIGERATOR', 'TANKER', 'FLATBED', 'CONTAINER']

export const vehicleTypeLabels: Record<VehicleType, string> = {
  TILT: 'Plandeka',
  REFRIGERATOR: 'Chłodnia',
  TANKER: 'Cysterna',
  FLATBED: 'Platforma',
  CONTAINER: 'Kontenerowa',
}

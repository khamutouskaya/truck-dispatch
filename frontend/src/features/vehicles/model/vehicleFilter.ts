import type { Vehicle, VehicleType } from './types.ts'

export interface VehicleFilter {
  type: VehicleType | 'ALL'
  search: string
}

export const emptyVehicleFilter: VehicleFilter = { type: 'ALL', search: '' }

export function filterVehicles(vehicles: Vehicle[], filter: VehicleFilter): Vehicle[] {
  const search = filter.search.trim().toLowerCase()
  return vehicles.filter((vehicle) => {
    if (filter.type !== 'ALL' && vehicle.type !== filter.type) {
      return false
    }
    if (search === '') {
      return true
    }
    const haystack = `${vehicle.registrationNumber} ${vehicle.driverName ?? ''}`.toLowerCase()
    return haystack.includes(search)
  })
}

import { driverFullName } from './driverLabels.ts'
import type { Driver, DriverStatus } from './types.ts'

export interface DriverFilter {
  status: DriverStatus | 'ALL'
  search: string
}

export const emptyDriverFilter: DriverFilter = { status: 'ALL', search: '' }

export function filterDrivers(drivers: Driver[], filter: DriverFilter): Driver[] {
  const search = filter.search.trim().toLowerCase()
  return drivers.filter((driver) => {
    if (filter.status !== 'ALL' && driver.status !== filter.status) {
      return false
    }
    if (search === '') {
      return true
    }
    const haystack = `${driverFullName(driver)} ${driver.phone ?? ''}`.toLowerCase()
    return haystack.includes(search)
  })
}

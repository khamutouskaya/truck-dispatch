import { describe, expect, it } from 'vitest'
import { emptyDriverFilter, filterDrivers } from './driverFilter.ts'
import type { Driver, DriverStatus } from './types.ts'

function driver(
  id: number,
  firstName: string,
  lastName: string,
  status: DriverStatus,
  phone: string | null = null,
): Driver {
  return {
    id,
    firstName,
    lastName,
    phone,
    status,
    currentLat: null,
    currentLon: null,
    locationUpdatedAt: null,
    locationSource: null,
    drivingTimeTodayMin: 0,
    drivingTimeWeekMin: 0,
    continuousDrivingMin: 0,
    extendedDaysWeek: 0,
    drivingTimeLastWeekMin: 0,
    birthDate: null,
    pesel: null,
    idDocumentNumber: null,
    address: null,
    email: null,
    licenseNumber: null,
    licenseCategories: null,
    licenseValidUntil: null,
    driverCardNumber: null,
    driverCardValidUntil: null,
    medicalValidUntil: null,
    qualificationValidUntil: null,
    adr: false,
    adrValidUntil: null,
    hiredAt: null,
    emergencyContactName: null,
    emergencyContactPhone: null,
    notes: null,
  }
}

const drivers = [
  driver(1, 'Jan', 'Kowalski', 'AVAILABLE', '600 100 200'),
  driver(2, 'Piotr', 'Nowak', 'ON_ROUTE'),
  driver(3, 'Grzegorz', 'Szymański', 'AVAILABLE'),
]

function ids(result: Driver[]): number[] {
  return result.map((d) => d.id)
}

describe('filterDrivers', () => {
  it('returns everyone with an empty filter', () => {
    expect(ids(filterDrivers(drivers, emptyDriverFilter))).toEqual([1, 2, 3])
  })

  it('keeps only drivers with the chosen status', () => {
    expect(ids(filterDrivers(drivers, { status: 'AVAILABLE', search: '' }))).toEqual([1, 3])
  })

  it('searches the full name ignoring case and spaces around', () => {
    expect(ids(filterDrivers(drivers, { status: 'ALL', search: '  jan KOW ' }))).toEqual([1])
  })

  it('searches Polish letters and the phone number', () => {
    expect(ids(filterDrivers(drivers, { status: 'ALL', search: 'szymański' }))).toEqual([3])
    expect(ids(filterDrivers(drivers, { status: 'ALL', search: '100 200' }))).toEqual([1])
  })

  it('combines status and search', () => {
    expect(ids(filterDrivers(drivers, { status: 'ON_ROUTE', search: 'jan' }))).toEqual([])
  })
})

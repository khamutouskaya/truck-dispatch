import { describe, expect, it } from 'vitest'
import { emptyVehicleFilter, filterVehicles } from './vehicleFilter.ts'
import type { Vehicle, VehicleType } from './types.ts'

function vehicle(
  id: number,
  registrationNumber: string,
  type: VehicleType,
  driverName: string | null,
): Vehicle {
  return {
    id,
    registrationNumber,
    type,
    capacityKg: 24000,
    volumeM3: 90,
    heightM: 4,
    emptyWeightKg: 14000,
    driverId: driverName === null ? null : id,
    driverName,
    vin: null,
    brand: null,
    model: null,
    productionYear: null,
    inspectionValidUntil: null,
    insuranceValidUntil: null,
    tachographValidUntil: null,
    mileageKm: null,
    nextServiceDate: null,
    notes: null,
  }
}

const vehicles = [
  vehicle(1, 'WX 12345', 'TILT', 'Jan Kowalski'),
  vehicle(2, 'KR 23456', 'REFRIGERATOR', 'Piotr Nowak'),
  vehicle(3, 'EL 34567', 'TILT', null),
]

function ids(result: Vehicle[]): number[] {
  return result.map((v) => v.id)
}

describe('filterVehicles', () => {
  it('returns all vehicles with an empty filter', () => {
    expect(ids(filterVehicles(vehicles, emptyVehicleFilter))).toEqual([1, 2, 3])
  })

  it('keeps only the chosen body type', () => {
    expect(ids(filterVehicles(vehicles, { type: 'TILT', search: '' }))).toEqual([1, 3])
  })

  it('searches the registration number and the driver name ignoring case', () => {
    expect(ids(filterVehicles(vehicles, { type: 'ALL', search: 'kr 23' }))).toEqual([2])
    expect(ids(filterVehicles(vehicles, { type: 'ALL', search: ' KOWAL ' }))).toEqual([1])
  })

  it('combines type and search', () => {
    expect(ids(filterVehicles(vehicles, { type: 'REFRIGERATOR', search: 'jan' }))).toEqual([])
  })
})

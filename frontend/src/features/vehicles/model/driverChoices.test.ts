import { describe, expect, it } from 'vitest'
import { driverChoices } from './driverChoices.ts'
import type { DriverOption, Vehicle } from './types.ts'

const drivers: DriverOption[] = [
  { id: 1, name: 'Jan Kowalski' },
  { id: 2, name: 'Piotr Nowak' },
  { id: 3, name: 'Łukasz Adamski' },
]

function vehicleWithDriver(id: number, registrationNumber: string, driverId: number | null): Vehicle {
  return {
    id,
    registrationNumber,
    type: 'TILT',
    capacityKg: 24000,
    volumeM3: 90,
    heightM: 4,
    emptyWeightKg: 14000,
    driverId,
    driverName: null,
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

const vehicles = [vehicleWithDriver(10, 'WX 12345', 1), vehicleWithDriver(11, 'KR 23456', null)]

describe('driverChoices', () => {
  it('marks drivers who already have another vehicle', () => {
    const choices = driverChoices(drivers, vehicles, null)
    expect(choices.find((c) => c.id === 1)?.takenBy).toBe('WX 12345')
    expect(choices.find((c) => c.id === 2)?.takenBy).toBeNull()
  })

  it('does not block the driver of the vehicle being edited', () => {
    expect(driverChoices(drivers, vehicles, 10).find((c) => c.id === 1)?.takenBy).toBeNull()
  })

  it('sorts by name using Polish alphabet order (Ł after L)', () => {
    expect(driverChoices(drivers, [], null).map((c) => c.name)).toEqual([
      'Jan Kowalski',
      'Łukasz Adamski',
      'Piotr Nowak',
    ])
  })
})

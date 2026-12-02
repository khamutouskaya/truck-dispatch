import { describe, expect, it } from 'vitest'
import { driverPositions } from './driverPositions.ts'
import type { MapDriver } from './types.ts'

function driver(id: number, lat: number | null, lon: number | null): MapDriver {
  return {
    id,
    firstName: 'Jan',
    lastName: `K${id}`,
    status: 'AVAILABLE',
    currentLat: lat,
    currentLon: lon,
    locationUpdatedAt: null,
  }
}

describe('driverPositions', () => {
  it('skips drivers without a known location', () => {
    const result = driverPositions([driver(1, 52.2, 21.0), driver(2, null, null)], [])
    expect(result.map((p) => p.driver.id)).toEqual([1])
    expect(result[0].position).toEqual([52.2, 21.0])
  })

  it('adds the registration of the driver vehicle', () => {
    const result = driverPositions(
      [driver(1, 52.2, 21.0), driver(2, 50.0, 19.9)],
      [{ id: 10, registrationNumber: 'WX 12345', driverId: 1 }],
    )
    expect(result[0].vehicleRegistration).toBe('WX 12345')
    expect(result[1].vehicleRegistration).toBeNull()
  })
})

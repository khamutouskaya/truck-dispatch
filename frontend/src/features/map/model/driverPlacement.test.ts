import { describe, expect, it } from 'vitest'
import { placementChoices, roundPoint } from './driverPlacement.ts'
import type { DriverStatus, MapDriver } from './types.ts'

function driver(id: number, lastName: string, status: DriverStatus): MapDriver {
  return {
    id,
    firstName: 'Jan',
    lastName,
    status,
    currentLat: null,
    currentLon: null,
    locationUpdatedAt: null,
  }
}

describe('placementChoices', () => {
  it('sorts by last name in Polish order and blocks drivers on route', () => {
    const choices = placementChoices([
      driver(1, 'Żak', 'AVAILABLE'),
      driver(2, 'Ćwik', 'ON_ROUTE'),
      driver(3, 'Nowak', 'RESTING'),
    ])
    expect(choices.map((c) => c.driver.lastName)).toEqual(['Ćwik', 'Nowak', 'Żak'])
    expect(choices.map((c) => c.disabled)).toEqual([true, false, false])
  })
})

describe('roundPoint', () => {
  it('rounds to four decimal places', () => {
    expect(roundPoint([52.229676, 21.012228])).toEqual([52.2297, 21.0122])
  })
})

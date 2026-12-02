import { describe, expect, it } from 'vitest'
import { emptyRouteForm, toRouteQuery } from './routeForm.ts'

describe('toRouteQuery', () => {
  it('returns null until start, destination and vehicle are chosen', () => {
    expect(toRouteQuery(emptyRouteForm)).toBeNull()
    expect(toRouteQuery({ ...emptyRouteForm, fromNodeId: '1', toNodeId: '2' })).toBeNull()
  })

  it('returns null when start equals destination', () => {
    expect(toRouteQuery({ fromNodeId: '3', toNodeId: '3', vehicleId: '1', loaded: true })).toBeNull()
  })

  it('converts ids to numbers', () => {
    expect(toRouteQuery({ fromNodeId: '1', toNodeId: '7', vehicleId: '4', loaded: false })).toEqual({
      fromNodeId: 1,
      toNodeId: 7,
      vehicleId: 4,
      loaded: false,
    })
  })
})

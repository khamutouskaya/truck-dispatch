import { describe, expect, it } from 'vitest'
import { emptyRouteForm, toRouteQuery } from './routeForm.ts'

describe('toRouteQuery', () => {
  it('returns null until start, destination and vehicle are chosen', () => {
    expect(toRouteQuery(emptyRouteForm)).toBeNull()
    expect(toRouteQuery({ ...emptyRouteForm, fromNodeId: '1', toNodeId: '2' })).toBeNull()
  })

  it('returns null when start equals destination', () => {
    expect(toRouteQuery({ ...emptyRouteForm, fromNodeId: '3', toNodeId: '3', vehicleId: '1' })).toBeNull()
  })

  it('converts ids to numbers', () => {
    expect(
      toRouteQuery({
        fromNodeId: '1',
        toNodeId: '7',
        vehicleId: '4',
        loaded: false,
        mode: 'FASTEST',
        avoidTolls: true,
      }),
    ).toEqual({
      fromNodeId: 1,
      toNodeId: 7,
      vehicleId: 4,
      loaded: false,
      mode: 'FASTEST',
      avoidTolls: true,
    })
  })

  it('searches for the shortest route with toll roads by default', () => {
    expect(emptyRouteForm.mode).toBe('SHORTEST')
    expect(emptyRouteForm.avoidTolls).toBe(false)
    expect(toRouteQuery({ ...emptyRouteForm, fromNodeId: '1', toNodeId: '2', vehicleId: '3' })?.mode).toBe('SHORTEST')
  })
})

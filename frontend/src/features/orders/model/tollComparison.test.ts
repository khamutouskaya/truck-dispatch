import { describe, expect, it } from 'vitest'
import { describeDifference, describeVariant, tollDecision } from './tollComparison.ts'
import type { TollComparison } from './types.ts'

const withTolls = {
  distanceKm: 341.2,
  timeMin: 262,
  tollDistanceKm: 250.4,
  nodeNames: ['Warszawa', 'Gdańsk'],
}
const withoutTolls = {
  distanceKm: 704.4,
  timeMin: 604,
  tollDistanceKm: 0,
  nodeNames: ['Warszawa', 'Toruń', 'Gdańsk'],
}

const comparison: TollComparison = {
  routeMode: 'SHORTEST',
  withTolls,
  withoutTolls,
  extraDistanceKm: 363.2,
  extraTimeMin: 342,
  extraDistancePct: 106.4,
}

describe('tollDecision', () => {
  it('asks the dispatcher when both routes exist and the route uses toll roads', () => {
    expect(tollDecision(comparison)).toBe('choose')
  })

  it('needs no decision when the route has no toll roads anyway', () => {
    expect(
      tollDecision({
        ...comparison,
        withTolls: { ...withTolls, tollDistanceKm: 0 },
      }),
    ).toBe('none')
  })

  it('offers only toll roads when no free route exists', () => {
    expect(
      tollDecision({
        ...comparison,
        withoutTolls: null,
        extraDistanceKm: null,
      }),
    ).toBe('tollsOnly')
  })
})

describe('describe', () => {
  it('describes a route with its toll part', () => {
    expect(describeVariant(withTolls)).toBe('341 km, 4 h 22 min, w tym 250 km płatnych (Warszawa → Gdańsk)')
  })

  it('describes how much longer the free route is', () => {
    expect(describeDifference(comparison)).toBe('Trasa bez opłat jest dłuższa o 363 km (+106%) i o 5 h 42 min.')
  })

  it('has no difference without a free route', () => {
    expect(
      describeDifference({
        ...comparison,
        extraDistanceKm: null,
        extraTimeMin: null,
        extraDistancePct: null,
      }),
    ).toBeNull()
  })
})

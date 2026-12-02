import { describe, expect, it } from 'vitest'
import { deviationPercent, formatDeviation, plannedTrip, routeDescription } from './orderRoute.ts'
import type { AssignmentDecision, OrderRouteEdge, RankedCandidate, RouteLeg } from './types.ts'

function edge(seq: number, from: string, to: string, leg: RouteLeg = 'EMPTY'): OrderRouteEdge {
  return {
    seq,
    leg,
    edgeId: seq,
    fromNodeName: from,
    toNodeName: to,
    roadType: 'MOTORWAY',
    distanceKm: 100,
    plannedTimeMin: 75,
    baseTimeMin: 75,
    plannedDelayFactor: 1,
    actualTimeMin: null,
    delayFactorBefore: null,
    delayFactorAfter: null,
    geometryLatLon: [],
  }
}

function candidate(assigned: boolean): RankedCandidate {
  return {
    rank: assigned ? 1 : 2,
    driverId: assigned ? 1 : 2,
    driverName: 'Jan Kowalski',
    vehicleRegistration: 'WX 1',
    score: 1,
    assigned,
    values: {},
    trip: {
      distanceToLoadingKm: 40,
      firstMileKm: 0,
      loadedDistanceKm: 300,
      emptyDrivingMin: 30,
      loadedDrivingMin: 240,
      arrivalAtLoading: '2026-11-26T10:30:00',
      finish: '2026-11-26T16:00:00',
      breakCount: 1,
      restCount: 0,
      remainingDrivingTodayMin: 200,
    },
  }
}

function decision(ranking: RankedCandidate[]): AssignmentDecision {
  return {
    orderId: 1,
    evaluatedAt: '2026-11-26T10:00:00',
    assignedDriverId: null,
    criteria: [],
    ranking,
    rejected: [],
  }
}

describe('routeDescription', () => {
  it('marks the loading and unloading points after an empty drive', () => {
    expect(
      routeDescription([
        edge(0, 'Kraków', 'Katowice', 'EMPTY'),
        edge(1, 'Katowice', 'Kraków', 'LOADED'),
      ]),
    ).toBe('Kraków → Katowice (załadunek) → Kraków (rozładunek)')
  })

  it('marks the start as loading when the driver already stands there', () => {
    expect(
      routeDescription([
        edge(0, 'Warszawa', 'Stryków', 'LOADED'),
        edge(1, 'Stryków', 'Łódź', 'LOADED'),
      ]),
    ).toBe('Warszawa (załadunek) → Stryków → Łódź (rozładunek)')
  })

  it('is empty without edges', () => {
    expect(routeDescription([])).toBe('')
  })
})

describe('deviationPercent', () => {
  it('is positive when the trip took longer than planned', () => {
    expect(deviationPercent(100, 110)).toBeCloseTo(10)
  })

  it('is negative when the trip was faster', () => {
    expect(deviationPercent(200, 150)).toBeCloseTo(-25)
  })

  it('is null when there was no plan', () => {
    expect(deviationPercent(0, 50)).toBeNull()
  })
})

describe('plannedTrip', () => {
  it('takes the winner duration from the decision to the finish and both distances', () => {
    expect(plannedTrip(decision([candidate(false), candidate(true)]))).toEqual({ durationMin: 360, distanceKm: 340 })
  })

  it('is null without a winner or decision', () => {
    expect(plannedTrip(decision([candidate(false)]))).toBeNull()
    expect(plannedTrip(null)).toBeNull()
  })
})

describe('formatDeviation', () => {
  it('shows the sign and rounds to whole percent', () => {
    expect(formatDeviation(12.4)).toBe('+12%')
    expect(formatDeviation(-7.6)).toBe('−8%')
    expect(formatDeviation(0.2)).toBe('0%')
  })

  it('shows a dash without a plan', () => {
    expect(formatDeviation(null)).toBe('—')
  })
})

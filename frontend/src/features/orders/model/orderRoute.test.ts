import { describe, expect, it } from 'vitest'
import { deviationPercent, formatDeviation, kmByRoadClass, plannedTrip, routeStops } from './orderRoute.ts'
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

describe('routeStops', () => {
  it('gives every city its role on the route', () => {
    expect(
      routeStops([
        edge(0, 'Kraków', 'Katowice', 'EMPTY'),
        edge(1, 'Katowice', 'Opole', 'LOADED'),
        edge(2, 'Opole', 'Wrocław', 'LOADED'),
      ]),
    ).toEqual([
      { name: 'Kraków', role: 'start' },
      { name: 'Katowice', role: 'loading' },
      { name: 'Opole', role: 'via' },
      { name: 'Wrocław', role: 'unloading' },
    ])
  })

  it('starts at the loading point when the driver already stands there', () => {
    expect(routeStops([edge(0, 'Warszawa', 'Łódź', 'LOADED')]).map((stop) => stop.role)).toEqual([
      'loading',
      'unloading',
    ])
  })
})

describe('kmByRoadClass', () => {
  it('splits kilometres into motorways with expressways and other roads', () => {
    const national = { ...edge(1, 'B', 'C'), roadType: 'NATIONAL' as const, distanceKm: 40 }
    expect(kmByRoadClass([edge(0, 'A', 'B'), national])).toEqual({ fastKm: 100, otherKm: 40 })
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

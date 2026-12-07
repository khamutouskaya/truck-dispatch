import { describe, expect, it } from 'vitest'
import { extensionNotice } from './extensionNotice.ts'
import type { AssignmentDecision, RankedCandidate } from './types.ts'

function candidate(driverName: string, assigned: boolean, extensionCount?: number): RankedCandidate {
  return {
    rank: assigned ? 1 : 2,
    driverId: assigned ? 1 : 2,
    driverName,
    vehicleRegistration: 'WX 12345',
    score: 0.8,
    assigned,
    values: {},
    trip: {
      distanceToLoadingKm: 10,
      firstMileKm: 2,
      loadedDistanceKm: 300,
      emptyDrivingMin: 12,
      loadedDrivingMin: 240,
      arrivalAtLoading: '2026-12-01T08:12:00',
      finish: '2026-12-01T14:00:00',
      breakCount: 0,
      restCount: 0,
      extensionCount,
      remainingDrivingTodayMin: 0,
    },
  }
}

function decision(...ranking: RankedCandidate[]): AssignmentDecision {
  return {
    orderId: 1,
    evaluatedAt: '2026-12-01T08:00:00',
    assignedDriverId: 1,
    criteria: [],
    ranking,
    rejected: [],
  }
}

describe('extensionNotice', () => {
  it('warns when the assigned driver has to drive ten hours', () => {
    expect(extensionNotice(decision(candidate('Jan Kowalski', true, 1)))).toContain('Jan Kowalski')
  })

  it('stays silent for a normal day or an old decision without the field', () => {
    expect(extensionNotice(decision(candidate('Jan Kowalski', true, 0)))).toBeNull()
    expect(extensionNotice(decision(candidate('Jan Kowalski', true)))).toBeNull()
    expect(extensionNotice(decision(candidate('Jan Kowalski', false, 1)))).toBeNull()
    expect(extensionNotice(null)).toBeNull()
  })
})

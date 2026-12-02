import { describe, expect, it } from 'vitest'
import { decisionOutcome } from './decisionOutcome.ts'
import type { AssignmentDecision, RankedCandidate } from './types.ts'

function candidate(rank: number, assigned: boolean): RankedCandidate {
  return {
    rank,
    driverId: rank,
    driverName: `Kierowca ${rank}`,
    vehicleRegistration: `WX 1000${rank}`,
    score: 1 / rank,
    assigned,
    values: {},
    trip: {
      distanceToLoadingKm: 0,
      firstMileKm: 0,
      loadedDistanceKm: 0,
      emptyDrivingMin: 0,
      loadedDrivingMin: 0,
      arrivalAtLoading: '2026-11-18T10:00:00',
      finish: '2026-11-18T18:00:00',
      breakCount: 0,
      restCount: 0,
      remainingDrivingTodayMin: 0,
    },
  }
}

function decision(ranking: RankedCandidate[], rejectedCount: number): AssignmentDecision {
  return {
    orderId: 7,
    evaluatedAt: '2026-11-18T09:30:00',
    assignedDriverId: ranking.find((c) => c.assigned)?.driverId ?? null,
    criteria: [],
    ranking,
    rejected: Array.from({ length: rejectedCount }, (_, i) => ({
      driverId: 100 + i,
      driverName: 'X',
      vehicleRegistration: null,
      reason: 'TYPE' as const,
      reasons: ['TYPE' as const],
    })),
  }
}

describe('decisionOutcome', () => {
  it('says the algorithm has not run yet when there is no decision', () => {
    expect(decisionOutcome(null).severity).toBe('info')
  })

  it('names the winner with score and counts', () => {
    const outcome = decisionOutcome(decision([candidate(1, true), candidate(2, false)], 3))
    expect(outcome.severity).toBe('success')
    expect(outcome.message).toContain('Kierowca 1 (WX 10001), wynik 1,000')
    expect(outcome.message).toContain('Ocenionych kandydatów: 2, odrzuconych: 3.')
  })

  it('warns when nobody passed the filters', () => {
    const outcome = decisionOutcome(decision([], 4))
    expect(outcome.severity).toBe('warning')
    expect(outcome.message).toContain('odrzuconych: 4')
  })
})

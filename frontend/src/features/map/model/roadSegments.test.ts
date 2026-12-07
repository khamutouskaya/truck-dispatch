import { describe, expect, it } from 'vitest'
import { toRoadSegments } from './roadSegments.ts'
import type { RoadEdge } from './types.ts'

function edge(id: number, from: number, to: number, delayFactor: number): RoadEdge {
  return {
    id,
    fromNodeId: from,
    fromNodeName: `N${from}`,
    toNodeId: to,
    toNodeName: `N${to}`,
    distanceKm: 100,
    roadType: 'MOTORWAY',
    terrain: 'FLAT',
    maxWeightT: null,
    maxHeightM: null,
    ascentM: 0,
    descentM: 0,
    toll: false,
    baseTimeEmptyMin: 75,
    baseTimeLoadedMin: 75,
    delayFactor,
    geometryLatLon: [],
  }
}

describe('toRoadSegments', () => {
  it('joins both directions of one road into a single segment', () => {
    const segments = toRoadSegments([edge(1, 1, 2, 1.0), edge(2, 2, 1, 1.0), edge(3, 2, 3, 1.0)])
    expect(segments).toHaveLength(2)
    expect(segments[0].forward.id).toBe(1)
    expect(segments[0].backward?.id).toBe(2)
    expect(segments[1].backward).toBeNull()
  })

  it('colours the segment by the slower direction', () => {
    const [segment] = toRoadSegments([edge(1, 1, 2, 1.0), edge(2, 2, 1, 1.45)])
    expect(segment.delayFactor).toBe(1.45)
  })
})

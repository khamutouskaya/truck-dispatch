import type { RoadEdge } from './types.ts'

export interface RoadSegment {
  key: string
  forward: RoadEdge
  backward: RoadEdge | null
  delayFactor: number
}

export function toRoadSegments(edges: RoadEdge[]): RoadSegment[] {
  const byKey = new Map<string, RoadSegment>()
  for (const edge of edges) {
    const low = Math.min(edge.fromNodeId, edge.toNodeId)
    const high = Math.max(edge.fromNodeId, edge.toNodeId)
    const key = `${low}-${high}`
    const segment = byKey.get(key)
    if (segment === undefined) {
      byKey.set(key, { key, forward: edge, backward: null, delayFactor: edge.delayFactor })
    } else {
      segment.backward = edge
      segment.delayFactor = Math.max(segment.delayFactor, edge.delayFactor)
    }
  }
  return [...byKey.values()]
}

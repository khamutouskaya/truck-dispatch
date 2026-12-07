import type { AssignmentDecision, OrderRouteEdge } from './types.ts'

export interface PlannedTrip {
  durationMin: number
  distanceKm: number
}

export type StopRole = 'start' | 'loading' | 'unloading' | 'via'

export interface RouteStop {
  name: string
  role: StopRole
}

export function routeStops(edges: OrderRouteEdge[]): RouteStop[] {
  if (edges.length === 0) {
    return []
  }
  const loadingIndex = edges.filter((edge) => edge.leg === 'EMPTY').length
  const names = [edges[0].fromNodeName, ...edges.map((edge) => edge.toNodeName)]
  return names.map((name, index) => {
    if (index === loadingIndex) {
      return { name, role: 'loading' }
    }
    if (index === names.length - 1) {
      return { name, role: 'unloading' }
    }
    return { name, role: index === 0 ? 'start' : 'via' }
  })
}

export function kmByRoadClass(edges: OrderRouteEdge[]): { fastKm: number; otherKm: number } {
  let fastKm = 0
  let otherKm = 0
  for (const edge of edges) {
    if (edge.roadType === 'MOTORWAY' || edge.roadType === 'EXPRESSWAY') {
      fastKm += edge.distanceKm
    } else {
      otherKm += edge.distanceKm
    }
  }
  return { fastKm, otherKm }
}

export function deviationPercent(planned: number, actual: number): number | null {
  if (planned <= 0) {
    return null
  }
  return ((actual - planned) / planned) * 100
}

export function plannedTrip(decision: AssignmentDecision | null): PlannedTrip | null {
  const winner = decision?.ranking.find((candidate) => candidate.assigned)
  if (decision === null || winner === undefined) {
    return null
  }
  const durationMs = new Date(winner.trip.finish).getTime() - new Date(decision.evaluatedAt).getTime()
  return {
    durationMin: durationMs / 60_000,
    distanceKm: winner.trip.distanceToLoadingKm + winner.trip.loadedDistanceKm,
  }
}

export function formatDeviation(percent: number | null): string {
  if (percent === null) {
    return '—'
  }
  const rounded = Math.round(percent)
  if (rounded === 0) {
    return '0%'
  }
  return `${rounded > 0 ? '+' : '−'}${Math.abs(rounded)}%`
}

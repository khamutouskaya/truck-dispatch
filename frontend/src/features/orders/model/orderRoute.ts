import type { AssignmentDecision, OrderRouteEdge } from './types.ts'

export interface PlannedTrip {
  durationMin: number
  distanceKm: number
}

export function routeDescription(edges: OrderRouteEdge[]): string {
  if (edges.length === 0) {
    return ''
  }
  const loadingIndex = edges.filter((edge) => edge.leg === 'EMPTY').length
  const cities = [edges[0].fromNodeName, ...edges.map((edge) => edge.toNodeName)]
  const lastIndex = cities.length - 1
  return cities
    .map((city, index) => {
      if (index === loadingIndex) {
        return `${city} (załadunek)`
      }
      return index === lastIndex ? `${city} (rozładunek)` : city
    })
    .join(' → ')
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

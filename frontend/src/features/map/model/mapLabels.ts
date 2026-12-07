import { colors, statusTones, type StatusTone } from '@/shared/styles/tokens.ts'
import type { DriverStatus, OrderStatus, RoadType, RouteAlgorithm, RouteMode, Terrain } from './types.ts'

export type DelayLevel = 'free' | 'slow' | 'jam'

export function delayLevel(delayFactor: number): DelayLevel {
  if (delayFactor < 1.1) {
    return 'free'
  }
  if (delayFactor < 1.3) {
    return 'slow'
  }
  return 'jam'
}

export const delayLevelLabels: Record<DelayLevel, string> = {
  free: 'płynnie (< 1,1)',
  slow: 'wolniej (1,1–1,3)',
  jam: 'korki (≥ 1,3)',
}

const delayLevelTones: Record<DelayLevel, StatusTone> = {
  free: 'positive',
  slow: 'progress',
  jam: 'negative',
}

export function delayColor(level: DelayLevel): string {
  return statusTones[delayLevelTones[level]].text
}

export const roadTypeLabels: Record<RoadType, string> = {
  MOTORWAY: 'autostrada',
  EXPRESSWAY: 'droga ekspresowa',
  NATIONAL: 'droga krajowa',
  REGIONAL: 'droga wojewódzka',
  LOCAL: 'droga lokalna',
}

export function isFastRoad(roadType: RoadType): boolean {
  return roadType === 'MOTORWAY' || roadType === 'EXPRESSWAY'
}

export const fastRoadColor = statusTones.positive.text
export const otherRoadColor = statusTones.neutral.text

export function roadColor(roadType: RoadType, delayFactor: number): string {
  const level = delayLevel(delayFactor)
  if (level !== 'free') {
    return delayColor(level)
  }
  return isFastRoad(roadType) ? fastRoadColor : otherRoadColor
}

export const roadTypeWeights: Record<RoadType, number> = {
  MOTORWAY: 5,
  EXPRESSWAY: 4,
  NATIONAL: 3,
  REGIONAL: 2.5,
  LOCAL: 2,
}

export const algorithmLabels: Record<RouteAlgorithm, string> = {
  DIJKSTRA: 'Dijkstra',
  ASTAR: 'A*',
}

export const driverStatusLabels: Record<DriverStatus, string> = {
  AVAILABLE: 'Dostępny',
  ON_ROUTE: 'W trasie',
  RESTING: 'Odpoczynek',
  OFF_DUTY: 'Poza służbą',
}

export const driverStatusTones: Record<DriverStatus, StatusTone> = {
  AVAILABLE: 'positive',
  ON_ROUTE: 'progress',
  RESTING: 'neutral',
  OFF_DUTY: 'negative',
}

export const orderStatusLabels: Record<OrderStatus, string> = {
  NEW: 'Nowe',
  ASSIGNED: 'Przydzielone',
  IN_PROGRESS: 'W realizacji',
  DONE: 'Zakończone',
  CANCELLED: 'Anulowane',
}

export const orderStatusTones: Record<OrderStatus, StatusTone> = {
  NEW: 'info',
  ASSIGNED: 'positive',
  IN_PROGRESS: 'progress',
  DONE: 'neutral',
  CANCELLED: 'neutral',
}

export function isTrackLive(status: OrderStatus): boolean {
  return status === 'ASSIGNED' || status === 'IN_PROGRESS'
}

export function hasTrack(status: OrderStatus): boolean {
  return status === 'ASSIGNED' || status === 'IN_PROGRESS' || status === 'DONE'
}

export const routeColor = statusTones.info.text
export const trackColor = colors.primary

export const highlightedDriverColor = colors.danger

export const terrainLabels: Record<Terrain, string> = {
  FLAT: 'płaski',
  HILLY: 'pagórkowaty',
  MOUNTAIN: 'górski',
}

export const routeModeLabels: Record<RouteMode, string> = {
  SHORTEST: 'Najkrótsza',
  FASTEST: 'Najszybsza',
}

export const closureColor = statusTones.negative.text

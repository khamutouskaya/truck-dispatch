import type { StatusTone } from '@/shared/styles/tokens.ts'
import type { StopRole } from './orderRoute.ts'
import type { OrderStatus, RoadType, RouteLeg, RouteMode, VehicleType } from './types.ts'

export const orderStatuses: OrderStatus[] = ['NEW', 'ASSIGNED', 'IN_PROGRESS', 'DONE', 'CANCELLED']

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

export const vehicleTypes: VehicleType[] = ['TILT', 'REFRIGERATOR', 'TANKER', 'FLATBED', 'CONTAINER']

export const vehicleTypeLabels: Record<VehicleType, string> = {
  TILT: 'Plandeka',
  REFRIGERATOR: 'Chłodnia',
  TANKER: 'Cysterna',
  FLATBED: 'Platforma',
  CONTAINER: 'Kontenerowa',
}

export function canCancel(status: OrderStatus): boolean {
  return status === 'NEW' || status === 'ASSIGNED'
}

export const roadTypeLabels: Record<RoadType, string> = {
  MOTORWAY: 'autostrada',
  EXPRESSWAY: 'droga ekspresowa',
  NATIONAL: 'droga krajowa',
  REGIONAL: 'droga wojewódzka',
  LOCAL: 'droga lokalna',
}

export const routeLegLabels: Record<RouteLeg, string> = {
  EMPTY: 'dojazd pusty',
  LOADED: 'z ładunkiem',
}

export const routeModes: RouteMode[] = ['SHORTEST', 'FASTEST']

export const routeModeLabels: Record<RouteMode, string> = {
  SHORTEST: 'Najkrótsza',
  FASTEST: 'Najszybsza',
}

export function tollPolicyLabel(avoidTolls: boolean): string {
  return avoidTolls ? 'bez dróg płatnych' : 'dozwolone'
}

export const stopRoleLabels: Record<StopRole, string> = {
  start: 'start kierowcy',
  loading: 'załadunek',
  unloading: 'rozładunek',
  via: '',
}

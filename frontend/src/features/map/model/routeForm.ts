import type { RouteMode, RouteQuery } from './types.ts'

export interface RouteFormValues {
  fromNodeId: string
  toNodeId: string
  vehicleId: string
  loaded: boolean
  mode: RouteMode
  avoidTolls: boolean
}

export const emptyRouteForm: RouteFormValues = {
  fromNodeId: '',
  toNodeId: '',
  vehicleId: '',
  loaded: true,
  mode: 'SHORTEST',
  avoidTolls: false,
}

export function toRouteQuery(values: RouteFormValues): RouteQuery | null {
  if (values.fromNodeId === '' || values.toNodeId === '' || values.vehicleId === '') {
    return null
  }
  if (values.fromNodeId === values.toNodeId) {
    return null
  }
  return {
    fromNodeId: Number(values.fromNodeId),
    toNodeId: Number(values.toNodeId),
    vehicleId: Number(values.vehicleId),
    loaded: values.loaded,
    mode: values.mode,
    avoidTolls: values.avoidTolls,
  }
}

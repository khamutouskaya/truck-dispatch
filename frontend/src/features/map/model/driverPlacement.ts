import type { DriverStatus, LatLon, MapDriver } from './types.ts'

export interface Placement {
  driverId: number | null
  point: LatLon | null
}

export const emptyPlacement: Placement = { driverId: null, point: null }

export interface PlacementChoice {
  driver: MapDriver
  disabled: boolean
}

const BLOCKED: DriverStatus[] = ['ON_ROUTE']

export function placementChoices(drivers: MapDriver[]): PlacementChoice[] {
  return [...drivers]
    .sort((a, b) => `${a.lastName} ${a.firstName}`.localeCompare(`${b.lastName} ${b.firstName}`, 'pl'))
    .map((driver) => ({ driver, disabled: BLOCKED.includes(driver.status) }))
}

export function roundPoint([lat, lon]: LatLon): LatLon {
  return [Math.round(lat * 10_000) / 10_000, Math.round(lon * 10_000) / 10_000]
}

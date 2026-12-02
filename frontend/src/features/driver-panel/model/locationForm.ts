import { toFormNumber } from '@/shared/lib/numbers.ts'
import type { LocationRequest, MyDriver } from './types.ts'

export interface LocationFormValues {
  lat: string
  lon: string
}

export type LocationFormErrors = Partial<Record<keyof LocationFormValues, string>>

export function parseCoordinate(value: string): number | null {
  const text = value.trim()
  if (!/^-?\d+([.,]\d+)?$/.test(text)) {
    return null
  }
  return Number(text.replace(',', '.'))
}

export function locationToForm(driver: MyDriver): LocationFormValues {
  return {
    lat: driver.currentLat === null ? '' : toFormNumber(driver.currentLat),
    lon: driver.currentLon === null ? '' : toFormNumber(driver.currentLon),
  }
}

export function validateLocation(values: LocationFormValues): LocationFormErrors {
  const errors: LocationFormErrors = {}
  const lat = parseCoordinate(values.lat)
  const lon = parseCoordinate(values.lon)
  if (lat === null || lat < -90 || lat > 90) {
    errors.lat = 'Podaj szerokość od -90 do 90'
  }
  if (lon === null || lon < -180 || lon > 180) {
    errors.lon = 'Podaj długość od -180 do 180'
  }
  return errors
}

export function formToLocationRequest(values: LocationFormValues): LocationRequest {
  return { lat: parseCoordinate(values.lat) ?? 0, lon: parseCoordinate(values.lon) ?? 0 }
}

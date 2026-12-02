import {
  parseNonNegativeInteger,
  parsePositiveInteger,
  parsePositiveNumber,
  toFormNumber,
} from '@/shared/lib/numbers.ts'
import type { Vehicle, VehicleRequest, VehicleType } from './types.ts'

export interface VehicleFormValues {
  registrationNumber: string
  type: VehicleType | ''
  capacityKg: string
  volumeM3: string
  heightM: string
  emptyWeightKg: string
  driverId: string
  vin: string
  brand: string
  model: string
  productionYear: string
  inspectionValidUntil: string
  insuranceValidUntil: string
  tachographValidUntil: string
  mileageKm: string
  nextServiceDate: string
  notes: string
}

export type VehicleFormErrors = Partial<Record<keyof VehicleFormValues, string>>

export const emptyVehicleForm: VehicleFormValues = {
  registrationNumber: '',
  type: '',
  capacityKg: '',
  volumeM3: '',
  heightM: '',
  emptyWeightKg: '',
  driverId: '',
  vin: '',
  brand: '',
  model: '',
  productionYear: '',
  inspectionValidUntil: '',
  insuranceValidUntil: '',
  tachographValidUntil: '',
  mileageKm: '',
  nextServiceDate: '',
  notes: '',
}

const REGISTRATION_PATTERN = /^[A-Z]{2,3} [A-Z0-9]{4,5}$/
const VIN_PATTERN = /^[A-HJ-NPR-Z0-9]{17}$/

function textOrNull(value: string): string | null {
  const trimmed = value.trim()
  return trimmed === '' ? null : trimmed
}

function numberText(value: number | null): string {
  return value === null ? '' : String(value)
}

export function normalizeRegistration(value: string): string {
  return value.trim().replace(/\s+/g, ' ').toUpperCase()
}

export function vehicleToForm(vehicle: Vehicle): VehicleFormValues {
  return {
    registrationNumber: vehicle.registrationNumber,
    type: vehicle.type,
    capacityKg: String(vehicle.capacityKg),
    volumeM3: toFormNumber(vehicle.volumeM3),
    heightM: toFormNumber(vehicle.heightM),
    emptyWeightKg: String(vehicle.emptyWeightKg),
    driverId: vehicle.driverId === null ? '' : String(vehicle.driverId),
    vin: vehicle.vin ?? '',
    brand: vehicle.brand ?? '',
    model: vehicle.model ?? '',
    productionYear: numberText(vehicle.productionYear),
    inspectionValidUntil: vehicle.inspectionValidUntil ?? '',
    insuranceValidUntil: vehicle.insuranceValidUntil ?? '',
    tachographValidUntil: vehicle.tachographValidUntil ?? '',
    mileageKm: numberText(vehicle.mileageKm),
    nextServiceDate: vehicle.nextServiceDate ?? '',
    notes: vehicle.notes ?? '',
  }
}

export function validateVehicleForm(values: VehicleFormValues): VehicleFormErrors {
  const errors: VehicleFormErrors = {}
  const registration = normalizeRegistration(values.registrationNumber)

  if (registration === '') {
    errors.registrationNumber = 'Numer rejestracyjny jest wymagany.'
  } else if (!REGISTRATION_PATTERN.test(registration)) {
    errors.registrationNumber = 'Format: 2–3 litery, spacja, 4–5 liter lub cyfr (np. WX 12345).'
  }
  if (values.type === '') {
    errors.type = 'Wybierz typ nadwozia.'
  }
  if (parsePositiveInteger(values.capacityKg) === null) {
    errors.capacityKg = 'Podaj ładowność w kg — liczba całkowita większa od 0.'
  }
  if (parsePositiveNumber(values.volumeM3) === null) {
    errors.volumeM3 = 'Podaj objętość w m³ — liczba większa od 0.'
  }
  if (parsePositiveNumber(values.heightM) === null) {
    errors.heightM = 'Podaj wysokość w m — liczba większa od 0.'
  }
  if (parsePositiveInteger(values.emptyWeightKg) === null) {
    errors.emptyWeightKg = 'Podaj masę własną w kg — liczba całkowita większa od 0.'
  }
  const vin = values.vin.trim().toUpperCase()
  if (vin !== '' && !VIN_PATTERN.test(vin)) {
    errors.vin = 'VIN ma 17 znaków: cyfry i litery bez I, O, Q.'
  }
  const year = values.productionYear.trim()
  const yearNumber = parsePositiveInteger(year)
  if (year !== '' && (yearNumber === null || yearNumber < 1950 || yearNumber > 2100)) {
    errors.productionYear = 'Rok produkcji: liczba od 1950 do 2100.'
  }
  if (values.mileageKm.trim() !== '' && parseNonNegativeInteger(values.mileageKm) === null) {
    errors.mileageKm = 'Przebieg w km — liczba całkowita, co najmniej 0.'
  }
  if (values.notes.trim().length > 1000) {
    errors.notes = 'Najwyżej 1000 znaków.'
  }
  for (const field of ['brand', 'model'] as const) {
    if (values[field].trim().length > 50) {
      errors[field] = 'Najwyżej 50 znaków.'
    }
  }
  return errors
}

export function formToVehicleRequest(values: VehicleFormValues): VehicleRequest {
  if (values.type === '') {
    throw new Error('Vehicle type must be validated before building the request')
  }
  return {
    registrationNumber: normalizeRegistration(values.registrationNumber),
    type: values.type,
    capacityKg: parsePositiveNumber(values.capacityKg) ?? 0,
    volumeM3: parsePositiveNumber(values.volumeM3) ?? 0,
    heightM: parsePositiveNumber(values.heightM) ?? 0,
    emptyWeightKg: parsePositiveNumber(values.emptyWeightKg) ?? 0,
    driverId: values.driverId === '' ? null : Number(values.driverId),
    vin: textOrNull(values.vin.toUpperCase()),
    brand: textOrNull(values.brand),
    model: textOrNull(values.model),
    productionYear: values.productionYear.trim() === '' ? null : parsePositiveInteger(values.productionYear),
    inspectionValidUntil: textOrNull(values.inspectionValidUntil),
    insuranceValidUntil: textOrNull(values.insuranceValidUntil),
    tachographValidUntil: textOrNull(values.tachographValidUntil),
    mileageKm: values.mileageKm.trim() === '' ? null : parseNonNegativeInteger(values.mileageKm),
    nextServiceDate: textOrNull(values.nextServiceDate),
    notes: textOrNull(values.notes),
  }
}

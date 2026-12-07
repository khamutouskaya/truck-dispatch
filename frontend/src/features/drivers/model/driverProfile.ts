import type { Driver, DriverRequest } from './types.ts'

export const CONTINUOUS_LIMIT_MIN = 270
export const DAILY_LIMIT_MIN = 540
export const EXTENDED_DAILY_LIMIT_MIN = 600
export const WEEKLY_LIMIT_MIN = 3360
export const FORTNIGHT_LIMIT_MIN = 5400
export const MAX_EXTENDED_DAYS = 2

export interface DrivingLimit {
  label: string
  usedMin: number
  limitMin: number
  remainingMin: number
}

function limit(label: string, usedMin: number, limitMin: number): DrivingLimit {
  return { label, usedMin, limitMin, remainingMin: Math.max(limitMin - usedMin, 0) }
}

export function drivingLimits(driver: Driver): DrivingLimit[] {
  return [
    limit('Jazda bez przerwy', driver.continuousDrivingMin, CONTINUOUS_LIMIT_MIN),
    driver.drivingTimeTodayMin > DAILY_LIMIT_MIN
      ? limit('Jazda dziś (dzień przedłużony)', driver.drivingTimeTodayMin, EXTENDED_DAILY_LIMIT_MIN)
      : limit('Jazda dziś', driver.drivingTimeTodayMin, DAILY_LIMIT_MIN),
    limit('Jazda w tygodniu', driver.drivingTimeWeekMin, WEEKLY_LIMIT_MIN),
    limit(
      'Jazda w dwóch tygodniach',
      driver.drivingTimeLastWeekMin + driver.drivingTimeWeekMin,
      FORTNIGHT_LIMIT_MIN,
    ),
  ]
}

export function extendedDaysLabel(driver: Driver): string {
  return `${driver.extendedDaysWeek} z ${MAX_EXTENDED_DAYS}`
}

export interface DriverProfileFormValues {
  firstName: string
  lastName: string
  phone: string
  birthDate: string
  pesel: string
  idDocumentNumber: string
  address: string
  email: string
  licenseNumber: string
  licenseCategories: string
  licenseValidUntil: string
  driverCardNumber: string
  driverCardValidUntil: string
  medicalValidUntil: string
  qualificationValidUntil: string
  adr: boolean
  adrValidUntil: string
  hiredAt: string
  emergencyContactName: string
  emergencyContactPhone: string
  notes: string
}

export type DriverProfileTextField = Exclude<keyof DriverProfileFormValues, 'adr'>

export type DriverProfileFormErrors = Partial<Record<DriverProfileTextField, string>>

const textFields: DriverProfileTextField[] = [
  'firstName',
  'lastName',
  'phone',
  'birthDate',
  'pesel',
  'idDocumentNumber',
  'address',
  'email',
  'licenseNumber',
  'licenseCategories',
  'licenseValidUntil',
  'driverCardNumber',
  'driverCardValidUntil',
  'medicalValidUntil',
  'qualificationValidUntil',
  'adrValidUntil',
  'hiredAt',
  'emergencyContactName',
  'emergencyContactPhone',
  'notes',
]

const maxLengths: Partial<Record<DriverProfileTextField, number>> = {
  firstName: 50,
  lastName: 50,
  phone: 20,
  idDocumentNumber: 20,
  address: 200,
  email: 100,
  licenseNumber: 20,
  licenseCategories: 30,
  driverCardNumber: 20,
  emergencyContactName: 100,
  emergencyContactPhone: 20,
  notes: 1000,
}

export function driverToProfileForm(driver: Driver): DriverProfileFormValues {
  const values = { adr: driver.adr } as DriverProfileFormValues
  for (const field of textFields) {
    values[field] = driver[field] ?? ''
  }
  return values
}

function textOrNull(value: string): string | null {
  const trimmed = value.trim()
  return trimmed === '' ? null : trimmed
}

export function profileFormToRequest(values: DriverProfileFormValues): DriverRequest {
  const texts = Object.fromEntries(textFields.map((field) => [field, textOrNull(values[field])]))
  return {
    ...(texts as Omit<DriverRequest, 'firstName' | 'lastName' | 'adr'>),
    firstName: values.firstName.trim(),
    lastName: values.lastName.trim(),
    adr: values.adr,
    adrValidUntil: values.adr ? textOrNull(values.adrValidUntil) : null,
  }
}

function isoDay(day: Date): string {
  return `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`
}

export function validateProfileForm(values: DriverProfileFormValues, now: Date): DriverProfileFormErrors {
  const errors: DriverProfileFormErrors = {}
  for (const field of textFields) {
    const max = maxLengths[field]
    if (max !== undefined && values[field].trim().length > max) {
      errors[field] = `Najwyżej ${max} znaków.`
    }
  }
  if (values.firstName.trim() === '') {
    errors.firstName = 'Imię jest wymagane.'
  }
  if (values.lastName.trim() === '') {
    errors.lastName = 'Nazwisko jest wymagane.'
  }
  const pesel = values.pesel.trim()
  if (pesel !== '' && !/^\d{11}$/.test(pesel)) {
    errors.pesel = 'PESEL ma dokładnie 11 cyfr.'
  }
  const email = values.email.trim()
  if (email !== '' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Niepoprawny adres e-mail.'
  }
  const today = isoDay(now)
  if (values.birthDate !== '' && values.birthDate >= today) {
    errors.birthDate = 'Data urodzenia musi być w przeszłości.'
  }
  if (values.hiredAt !== '' && values.hiredAt > today) {
    errors.hiredAt = 'Data zatrudnienia nie może być w przyszłości.'
  }
  return errors
}

export const emptyProfileForm: DriverProfileFormValues = {
  adr: false,
  ...(Object.fromEntries(textFields.map((field) => [field, ''])) as Record<DriverProfileTextField, string>),
}

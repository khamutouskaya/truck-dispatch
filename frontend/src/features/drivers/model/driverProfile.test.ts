import { describe, expect, it } from 'vitest'
import {
  driverToProfileForm,
  drivingLimits,
  extendedDaysLabel,
  profileFormToRequest,
  validateProfileForm,
  type DriverProfileFormValues,
} from './driverProfile.ts'
import type { Driver } from './types.ts'

const driver: Driver = {
  id: 1,
  firstName: 'Jan',
  lastName: 'Kowalski',
  phone: '+48 501 234 567',
  status: 'AVAILABLE',
  currentLat: 52.23,
  currentLon: 21.01,
  locationUpdatedAt: '2026-11-18T10:00:00',
  locationSource: 'MANUAL',
  drivingTimeTodayMin: 180,
  drivingTimeWeekMin: 3400,
  continuousDrivingMin: 90,
  extendedDaysWeek: 0,
  drivingTimeLastWeekMin: 0,
  birthDate: '1980-05-14',
  pesel: '80051412345',
  idDocumentNumber: null,
  address: null,
  email: 'jan@example.pl',
  licenseNumber: null,
  licenseCategories: 'C, C+E',
  licenseValidUntil: '2030-05-14',
  driverCardNumber: null,
  driverCardValidUntil: null,
  medicalValidUntil: null,
  qualificationValidUntil: null,
  adr: false,
  adrValidUntil: null,
  hiredAt: '2015-03-02',
  emergencyContactName: null,
  emergencyContactPhone: null,
  notes: null,
}

const today = new Date('2026-11-27T12:00:00')

function form(patch: Partial<DriverProfileFormValues>): DriverProfileFormValues {
  return { ...driverToProfileForm(driver), ...patch }
}

describe('drivingLimits', () => {
  it('shows used and remaining time against the 561/2006 limits', () => {
    const [continuous, day, week, fortnight] = drivingLimits(driver)
    expect(continuous).toEqual({ label: 'Jazda bez przerwy', usedMin: 90, limitMin: 270, remainingMin: 180 })
    expect(day).toEqual({ label: 'Jazda dziś', usedMin: 180, limitMin: 540, remainingMin: 360 })
    expect(week).toEqual({ label: 'Jazda w tygodniu', usedMin: 3400, limitMin: 3360, remainingMin: 0 })
    expect(fortnight).toEqual({ label: 'Jazda w dwóch tygodniach', usedMin: 3400, limitMin: 5400, remainingMin: 2000 })
  })

  it('allows ten hours on an extended day and counts extensions', () => {
    const extended = { ...driver, drivingTimeTodayMin: 570, extendedDaysWeek: 1, drivingTimeLastWeekMin: 2000 }
    const [, day, , fortnight] = drivingLimits(extended)
    expect(day).toEqual({ label: 'Jazda dziś (dzień przedłużony)', usedMin: 570, limitMin: 600, remainingMin: 30 })
    expect(fortnight.usedMin).toBe(5400)
    expect(extendedDaysLabel(extended)).toBe('1 z 2')
  })
})

describe('driverToProfileForm and profileFormToRequest', () => {
  it('turns nulls into empty fields and back', () => {
    const values = driverToProfileForm(driver)
    expect(values.address).toBe('')
    expect(values.pesel).toBe('80051412345')
    const request = profileFormToRequest(values)
    expect(request.address).toBeNull()
    expect(request.pesel).toBe('80051412345')
    expect(request.birthDate).toBe('1980-05-14')
    expect(request.adr).toBe(false)
  })

  it('drops the ADR date when ADR is switched off', () => {
    expect(profileFormToRequest(form({ adr: false, adrValidUntil: '2028-01-01' })).adrValidUntil).toBeNull()
    expect(profileFormToRequest(form({ adr: true, adrValidUntil: '2028-01-01' })).adrValidUntil).toBe('2028-01-01')
  })

  it('trims text', () => {
    expect(profileFormToRequest(form({ firstName: ' Jan ', notes: '  ' })).firstName).toBe('Jan')
    expect(profileFormToRequest(form({ notes: '  ' })).notes).toBeNull()
  })
})

describe('validateProfileForm', () => {
  it('accepts a correct profile', () => {
    expect(validateProfileForm(driverToProfileForm(driver), today)).toEqual({})
  })

  it('requires names and checks PESEL, e-mail and dates', () => {
    const errors = validateProfileForm(
      form({ firstName: ' ', pesel: '123', email: 'jan@', birthDate: '2027-01-01', hiredAt: '2027-01-01' }),
      today,
    )
    expect(Object.keys(errors).sort()).toEqual(['birthDate', 'email', 'firstName', 'hiredAt', 'pesel'])
  })

  it('treats empty optional fields as valid', () => {
    expect(validateProfileForm(form({ pesel: '', email: '', birthDate: '', hiredAt: '' }), today)).toEqual({})
  })
})

import { describe, expect, it } from 'vitest'
import {
  emptyVehicleForm,
  formToVehicleRequest,
  normalizeRegistration,
  validateVehicleForm,
  vehicleToForm,
  type VehicleFormValues,
} from './vehicleForm.ts'
import type { Vehicle } from './types.ts'

const validForm: VehicleFormValues = {
  registrationNumber: 'WX 12345',
  type: 'TILT',
  capacityKg: '24000',
  volumeM3: '90',
  heightM: '4',
  emptyWeightKg: '14500',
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

describe('normalizeRegistration', () => {
  it('trims, collapses spaces and uppercases', () => {
    expect(normalizeRegistration('  wx   12345 ')).toBe('WX 12345')
  })
})

describe('vehicleToForm', () => {
  it('shows decimals with a comma and no driver as an empty choice', () => {
    const vehicle: Vehicle = {
      id: 1,
      registrationNumber: 'WX 12345',
      type: 'TILT',
      capacityKg: 24000,
      volumeM3: 90.5,
      heightM: 3.95,
      emptyWeightKg: 14500,
      driverId: null,
      driverName: null,
      vin: null,
      brand: 'Scania',
      model: null,
      productionYear: 2019,
      inspectionValidUntil: null,
      insuranceValidUntil: null,
      tachographValidUntil: null,
      mileageKm: null,
      nextServiceDate: null,
      notes: null,
    }
    expect(vehicleToForm(vehicle)).toMatchObject({
      brand: 'Scania',
      productionYear: '2019',
      mileageKm: '',
      registrationNumber: 'WX 12345',
      type: 'TILT',
      capacityKg: '24000',
      volumeM3: '90,5',
      heightM: '3,95',
      emptyWeightKg: '14500',
      driverId: '',
    })
  })
})

describe('validateVehicleForm', () => {
  it('accepts a valid form (also a lowercase registration)', () => {
    expect(validateVehicleForm(validForm)).toEqual({})
    expect(validateVehicleForm({ ...validForm, registrationNumber: 'kr 2a3b4' })).toEqual({})
  })

  it('reports every missing field of an empty form', () => {
    expect(Object.keys(validateVehicleForm(emptyVehicleForm)).sort()).toEqual([
      'capacityKg',
      'emptyWeightKg',
      'heightM',
      'registrationNumber',
      'type',
      'volumeM3',
    ])
  })

  it('checks the registration format like the backend', () => {
    expect(validateVehicleForm({ ...validForm, registrationNumber: 'WX12345' }).registrationNumber)
      .toBe('Format: 2–3 litery, spacja, 4–5 liter lub cyfr (np. WX 12345).')
  })

  it('requires whole kilograms but allows decimal metres', () => {
    const errors = validateVehicleForm({ ...validForm, capacityKg: '24000,5', heightM: '3,95' })
    expect(Object.keys(errors)).toEqual(['capacityKg'])
  })
})

describe('formToVehicleRequest', () => {
  it('builds the backend request with numbers and a normalized registration', () => {
    expect(
      formToVehicleRequest({ ...validForm, registrationNumber: ' wx 12345', heightM: '3,95', driverId: '7' }),
    ).toMatchObject({
      registrationNumber: 'WX 12345',
      type: 'TILT',
      capacityKg: 24000,
      volumeM3: 90,
      heightM: 3.95,
      emptyWeightKg: 14500,
      driverId: 7,
    })
  })

  it('sends no driver as null', () => {
    expect(formToVehicleRequest(validForm).driverId).toBeNull()
  })
})

describe('vehicle details in the form', () => {
  const details = {
    vin: 'ys2r4x20005123451',
    brand: ' Scania ',
    model: 'R 450',
    productionYear: '2019',
    inspectionValidUntil: '2027-04-30',
    insuranceValidUntil: '',
    tachographValidUntil: '2027-08-31',
    mileageKm: '612000',
    nextServiceDate: '',
    notes: '  ',
  }

  it('sends trimmed details, uppercase VIN and empty fields as null', () => {
    expect(formToVehicleRequest({ ...validForm, ...details })).toMatchObject({
      vin: 'YS2R4X20005123451',
      brand: 'Scania',
      productionYear: 2019,
      mileageKm: 612000,
      insuranceValidUntil: null,
      notes: null,
    })
  })

  it('checks VIN, production year and mileage only when filled', () => {
    expect(validateVehicleForm({ ...validForm, ...details })).toEqual({})
    const errors = validateVehicleForm({ ...validForm, vin: 'IOQ1', productionYear: '1890', mileageKm: '-5' })
    expect(Object.keys(errors).sort()).toEqual(['mileageKm', 'productionYear', 'vin'])
  })
})

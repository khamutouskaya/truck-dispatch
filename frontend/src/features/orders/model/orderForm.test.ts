import { describe, expect, it } from 'vitest'
import {
  emptyOrderForm,
  formToOrderRequest,
  toDateTimeLocal,
  validateOrderForm,
  type OrderFormValues,
} from './orderForm.ts'

const now = new Date(2026, 10, 18, 12, 0)

const validForm: OrderFormValues = {
  loadingNodeId: '1',
  unloadingNodeId: '2',
  cargoWeightKg: '12000',
  cargoVolumeM3: '40,5',
  requiredVehicleType: 'TILT',
  loadingDeadline: '2026-11-18T18:00',
  deliveryDeadline: '2026-11-19T10:00',
  estimatedLoadingMin: '',
  estimatedUnloadingMin: '30',
  routeMode: 'FASTEST',
  avoidTolls: true,
}

describe('toDateTimeLocal', () => {
  it('formats a date for the datetime-local field', () => {
    expect(toDateTimeLocal(new Date(2026, 0, 5, 7, 3))).toBe('2026-01-05T07:03')
  })
})

describe('validateOrderForm', () => {
  it('accepts a valid form', () => {
    expect(validateOrderForm(validForm, now)).toEqual({})
  })

  it('reports every required field of an empty form', () => {
    expect(Object.keys(validateOrderForm(emptyOrderForm, now)).sort()).toEqual([
      'cargoVolumeM3',
      'cargoWeightKg',
      'deliveryDeadline',
      'loadingDeadline',
      'loadingNodeId',
      'requiredVehicleType',
      'unloadingNodeId',
    ])
  })

  it('requires different loading and unloading points', () => {
    expect(validateOrderForm({ ...validForm, unloadingNodeId: '1' }, now).unloadingNodeId).toBe(
      'Punkt rozładunku musi być inny niż punkt załadunku.',
    )
  })

  it('requires a loading deadline in the future (now itself is too late)', () => {
    const errors = validateOrderForm({ ...validForm, loadingDeadline: '2026-11-18T12:00' }, now)
    expect(errors.loadingDeadline).toBe('Termin załadunku musi być w przyszłości.')
  })

  it('requires delivery after loading', () => {
    const errors = validateOrderForm({ ...validForm, deliveryDeadline: '2026-11-18T18:00' }, now)
    expect(errors.deliveryDeadline).toBe('Termin dostawy musi być późniejszy niż termin załadunku.')
  })

  it('allows empty handling times but not negative or decimal ones', () => {
    const errors = validateOrderForm(
      { ...validForm, estimatedLoadingMin: '-5', estimatedUnloadingMin: '7,5' },
      now,
    )
    expect(Object.keys(errors).sort()).toEqual(['estimatedLoadingMin', 'estimatedUnloadingMin'])
  })
})

describe('formToOrderRequest', () => {
  it('builds the backend request with numbers, seconds and null for empty times', () => {
    expect(formToOrderRequest(validForm)).toEqual({
      loadingNodeId: 1,
      unloadingNodeId: 2,
      cargoWeightKg: 12000,
      cargoVolumeM3: 40.5,
      requiredVehicleType: 'TILT',
      loadingDeadline: '2026-11-18T18:00:00',
      deliveryDeadline: '2026-11-19T10:00:00',
      estimatedLoadingMin: null,
      estimatedUnloadingMin: 30,
      routeMode: 'FASTEST',
      avoidTolls: true,
    })
  })

  it('sends the shortest route with toll roads allowed by default', () => {
    const request = formToOrderRequest({ ...validForm, routeMode: emptyOrderForm.routeMode, avoidTolls: false })

    expect(emptyOrderForm.routeMode).toBe('SHORTEST')
    expect(emptyOrderForm.avoidTolls).toBe(false)
    expect(request.routeMode).toBe('SHORTEST')
    expect(request.avoidTolls).toBe(false)
  })
})

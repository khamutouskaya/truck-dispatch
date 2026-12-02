import { describe, expect, it } from 'vitest'
import { formToWeights, sameValues, sumHint, weightsSum, weightsToForm } from './weightsForm.ts'

const defaults = {
  distanceToLoading: 0.25,
  timeToLoading: 0.3,
  remainingDrivingToday: 0.15,
  stopCount: 0.15,
  vehicleUtilization: 0.15,
}

describe('weightsToForm / formToWeights', () => {
  it('converts weights to hundredths and back', () => {
    const form = weightsToForm(defaults)
    expect(form).toEqual({
      distanceToLoading: 25,
      timeToLoading: 30,
      remainingDrivingToday: 15,
      stopCount: 15,
      vehicleUtilization: 15,
    })
    expect(formToWeights(form)).toEqual(defaults)
  })

  it('rounds values that are not exact in binary', () => {
    expect(weightsToForm({ ...defaults, distanceToLoading: 0.29999999999 }).distanceToLoading).toBe(30)
  })
})

describe('weightsSum', () => {
  it('adds integers, so the default weights give exactly 100', () => {
    expect(weightsSum(weightsToForm(defaults))).toBe(100)
  })
})

describe('sumHint', () => {
  it('says how much is missing or too much', () => {
    expect(sumHint(100)).toBeNull()
    expect(sumHint(95)).toBe('brakuje 0,05')
    expect(sumHint(120)).toBe('o 0,20 za dużo')
  })
})

describe('sameValues', () => {
  it('compares all five weights', () => {
    const form = weightsToForm(defaults)
    expect(sameValues(form, { ...form })).toBe(true)
    expect(sameValues(form, { ...form, stopCount: 20 })).toBe(false)
  })
})

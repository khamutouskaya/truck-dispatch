import { describe, expect, it } from 'vitest'
import { criterionDirection, criterionLabel, formatScore } from './assignmentLabels.ts'

describe('criterionLabel', () => {
  it('formats each known criterion in its own unit', () => {
    expect(criterionLabel('distanceToLoadingKm').format(412.6)).toBe('413 km')
    expect(criterionLabel('timeToLoadingH').format(5.5)).toBe('5 h 30 min')
    expect(criterionLabel('remainingDrivingTodayH').format(0.25)).toBe('15 min')
    expect(criterionLabel('stopTimeH').format(11.75)).toBe('11 h 45 min')
    expect(criterionLabel('stopCount').format(2)).toBe('2')
    expect(criterionLabel('vehicleUtilization').format(0.625)).toMatch(/^63\s?%$/)
  })

  it('numbers the criteria K1–K5 like in the thesis', () => {
    expect(criterionLabel('distanceToLoadingKm').code).toBe('K1')
    expect(criterionLabel('vehicleUtilization').code).toBe('K5')
  })

  it('falls back to the raw name for an unknown criterion', () => {
    const label = criterionLabel('costPln')
    expect(label.code).toBe('')
    expect(label.label).toBe('costPln')
    expect(label.format(1.5)).toBe('1,50')
  })
})

describe('criterionDirection', () => {
  it('describes the direction in Polish', () => {
    expect(criterionDirection(true)).toBe('więcej = lepiej')
    expect(criterionDirection(false)).toBe('mniej = lepiej')
  })
})

describe('formatScore', () => {
  it('always shows three decimal places', () => {
    expect(formatScore(1)).toBe('1,000')
    expect(formatScore(0.81234)).toBe('0,812')
  })
})

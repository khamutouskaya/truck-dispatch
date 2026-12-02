import { describe, expect, it } from 'vitest'
import { drivingLimitRows, limitTone } from './drivingLimits.ts'
import type { MyDriver } from './types.ts'

const driver: MyDriver = {
  id: 1,
  firstName: 'Jan',
  lastName: 'Kowalski',
  phone: null,
  status: 'AVAILABLE',
  currentLat: null,
  currentLon: null,
  locationUpdatedAt: null,
  locationSource: null,
  continuousDrivingMin: 135,
  drivingTimeTodayMin: 600,
  drivingTimeWeekMin: 2800,
}

describe('drivingLimitRows', () => {
  it('compares counters with the 561/2006 limits', () => {
    const [continuous, today, week] = drivingLimitRows(driver)
    expect(continuous).toMatchObject({ limitMin: 270, remainingMin: 135, fraction: 0.5, tone: 'positive' })
    expect(week).toMatchObject({ limitMin: 3360, remainingMin: 560, tone: 'progress' })
    expect(today).toMatchObject({ limitMin: 540, remainingMin: 0, fraction: 1, tone: 'negative' })
  })
})

describe('limitTone', () => {
  it('turns amber from 75% and red at the limit', () => {
    expect(limitTone(0.74)).toBe('positive')
    expect(limitTone(0.75)).toBe('progress')
    expect(limitTone(1)).toBe('negative')
  })
})

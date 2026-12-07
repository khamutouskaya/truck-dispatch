import { describe, expect, it } from 'vitest'
import { drivingLimitRows, extensionsLeft, limitTone } from './drivingLimits.ts'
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
  extendedDaysWeek: 0,
  drivingTimeLastWeekMin: 0,
  drivingTimeTodayMin: 600,
  drivingTimeWeekMin: 2800,
}

describe('drivingLimitRows', () => {
  it('compares counters with the 561/2006 limits', () => {
    const [continuous, today, week, fortnight] = drivingLimitRows(driver)
    expect(continuous).toMatchObject({ limitMin: 270, remainingMin: 135, fraction: 0.5, tone: 'positive' })
    expect(week).toMatchObject({ limitMin: 3360, remainingMin: 560, tone: 'progress' })
    expect(today).toMatchObject({ limitMin: 600, remainingMin: 0, fraction: 1, tone: 'negative' })
    expect(today.label).toBe('Jazda dziś (dzień przedłużony)')
    expect(fortnight).toMatchObject({ limitMin: 5400, remainingMin: 2600 })
  })

  it('uses the nine-hour limit on a normal day and counts extensions left', () => {
    const [, today] = drivingLimitRows({ ...driver, drivingTimeTodayMin: 300 })
    expect(today).toMatchObject({ label: 'Jazda dziś', limitMin: 540, remainingMin: 240 })
    expect(extensionsLeft({ ...driver, extendedDaysWeek: 1 })).toBe(1)
    expect(extensionsLeft({ ...driver, extendedDaysWeek: 2 })).toBe(0)
  })
})

describe('limitTone', () => {
  it('turns amber from 75% and red at the limit', () => {
    expect(limitTone(0.74)).toBe('positive')
    expect(limitTone(0.75)).toBe('progress')
    expect(limitTone(1)).toBe('negative')
  })
})

import type { StatusTone } from '@/shared/styles/tokens.ts'
import type { MyDriver } from './types.ts'

export const CONTINUOUS_LIMIT_MIN = 270
export const DAILY_LIMIT_MIN = 540
export const EXTENDED_DAILY_LIMIT_MIN = 600
export const WEEKLY_LIMIT_MIN = 3360
export const FORTNIGHT_LIMIT_MIN = 5400
export const MAX_EXTENDED_DAYS = 2

export interface DrivingLimitRow {
  label: string
  usedMin: number
  limitMin: number
  remainingMin: number
  fraction: number
  tone: StatusTone
}

export function limitTone(fraction: number): StatusTone {
  if (fraction >= 1) {
    return 'negative'
  }
  return fraction >= 0.75 ? 'progress' : 'positive'
}

function row(label: string, usedMin: number, limitMin: number): DrivingLimitRow {
  const fraction = Math.min(usedMin / limitMin, 1)
  return {
    label,
    usedMin,
    limitMin,
    remainingMin: Math.max(limitMin - usedMin, 0),
    fraction,
    tone: limitTone(fraction),
  }
}

export function drivingLimitRows(driver: MyDriver): DrivingLimitRow[] {
  return [
    row('Jazda bez przerwy', driver.continuousDrivingMin, CONTINUOUS_LIMIT_MIN),
    driver.drivingTimeTodayMin > DAILY_LIMIT_MIN
      ? row('Jazda dziś (dzień przedłużony)', driver.drivingTimeTodayMin, EXTENDED_DAILY_LIMIT_MIN)
      : row('Jazda dziś', driver.drivingTimeTodayMin, DAILY_LIMIT_MIN),
    row('Jazda w tygodniu', driver.drivingTimeWeekMin, WEEKLY_LIMIT_MIN),
    row('Jazda w dwóch tygodniach', driver.drivingTimeLastWeekMin + driver.drivingTimeWeekMin, FORTNIGHT_LIMIT_MIN),
  ]
}

export function extensionsLeft(driver: MyDriver): number {
  return Math.max(MAX_EXTENDED_DAYS - driver.extendedDaysWeek, 0)
}

import { describe, expect, it } from 'vitest'
import {
  formatCoordinates,
  formatDate,
  formatDateTime,
  formatDecimal,
  formatMinutes,
  formatPercent,
  formatQuantity,
} from './format.ts'

describe('formatMinutes', () => {
  it('shows only minutes below one hour', () => {
    expect(formatMinutes(0)).toBe('0 min')
    expect(formatMinutes(40)).toBe('40 min')
  })

  it('shows hours and two-digit minutes', () => {
    expect(formatMinutes(185)).toBe('3 h 05 min')
    expect(formatMinutes(540)).toBe('9 h 00 min')
  })
})

describe('formatDateTime', () => {
  it('formats a backend LocalDateTime in Polish style', () => {
    expect(formatDateTime('2026-11-18T10:15:30')).toBe('18.11.2026, 10:15')
  })
})

describe('formatQuantity', () => {
  it('groups thousands the Polish way', () => {
    expect(formatQuantity(24000, 'kg')).toBe('24 000 kg')
    expect(formatQuantity(5000, 'kg')).toBe('5000 kg')
  })

  it('uses a decimal comma and drops trailing zeros', () => {
    expect(formatQuantity(13.6, 'm')).toBe('13,6 m')
    expect(formatQuantity(4, 'm')).toBe('4 m')
    expect(formatQuantity(3.999, 'm')).toBe('4 m')
  })
})

describe('formatCoordinates', () => {
  it('rounds to four decimal places', () => {
    expect(formatCoordinates(52.229676, 21.012229)).toBe('52.2297, 21.0122')
  })
})

describe('formatDecimal', () => {
  it('always shows the given number of digits with a decimal comma', () => {
    expect(formatDecimal(0.8123, 3)).toBe('0,812')
    expect(formatDecimal(1, 3)).toBe('1,000')
    expect(formatDecimal(412.46, 1)).toBe('412,5')
  })
})

describe('formatPercent', () => {
  it('shows a fraction as a whole percent', () => {
    expect(formatPercent(0.625)).toMatch(/^63\s?%$/)
    expect(formatPercent(1)).toMatch(/^100\s?%$/)
  })
})

describe('formatDate', () => {
  it('shows a day without time', () => {
    expect(formatDate('2030-05-14')).toBe('14.05.2030')
  })
})

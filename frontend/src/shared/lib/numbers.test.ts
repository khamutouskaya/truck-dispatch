import { describe, expect, it } from 'vitest'
import {
  parseNonNegativeInteger,
  parsePositiveInteger,
  parsePositiveNumber,
  toFormNumber,
} from './numbers.ts'

describe('parsePositiveNumber', () => {
  it('accepts integers and decimals with a comma or a dot', () => {
    expect(parsePositiveNumber('24000')).toBe(24000)
    expect(parsePositiveNumber(' 13,6 ')).toBe(13.6)
    expect(parsePositiveNumber('3.95')).toBe(3.95)
  })

  it('rejects empty, zero, negative and non-numeric text', () => {
    expect(['', '0', '-5', 'abc', '1,2,3', '1e3'].map(parsePositiveNumber)).toEqual(
      Array(6).fill(null),
    )
  })
})

describe('parsePositiveInteger', () => {
  it('accepts whole numbers only', () => {
    expect(parsePositiveInteger('24000')).toBe(24000)
    expect(parsePositiveInteger('24000,5')).toBeNull()
    expect(parsePositiveInteger('0')).toBeNull()
  })
})

describe('parseNonNegativeInteger', () => {
  it('accepts zero and whole numbers', () => {
    expect(parseNonNegativeInteger('0')).toBe(0)
    expect(parseNonNegativeInteger(' 45 ')).toBe(45)
  })

  it('rejects empty text, decimals and negatives', () => {
    expect(['', '4,5', '-1', 'abc'].map(parseNonNegativeInteger)).toEqual(Array(4).fill(null))
  })
})

describe('toFormNumber', () => {
  it('writes decimals with a comma', () => {
    expect(toFormNumber(3.95)).toBe('3,95')
    expect(toFormNumber(90)).toBe('90')
  })
})

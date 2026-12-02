import { describe, expect, it } from 'vitest'
import { formToLocationRequest, parseCoordinate, validateLocation } from './locationForm.ts'

describe('parseCoordinate', () => {
  it('accepts a decimal comma, a dot and a minus sign', () => {
    expect(parseCoordinate('52,2297')).toBe(52.2297)
    expect(parseCoordinate(' 21.0122 ')).toBe(21.0122)
    expect(parseCoordinate('-0,5')).toBe(-0.5)
  })

  it('rejects text that is not a number', () => {
    expect(parseCoordinate('')).toBeNull()
    expect(parseCoordinate('52°')).toBeNull()
  })
})

describe('validateLocation', () => {
  it('checks the same ranges as the backend', () => {
    expect(validateLocation({ lat: '52,2', lon: '21,0' })).toEqual({})
    expect(validateLocation({ lat: '91', lon: '181' })).toEqual({
      lat: 'Podaj szerokość od -90 do 90',
      lon: 'Podaj długość od -180 do 180',
    })
  })
})

describe('formToLocationRequest', () => {
  it('converts the form to numbers', () => {
    expect(formToLocationRequest({ lat: '52,2297', lon: '21,0122' })).toEqual({ lat: 52.2297, lon: 21.0122 })
  })
})

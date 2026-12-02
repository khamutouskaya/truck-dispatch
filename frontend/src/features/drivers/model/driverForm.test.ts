import { describe, expect, it } from 'vitest'
import { formToDriverRequest, validateDriverForm } from './driverForm.ts'

describe('formToDriverRequest', () => {
  it('trims spaces and sends an empty phone as null', () => {
    expect(formToDriverRequest({ firstName: ' Jan ', lastName: 'Kowalski ', phone: '  ' })).toMatchObject({
      firstName: 'Jan',
      lastName: 'Kowalski',
      phone: null,
      pesel: null,
      adr: false,
    })
  })

  it('keeps a filled phone', () => {
    expect(
      formToDriverRequest({ firstName: 'Jan', lastName: 'Kowalski', phone: '+48 600 100 200' }).phone,
    ).toBe('+48 600 100 200')
  })
})

describe('validateDriverForm', () => {
  it('accepts a valid form', () => {
    expect(validateDriverForm({ firstName: 'Jan', lastName: 'Kowalski', phone: '' })).toEqual({})
  })

  it('requires first and last name (spaces only do not count)', () => {
    expect(validateDriverForm({ firstName: '  ', lastName: '', phone: '' })).toEqual({
      firstName: 'Imię jest wymagane.',
      lastName: 'Nazwisko jest wymagane.',
    })
  })

  it('checks maximum lengths like the backend', () => {
    const errors = validateDriverForm({
      firstName: 'a'.repeat(51),
      lastName: 'b'.repeat(50),
      phone: '1'.repeat(21),
    })
    expect(errors).toEqual({
      firstName: 'Imię może mieć najwyżej 50 znaków.',
      phone: 'Telefon może mieć najwyżej 20 znaków.',
    })
  })
})

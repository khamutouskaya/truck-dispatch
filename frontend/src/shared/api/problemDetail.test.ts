import { AxiosError, type AxiosResponse } from 'axios'
import { describe, expect, it } from 'vitest'
import { errorMessage, fieldErrors } from './problemDetail.ts'

function httpError(status: number, data?: object): AxiosError {
  const response = { status, data } as AxiosResponse
  return new AxiosError('Request failed', 'ERR_BAD_REQUEST', undefined, undefined, response)
}

describe('errorMessage', () => {
  it('reports a missing connection when there is no response', () => {
    expect(errorMessage(new AxiosError('Network Error', 'ERR_NETWORK'))).toBe(
      'Brak połączenia z serwerem.',
    )
  })

  it('asks to fix fields on 400', () => {
    expect(errorMessage(httpError(400))).toBe('Nieprawidłowe dane. Popraw zaznaczone pola.')
  })

  it('includes the business rule from the server on 409', () => {
    const error = httpError(409, { status: 409, detail: 'Driver with id 1 has active orders' })
    expect(errorMessage(error)).toBe('Operacja niedozwolona: Driver with id 1 has active orders')
  })

  it('builds a Polish message from the code and params on 409', () => {
    const error = httpError(409, {
      detail: 'No vehicle of type CONTAINER can carry 1000 kg and 500.0 m3',
      code: 'NO_VEHICLE_FOR_CARGO',
      params: {
        vehicleType: 'CONTAINER',
        cargoWeightKg: 1000,
        cargoVolumeM3: 500,
        maxCapacityKg: 24000,
        maxVolumeM3: 86,
      },
    })
    expect(errorMessage(error)).toBe(
      'We flocie nie ma pojazdu typu Kontenerowa, który przewiezie 1000 kg i 500 m³. ' +
        'Największe możliwości pojazdów tego typu: ładowność 24\u00a0000 kg, objętość 86 m³.',
    )
  })

  it('says when there is no vehicle of that type at all', () => {
    const error = httpError(409, {
      code: 'NO_VEHICLE_FOR_CARGO',
      params: { vehicleType: 'TANKER', cargoWeightKg: 1000, cargoVolumeM3: 5, maxCapacityKg: null, maxVolumeM3: null },
    })
    expect(errorMessage(error)).toBe('We flocie nie ma żadnego pojazdu typu Cysterna. Wybierz inny rodzaj nadwozia.')
  })

  it('translates order statuses in the message', () => {
    const error = httpError(409, { code: 'ORDER_NOT_CANCELLABLE', params: { status: 'DONE' } })
    expect(errorMessage(error)).toBe(
      'Anulować można tylko zlecenia „Nowe” i „Przydzielone” — to zlecenie ma status „Zakończone”.',
    )
  })

  it('falls back to the server detail for an unknown code', () => {
    const error = httpError(409, { code: 'SOMETHING_NEW', detail: 'New rule' })
    expect(errorMessage(error)).toBe('Operacja niedozwolona: New rule')
  })

  it('does not show English server text on 404', () => {
    expect(errorMessage(httpError(404, { detail: 'Driver with id 5 not found' }))).toBe(
      'Nie znaleziono — dane mogły zostać usunięte. Odśwież stronę.',
    )
  })

  it('works on 409 without a detail', () => {
    expect(errorMessage(httpError(409))).toBe('Operacja niedozwolona.')
  })

  it('hides server internals on 500', () => {
    expect(errorMessage(httpError(500, { detail: 'NullPointerException' }))).toBe(
      'Błąd serwera. Spróbuj ponownie później.',
    )
  })

  it('handles errors that are not HTTP errors', () => {
    expect(errorMessage(new Error('boom'))).toBe('Wystąpił nieoczekiwany błąd.')
  })
})

describe('fieldErrors', () => {
  it('maps validation errors to field names', () => {
    const error = httpError(400, {
      errors: [
        { field: 'firstName', message: 'First name is required' },
        { field: 'phone', message: 'Phone must be at most 20 characters' },
      ],
    })
    expect(fieldErrors(error)).toEqual({
      firstName: 'First name is required',
      phone: 'Phone must be at most 20 characters',
    })
  })

  it('returns an empty object when there are no field errors', () => {
    expect(fieldErrors(httpError(409, { detail: 'conflict' }))).toEqual({})
    expect(fieldErrors(new Error('boom'))).toEqual({})
  })
})

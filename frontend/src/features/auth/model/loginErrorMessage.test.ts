import { AxiosError, type AxiosResponse } from 'axios'
import { describe, expect, it } from 'vitest'
import { loginErrorMessage } from './loginErrorMessage.ts'

function errorWithStatus(status: number): AxiosError {
  const response = { status } as AxiosResponse
  return new AxiosError('Request failed', 'ERR_BAD_REQUEST', undefined, undefined, response)
}

describe('loginErrorMessage', () => {
  it('explains wrong credentials on 401', () => {
    expect(loginErrorMessage(errorWithStatus(401))).toBe('Nieprawidłowy login lub hasło.')
  })

  it('explains a missing connection when there is no response', () => {
    expect(loginErrorMessage(new AxiosError('Network Error', 'ERR_NETWORK'))).toBe(
      'Brak połączenia z serwerem.',
    )
  })

  it('gives a general message for a server error', () => {
    expect(loginErrorMessage(errorWithStatus(500))).toBe(
      'Nie udało się zalogować. Spróbuj ponownie.',
    )
  })

  it('gives a general message for a non-HTTP error', () => {
    expect(loginErrorMessage(new Error('boom'))).toBe('Nie udało się zalogować. Spróbuj ponownie.')
  })
})

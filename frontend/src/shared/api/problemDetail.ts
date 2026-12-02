import axios from 'axios'
import { conflictMessage } from './conflictMessages.ts'

export interface FieldViolation {
  field: string
  message: string
}

export interface ProblemDetail {
  title?: string
  status?: number
  detail?: string
  errors?: FieldViolation[]
  code?: string
  params?: Record<string, unknown>
}

export function toProblemDetail(error: unknown): ProblemDetail | null {
  if (!axios.isAxiosError(error)) {
    return null
  }
  const data: unknown = error.response?.data
  if (typeof data !== 'object' || data === null) {
    return null
  }
  return data as ProblemDetail
}

export function errorMessage(error: unknown): string {
  if (!axios.isAxiosError(error)) {
    return 'Wystąpił nieoczekiwany błąd.'
  }
  const status = error.response?.status
  if (status === undefined) {
    return 'Brak połączenia z serwerem.'
  }
  const problem = toProblemDetail(error)
  const detail = problem?.detail
  if (status === 400) {
    return 'Nieprawidłowe dane. Popraw zaznaczone pola.'
  }
  if (status === 403) {
    return 'Brak uprawnień do tej operacji.'
  }
  if (status === 404) {
    return 'Nie znaleziono — dane mogły zostać usunięte. Odśwież stronę.'
  }
  if (status === 409) {
    const translated = conflictMessage(problem?.code, problem?.params)
    if (translated !== null) {
      return translated
    }
    return detail ? `Operacja niedozwolona: ${detail}` : 'Operacja niedozwolona.'
  }
  if (status >= 500) {
    return 'Błąd serwera. Spróbuj ponownie później.'
  }
  return `Błąd ${status}.`
}

export function fieldErrors(error: unknown): Record<string, string> {
  const result: Record<string, string> = {}
  for (const violation of toProblemDetail(error)?.errors ?? []) {
    result[violation.field] = violation.message
  }
  return result
}

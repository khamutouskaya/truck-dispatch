import type { RoadClosure, RoadClosureRequest } from './types.ts'

export interface ClosureFormValues {
  startAt: string
  endAt: string
  reason: string
}

export type ClosureFormErrors = Partial<Record<keyof ClosureFormValues, string>>

export function emptyClosureForm(start: string, end: string): ClosureFormValues {
  return { startAt: start, endAt: end, reason: '' }
}

export function validateClosureForm(values: ClosureFormValues): ClosureFormErrors {
  const errors: ClosureFormErrors = {}
  if (values.startAt === '') {
    errors.startAt = 'Podaj początek.'
  }
  if (values.endAt === '') {
    errors.endAt = 'Podaj koniec.'
  } else if (values.startAt !== '' && new Date(values.endAt).getTime() <= new Date(values.startAt).getTime()) {
    errors.endAt = 'Koniec musi być później niż początek.'
  }
  if (values.reason.length > 200) {
    errors.reason = 'Najwyżej 200 znaków.'
  }
  return errors
}

export function toClosureRequest(edgeId: number, values: ClosureFormValues): RoadClosureRequest {
  return {
    edgeId,
    startAt: `${values.startAt}:00`,
    endAt: `${values.endAt}:00`,
    reason: values.reason.trim() === '' ? null : values.reason.trim(),
  }
}

export function currentClosures(closures: RoadClosure[], now: Date): RoadClosure[] {
  return closures.filter((closure) => new Date(closure.endAt).getTime() > now.getTime())
}

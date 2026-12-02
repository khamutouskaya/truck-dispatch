import {
  parseNonNegativeInteger,
  parsePositiveInteger,
  parsePositiveNumber,
} from '@/shared/lib/numbers.ts'
import type { TransportOrderRequest, VehicleType } from './types.ts'

export interface OrderFormValues {
  loadingNodeId: string
  unloadingNodeId: string
  cargoWeightKg: string
  cargoVolumeM3: string
  requiredVehicleType: VehicleType | ''
  loadingDeadline: string
  deliveryDeadline: string
  estimatedLoadingMin: string
  estimatedUnloadingMin: string
}

export type OrderFormErrors = Partial<Record<keyof OrderFormValues, string>>

export const emptyOrderForm: OrderFormValues = {
  loadingNodeId: '',
  unloadingNodeId: '',
  cargoWeightKg: '',
  cargoVolumeM3: '',
  requiredVehicleType: '',
  loadingDeadline: '',
  deliveryDeadline: '',
  estimatedLoadingMin: '',
  estimatedUnloadingMin: '',
}

export function toDateTimeLocal(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}`
  )
}

function optionalMinutesValid(value: string): boolean {
  return value.trim() === '' || parseNonNegativeInteger(value) !== null
}

export function validateOrderForm(values: OrderFormValues, now: Date): OrderFormErrors {
  const errors: OrderFormErrors = {}

  if (values.loadingNodeId === '') {
    errors.loadingNodeId = 'Wybierz punkt załadunku.'
  }
  if (values.unloadingNodeId === '') {
    errors.unloadingNodeId = 'Wybierz punkt rozładunku.'
  } else if (values.unloadingNodeId === values.loadingNodeId) {
    errors.unloadingNodeId = 'Punkt rozładunku musi być inny niż punkt załadunku.'
  }
  if (parsePositiveInteger(values.cargoWeightKg) === null) {
    errors.cargoWeightKg = 'Podaj masę w kg — liczba całkowita większa od 0.'
  }
  if (parsePositiveNumber(values.cargoVolumeM3) === null) {
    errors.cargoVolumeM3 = 'Podaj objętość w m³ — liczba większa od 0.'
  }
  if (values.requiredVehicleType === '') {
    errors.requiredVehicleType = 'Wybierz typ nadwozia.'
  }

  const loading = values.loadingDeadline === '' ? null : new Date(values.loadingDeadline)
  const delivery = values.deliveryDeadline === '' ? null : new Date(values.deliveryDeadline)
  if (loading === null) {
    errors.loadingDeadline = 'Podaj termin załadunku.'
  } else if (loading.getTime() <= now.getTime()) {
    errors.loadingDeadline = 'Termin załadunku musi być w przyszłości.'
  }
  if (delivery === null) {
    errors.deliveryDeadline = 'Podaj termin dostawy.'
  } else if (loading !== null && delivery.getTime() <= loading.getTime()) {
    errors.deliveryDeadline = 'Termin dostawy musi być późniejszy niż termin załadunku.'
  }

  const minutesMessage = 'Podaj liczbę minut (0 lub więcej) albo zostaw puste.'
  if (!optionalMinutesValid(values.estimatedLoadingMin)) {
    errors.estimatedLoadingMin = minutesMessage
  }
  if (!optionalMinutesValid(values.estimatedUnloadingMin)) {
    errors.estimatedUnloadingMin = minutesMessage
  }
  return errors
}

export function formToOrderRequest(values: OrderFormValues): TransportOrderRequest {
  if (values.requiredVehicleType === '') {
    throw new Error('Vehicle type must be validated before building the request')
  }
  return {
    loadingNodeId: Number(values.loadingNodeId),
    unloadingNodeId: Number(values.unloadingNodeId),
    cargoWeightKg: parsePositiveInteger(values.cargoWeightKg) ?? 0,
    cargoVolumeM3: parsePositiveNumber(values.cargoVolumeM3) ?? 0,
    requiredVehicleType: values.requiredVehicleType,
    loadingDeadline: `${values.loadingDeadline}:00`,
    deliveryDeadline: `${values.deliveryDeadline}:00`,
    estimatedLoadingMin: parseNonNegativeInteger(values.estimatedLoadingMin),
    estimatedUnloadingMin: parseNonNegativeInteger(values.estimatedUnloadingMin),
  }
}

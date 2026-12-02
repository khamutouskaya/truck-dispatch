import { emptyProfileForm, profileFormToRequest } from './driverProfile.ts'
import type { DriverRequest } from './types.ts'

export interface DriverFormValues {
  firstName: string
  lastName: string
  phone: string
}

export type DriverFormErrors = Partial<Record<keyof DriverFormValues, string>>

export const emptyDriverForm: DriverFormValues = { firstName: '', lastName: '', phone: '' }

export function formToDriverRequest(values: DriverFormValues): DriverRequest {
  return profileFormToRequest({ ...emptyProfileForm, ...values })
}

export function validateDriverForm(values: DriverFormValues): DriverFormErrors {
  const errors: DriverFormErrors = {}
  const firstName = values.firstName.trim()
  const lastName = values.lastName.trim()

  if (firstName === '') {
    errors.firstName = 'Imię jest wymagane.'
  } else if (firstName.length > 50) {
    errors.firstName = 'Imię może mieć najwyżej 50 znaków.'
  }
  if (lastName === '') {
    errors.lastName = 'Nazwisko jest wymagane.'
  } else if (lastName.length > 50) {
    errors.lastName = 'Nazwisko może mieć najwyżej 50 znaków.'
  }
  if (values.phone.trim().length > 20) {
    errors.phone = 'Telefon może mieć najwyżej 20 znaków.'
  }
  return errors
}

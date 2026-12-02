import axios from 'axios'

export function loginErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 401) {
      return 'Nieprawidłowy login lub hasło.'
    }
    if (error.response === undefined) {
      return 'Brak połączenia z serwerem.'
    }
  }
  return 'Nie udało się zalogować. Spróbuj ponownie.'
}

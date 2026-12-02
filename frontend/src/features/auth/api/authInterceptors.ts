import axios from 'axios'
import { httpClient } from '@/shared/api/httpClient.ts'
import { paths } from '@/shared/config/paths.ts'
import { clearSession, loadSession } from '../model/sessionStore.ts'
import { LOGIN_URL } from './authApi.ts'

export function installAuthInterceptors(): void {
  httpClient.interceptors.request.use((config) => {
    const session = loadSession()
    if (session !== null) {
      config.headers.Authorization = `Bearer ${session.accessToken}`
    }
    return config
  })

  httpClient.interceptors.response.use(
    (response) => response,
    (error: unknown) => {
      if (
        axios.isAxiosError(error) &&
        error.response?.status === 401 &&
        error.config?.url !== LOGIN_URL
      ) {
        clearSession()
        window.location.assign(paths.login)
      }
      return Promise.reject(error)
    },
  )
}

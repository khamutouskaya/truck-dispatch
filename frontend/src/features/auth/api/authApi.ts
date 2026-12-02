import { httpClient } from '@/shared/api/httpClient.ts'
import type { LoginRequest, Session } from '../model/types.ts'

export const LOGIN_URL = '/api/auth/login'

export async function login(request: LoginRequest): Promise<Session> {
  const response = await httpClient.post<Session>(LOGIN_URL, request)
  return response.data
}

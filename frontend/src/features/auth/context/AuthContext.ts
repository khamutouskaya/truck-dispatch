import { createContext } from 'react'
import type { LoginRequest, Session } from '../model/types.ts'

export interface AuthContextValue {
  session: Session | null
  login: (request: LoginRequest) => Promise<Session>
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)

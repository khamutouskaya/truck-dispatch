import { useState, type ReactNode } from 'react'
import * as authApi from '../api/authApi.ts'
import { clearSession, loadSession, saveSession } from '../model/sessionStore.ts'
import type { LoginRequest, Session } from '../model/types.ts'
import { AuthContext } from './AuthContext.ts'

interface AuthProviderProps {
  children: ReactNode
}

function AuthProvider({ children }: AuthProviderProps) {
  const [session, setSession] = useState<Session | null>(loadSession)

  async function login(request: LoginRequest): Promise<Session> {
    const newSession = await authApi.login(request)
    saveSession(newSession)
    setSession(newSession)
    return newSession
  }

  function logout() {
    clearSession()
    setSession(null)
  }

  return <AuthContext value={{ session, login, logout }}>{children}</AuthContext>
}

export default AuthProvider

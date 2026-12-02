import type { Session } from './types.ts'

const STORAGE_KEY = 'truckDispatch.session'

export function parseSession(raw: string | null, now: Date): Session | null {
  if (raw === null) {
    return null
  }
  try {
    const session = JSON.parse(raw) as Session
    if (typeof session.accessToken !== 'string') {
      return null
    }
    if (session.role !== 'DISPATCHER' && session.role !== 'DRIVER') {
      return null
    }
    const expiresAtMs = Date.parse(session.expiresAt)
    if (Number.isNaN(expiresAtMs) || expiresAtMs <= now.getTime()) {
      return null
    }
    return session
  } catch {
    return null
  }
}

export function loadSession(): Session | null {
  return parseSession(localStorage.getItem(STORAGE_KEY), new Date())
}

export function saveSession(session: Session): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
}

export function clearSession(): void {
  localStorage.removeItem(STORAGE_KEY)
}

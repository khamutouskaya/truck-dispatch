import { describe, expect, it } from 'vitest'
import { parseSession } from './sessionStore.ts'
import type { Session } from './types.ts'

const now = new Date('2026-11-18T12:00:00Z')

const validSession: Session = {
  accessToken: 'abc.def.ghi',
  tokenType: 'Bearer',
  expiresAt: '2026-11-18T20:00:00Z',
  username: 'dyspozytor',
  role: 'DISPATCHER',
  driverId: null,
}

function stored(session: object): string {
  return JSON.stringify(session)
}

describe('parseSession', () => {
  it('returns null when nothing is stored', () => {
    expect(parseSession(null, now)).toBeNull()
  })

  it('returns the session when the token is still valid', () => {
    expect(parseSession(stored(validSession), now)).toEqual(validSession)
  })

  it('returns null when the token expires exactly now', () => {
    const expired = { ...validSession, expiresAt: '2026-11-18T12:00:00Z' }
    expect(parseSession(stored(expired), now)).toBeNull()
  })

  it('returns null when the token has already expired', () => {
    const expired = { ...validSession, expiresAt: '2026-11-18T11:59:59Z' }
    expect(parseSession(stored(expired), now)).toBeNull()
  })

  it('returns null for broken JSON', () => {
    expect(parseSession('{not json', now)).toBeNull()
  })

  it('returns null for JSON that is not a session', () => {
    expect(parseSession('null', now)).toBeNull()
    expect(parseSession('"text"', now)).toBeNull()
  })

  it('returns null for an unknown role', () => {
    expect(parseSession(stored({ ...validSession, role: 'ADMIN' }), now)).toBeNull()
  })
})

export type Role = 'DISPATCHER' | 'DRIVER'

export interface LoginRequest {
  username: string
  password: string
}

export interface Session {
  accessToken: string
  tokenType: string
  expiresAt: string
  username: string
  role: Role
  driverId: number | null
}

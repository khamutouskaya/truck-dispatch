import { paths } from '@/shared/config/paths.ts'
import type { Role } from './types.ts'

export function homePath(role: Role): string {
  return role === 'DISPATCHER' ? paths.orders : paths.driverPanel
}

import type { ReactNode } from 'react'
import type { Role } from '../model/types.ts'
import { useAuth } from '../context/useAuth.ts'

type RoleSwitchProps = Record<Role, ReactNode>

function RoleSwitch(props: RoleSwitchProps) {
  const { session } = useAuth()
  return session === null ? null : props[session.role]
}

export default RoleSwitch

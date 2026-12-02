import { Navigate, Outlet } from 'react-router'
import { paths } from '@/shared/config/paths.ts'
import { useAuth } from '../context/useAuth.ts'
import { homePath } from '../model/homePath.ts'
import type { Role } from '../model/types.ts'

interface RequireAuthProps {
  role?: Role
}

function RequireAuth({ role }: RequireAuthProps) {
  const { session } = useAuth()

  if (session === null) {
    return <Navigate to={paths.login} replace />
  }
  if (role !== undefined && session.role !== role) {
    return <Navigate to={homePath(session.role)} replace />
  }
  return <Outlet />
}

export default RequireAuth

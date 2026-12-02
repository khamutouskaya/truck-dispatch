import { Navigate } from 'react-router'
import { paths } from '@/shared/config/paths.ts'
import { useAuth } from '../context/useAuth.ts'
import { homePath } from '../model/homePath.ts'

function HomeRedirect() {
  const { session } = useAuth()
  if (session === null) {
    return <Navigate to={paths.login} replace />
  }
  return <Navigate to={homePath(session.role)} replace />
}

export default HomeRedirect

import { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { Role } from '@/types'

interface ProtectedRouteProps {
  children: ReactNode
  role: Role
}

const roleRedirect: Record<Role, string> = {
  [Role.CITIZEN]: '/citizen',
  [Role.OFFICER]: '/officer',
  [Role.ADMIN]: '/admin',
}

const ProtectedRoute = ({ children, role }: ProtectedRouteProps) => {
  const { token, user } = useAuthStore()

  if (!token || !user) {
    return <Navigate to="/login" replace />
  }

  if (user.role !== role) {
    return <Navigate to={roleRedirect[user.role]} replace />
  }

  return <>{children}</>
}

export default ProtectedRoute

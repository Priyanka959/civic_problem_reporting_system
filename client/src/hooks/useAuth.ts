import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { authApi, LoginData, RegisterData } from '@/api/authApi'
import { useToast } from './useToast'
import { Role } from '@/types'

export const useAuth = () => {
  const { user, token, isLoading, setAuth, logout: storeLogout, setLoading } = useAuthStore()
  const navigate = useNavigate()
  const { show } = useToast()

  const login = async (data: LoginData) => {
    setLoading(true)
    try {
      const res = await authApi.login(data)
      setAuth(res.user, res.token)
      show('Welcome back, ' + res.user.name + '!', 'success')
      redirectByRole(res.user.role)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Login failed'
      show(msg, 'error')
      throw err
    } finally {
      setLoading(false)
    }
  }

  const register = async (data: RegisterData) => {
    setLoading(true)
    try {
      const res = await authApi.register(data)
      setAuth(res.user, res.token)
      show('Account created! Welcome, ' + res.user.name + '!', 'success')
      redirectByRole(res.user.role)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Registration failed'
      show(msg, 'error')
      throw err
    } finally {
      setLoading(false)
    }
  }

  const logout = () => {
    storeLogout()
    show('Logged out successfully', 'info')
    navigate('/login')
  }

  const redirectByRole = (role: Role) => {
    switch (role) {
      case Role.ADMIN:
        navigate('/admin')
        break
      case Role.OFFICER:
        navigate('/officer')
        break
      case Role.CITIZEN:
      default:
        navigate('/citizen')
        break
    }
  }

  return {
    user,
    token,
    isLoading,
    isAuthenticated: !!token,
    login,
    register,
    logout,
  }
}

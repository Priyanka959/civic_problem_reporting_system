import api from './axios'
import { AuthResponse, User } from '@/types'

export interface RegisterData {
  name: string
  email: string
  password: string
  phone?: string
  role?: string
}

export interface LoginData {
  email: string
  password: string
}

export interface UpdateProfileData {
  name?: string
  phone?: string
  email?: string
}

export const authApi = {
  register: async (data: RegisterData): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/api/auth/register', data)
    return response.data
  },

  login: async (data: LoginData): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/api/auth/login', data)
    return response.data
  },

  getMe: async (): Promise<User> => {
    const response = await api.get<User>('/api/auth/me')
    return response.data
  },

  updateProfile: async (data: UpdateProfileData): Promise<User> => {
    const response = await api.put<User>('/api/auth/profile', data)
    return response.data
  },
}

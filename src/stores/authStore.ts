import { create } from 'zustand'
import { persist } from 'zustand/middleware'

import api from '@/lib/api'

type UserRole = 'user' | 'admin'

export interface AuthUser {
  _id: string
  email: string
  firstName: string
  lastName: string
  role: UserRole
  fullName?: string
}

interface RegisterPayload {
  firstName: string
  lastName: string
  email: string
  password: string
}

interface AuthState {
  user: AuthUser | null
  token: string | null
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<void>
  register: (data: RegisterPayload) => Promise<void>
  logout: () => void
  setSession: (user: AuthUser, token: string) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      login: async (email, password) => {
        const response = await api.post('/users/login', { email, password })
        const { token, user } = response.data
        localStorage.setItem('auth_token', token)
        set({ user, token, isAuthenticated: true })
      },
      register: async (data) => {
        const response = await api.post('/users/register', data)
        const { token, user } = response.data
        localStorage.setItem('auth_token', token)
        set({ user, token, isAuthenticated: true })
      },
      logout: () => {
        localStorage.removeItem('auth_token')
        set({ user: null, token: null, isAuthenticated: false })
      },
      setSession: (user, token) => {
        localStorage.setItem('auth_token', token)
        set({ user, token, isAuthenticated: true })
      },
    }),
    {
      name: 'auth-store',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
)

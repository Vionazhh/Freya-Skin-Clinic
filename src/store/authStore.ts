import { create } from "zustand"
import { persist } from "zustand/middleware"

interface User {
  id: string
  username: string
}

interface AuthState {
  token: string | null
  user: User | null
  isAuthenticated: boolean
  isDefaultPassword: boolean
  setAuth: (token: string, user: User, isDefaultPassword: boolean) => void
  clearAuth: () => void
  setDefaultPassword: (value: boolean) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      isAuthenticated: false,
      isDefaultPassword: false,

      setAuth: (token, user, isDefaultPassword) =>
        set({ token, user, isAuthenticated: true, isDefaultPassword }),

      clearAuth: () =>
        set({ token: null, user: null, isAuthenticated: false, isDefaultPassword: false }),

      setDefaultPassword: (value) =>
        set({ isDefaultPassword: value }),
    }),
    {
      name: "freya-auth",
    }
  )
)

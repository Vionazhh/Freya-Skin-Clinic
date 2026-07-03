import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"
import { authApi } from "@/features/auth/api/authApi"
import { useAuthStore } from "@/store/authStore"
import type { LoginFormValues } from "@/features/auth/types/auth.types"

export function useLogin() {
  const [isLoading, setIsLoading] = useState(false)
  const setAuth = useAuthStore((s) => s.setAuth)
  const navigate = useNavigate()

  const login = async (values: LoginFormValues) => {
    setIsLoading(true)
    try {
      const data = await authApi.login(values)
      setAuth(data.token, data.user, data.is_default_password)
      toast.success("Login berhasil")
      if (data.is_default_password) {
        navigate("/ganti-password", { replace: true })
      } else {
        navigate("/dashboard", { replace: true })
      }
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        "Kredensial tidak valid."
      toast.error(msg)
    } finally {
      setIsLoading(false)
    }
  }

  return { login, isLoading }
}

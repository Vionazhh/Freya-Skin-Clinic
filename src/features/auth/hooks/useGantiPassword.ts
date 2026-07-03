import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"
import { authApi } from "@/features/auth/api/authApi"
import { useAuthStore } from "@/store/authStore"
import type { GantiPasswordFormValues } from "@/features/auth/types/auth.types"

export function useGantiPassword() {
  const [isLoading, setIsLoading] = useState(false)
  const { setAuth, user } = useAuthStore()
  const navigate = useNavigate()

  const gantiPassword = async (values: GantiPasswordFormValues) => {
    setIsLoading(true)
    try {
      const res = await authApi.gantiPassword({ password_baru: values.password_baru })
      // Update store dengan token baru + session_id baru dari backend
      if (res?.token && res?.user) {
        setAuth(res.token, res.user, false)
      } else if (user) {
        // Fallback jika response tidak ada (tidak seharusnya terjadi)
        useAuthStore.getState().setDefaultPassword(false)
      }
      toast.success("Password berhasil diperbarui")
      navigate("/dashboard", { replace: true })
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        "Gagal mengubah password. Coba lagi."
      toast.error(msg)
    } finally {
      setIsLoading(false)
    }
  }

  return { gantiPassword, isLoading }
}

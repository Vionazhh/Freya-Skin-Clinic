import { Navigate } from "react-router-dom"
import { useAuthStore } from "@/store/authStore"
import { GantiPasswordForm } from "@/features/auth/components/GantiPasswordForm"

export function GantiPasswordPage() {
  const { isAuthenticated, isDefaultPassword } = useAuthStore()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (!isDefaultPassword) {
    return <Navigate to="/dashboard" replace />
  }

  return (
    <div className="min-h-screen bg-brand-bg-soft flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-primary mb-4">
            <span className="text-white font-bold text-xl">F</span>
          </div>
          <h1 className="text-2xl font-bold text-brand-primary">Freya Skin Clinic</h1>
          <p className="text-sm text-muted-foreground mt-1">Sistem Manajemen Stok Farmasi</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-card p-8">
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-gray-800">Ganti Password</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Anda menggunakan password default. Silakan buat password baru sebelum melanjutkan.
            </p>
          </div>
          <GantiPasswordForm />
        </div>
      </div>
    </div>
  )
}

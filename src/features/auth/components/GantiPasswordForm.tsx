import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { gantiPasswordSchema, type GantiPasswordFormValues } from "@/features/auth/types/auth.types"
import { useGantiPassword } from "@/features/auth/hooks/useGantiPassword"
import { Button } from "@/shared/components/ui/button"
import { Input } from "@/shared/components/ui/input"
import { Label } from "@/shared/components/ui/label"

export function GantiPasswordForm() {
  const { gantiPassword, isLoading } = useGantiPassword()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<GantiPasswordFormValues>({
    resolver: zodResolver(gantiPasswordSchema),
  })

  return (
    <form onSubmit={handleSubmit(gantiPassword)} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="password_baru">Password Baru</Label>
        <Input
          id="password_baru"
          type="password"
          placeholder="Minimal 8 karakter"
          autoComplete="new-password"
          {...register("password_baru")}
        />
        {errors.password_baru && (
          <p className="text-xs text-destructive">{errors.password_baru.message}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="konfirmasi_password">Konfirmasi Password Baru</Label>
        <Input
          id="konfirmasi_password"
          type="password"
          placeholder="Ulangi password baru"
          autoComplete="new-password"
          {...register("konfirmasi_password")}
        />
        {errors.konfirmasi_password && (
          <p className="text-xs text-destructive">{errors.konfirmasi_password.message}</p>
        )}
      </div>

      <Button
        type="submit"
        variant="primary"
        className="w-full"
        isLoading={isLoading}
        disabled={isLoading}
      >
        Simpan Password Baru
      </Button>
    </form>
  )
}

import { z } from "zod"

// --- Types ---

export interface LoginRequest {
  username: string
  password: string
}

export interface UserPayload {
  id: string
  username: string
}

export interface LoginResponse {
  token: string
  user: UserPayload
  is_default_password: boolean
}

export interface GantiPasswordRequest {
  password_baru: string
}

// --- Zod Schemas ---

export const loginSchema = z.object({
  username: z.string().min(1, "Username wajib diisi"),
  password: z.string().min(1, "Password wajib diisi"),
})

export const gantiPasswordSchema = z
  .object({
    password_baru: z.string().min(8, "Password minimal 8 karakter"),
    konfirmasi_password: z.string().min(1, "Konfirmasi password wajib diisi"),
  })
  .refine((data) => data.password_baru === data.konfirmasi_password, {
    message: "Konfirmasi password tidak sesuai",
    path: ["konfirmasi_password"],
  })

export type LoginFormValues = z.infer<typeof loginSchema>
export type GantiPasswordFormValues = z.infer<typeof gantiPasswordSchema>

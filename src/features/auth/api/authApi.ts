import { axiosClient } from "@/shared/lib/axiosClient"
import type { LoginRequest, LoginResponse, GantiPasswordRequest } from "@/features/auth/types/auth.types"

export const authApi = {
  login: async (req: LoginRequest): Promise<LoginResponse> => {
    const res = await axiosClient.post<{ success: boolean; data: LoginResponse }>("/auth/login", req)
    return res.data.data
  },

  gantiPassword: async (req: GantiPasswordRequest): Promise<LoginResponse> => {
    const res = await axiosClient.put<{ success: boolean; data: LoginResponse }>("/auth/password", req)
    return res.data.data
  },
}

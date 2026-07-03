import { axiosClient } from "@/shared/lib/axiosClient"
import type { StokMasuk, StokMasukRequest, UpdateStokMasukRequest } from "@/features/stok-masuk/types/stok-masuk.types"

interface ApiResponse<T> {
  success: boolean
  message: string
  data: T
}

export const stokMasukApi = {
  getAll: async (): Promise<StokMasuk[]> => {
    const res = await axiosClient.get<ApiResponse<StokMasuk[]>>("/stok-masuk")
    return res.data.data
  },

  create: async (req: StokMasukRequest): Promise<StokMasuk> => {
    const res = await axiosClient.post<ApiResponse<StokMasuk>>("/stok-masuk", req)
    return res.data.data
  },

  update: async (id: string, req: UpdateStokMasukRequest): Promise<void> => {
    await axiosClient.put(`/stok-masuk/${id}`, req)
  },

  delete: async (id: string): Promise<void> => {
    await axiosClient.delete(`/stok-masuk/${id}`)
  },
}

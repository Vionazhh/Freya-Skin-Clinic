import { axiosClient } from "@/shared/lib/axiosClient"
import type { Kategori, CreateKategoriRequest, UpdateKategoriRequest } from "@/features/kategori/types/kategori.types"

interface ApiResponse<T> {
  success: boolean
  message: string
  data: T
}

export const kategoriApi = {
  getAll: async (): Promise<Kategori[]> => {
    const res = await axiosClient.get<ApiResponse<Kategori[]>>("/kategori")
    return res.data.data
  },

  create: async (req: CreateKategoriRequest): Promise<Kategori> => {
    const res = await axiosClient.post<ApiResponse<Kategori>>("/kategori", req)
    return res.data.data
  },

  update: async (id: string, req: UpdateKategoriRequest): Promise<Kategori> => {
    const res = await axiosClient.put<ApiResponse<Kategori>>(`/kategori/${id}`, req)
    return res.data.data
  },

  remove: async (id: string): Promise<void> => {
    await axiosClient.delete(`/kategori/${id}`)
  },
}

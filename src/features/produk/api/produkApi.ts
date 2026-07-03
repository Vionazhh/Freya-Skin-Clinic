import { axiosClient } from "@/shared/lib/axiosClient"
import type { Produk, CreateProdukRequest, UpdateProdukRequest } from "@/features/produk/types/produk.types"

interface ApiResponse<T> {
  success: boolean
  message: string
  data: T
}

export const produkApi = {
  getAll: async (): Promise<Produk[]> => {
    const res = await axiosClient.get<ApiResponse<Produk[]>>("/produk")
    return res.data.data
  },

  create: async (req: CreateProdukRequest): Promise<Produk> => {
    const res = await axiosClient.post<ApiResponse<Produk>>("/produk", req)
    return res.data.data
  },

  update: async (id: string, req: UpdateProdukRequest): Promise<Produk> => {
    const res = await axiosClient.put<ApiResponse<Produk>>(`/produk/${id}`, req)
    return res.data.data
  },

  remove: async (id: string): Promise<void> => {
    await axiosClient.delete(`/produk/${id}`)
  },
}

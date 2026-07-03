import { axiosClient } from "@/shared/lib/axiosClient"
import type { StokKeluar, StokKeluarRequest, PreviewBatch } from "@/features/stok-keluar/types/stok-keluar.types"

interface ApiResponse<T> {
  success: boolean
  message: string
  data: T
}

export const stokKeluarApi = {
  getAll: async (): Promise<StokKeluar[]> => {
    const res = await axiosClient.get<ApiResponse<StokKeluar[]>>("/stok-keluar")
    return res.data.data
  },

  previewBatch: async (produkId: string): Promise<PreviewBatch> => {
    const res = await axiosClient.get<ApiResponse<PreviewBatch>>(`/stok-keluar/preview-batch?produk_id=${produkId}`)
    return res.data.data
  },

  create: async (req: StokKeluarRequest): Promise<StokKeluar> => {
    const res = await axiosClient.post<ApiResponse<StokKeluar>>("/stok-keluar", req)
    return res.data.data
  },
}

import { axiosClient } from "@/shared/lib/axiosClient"
import type { StokOpname, SelesaikanOpnameRequest } from "@/features/opname/types/opname.types"

interface ApiResponse<T> {
  success: boolean
  message: string
  data: T
}

export const opnameApi = {
  getAll: async (): Promise<StokOpname[]> => {
    const res = await axiosClient.get<ApiResponse<StokOpname[]>>("/opname")
    return res.data.data
  },

  mulai: async (): Promise<StokOpname> => {
    const res = await axiosClient.post<ApiResponse<StokOpname>>("/opname")
    return res.data.data
  },

  getDetail: async (id: string): Promise<StokOpname> => {
    const res = await axiosClient.get<ApiResponse<StokOpname>>(`/opname/${id}`)
    return res.data.data
  },

  selesaikan: async (id: string, req: SelesaikanOpnameRequest): Promise<void> => {
    await axiosClient.post(`/opname/${id}/selesaikan`, req)
  },

  batalkan: async (id: string): Promise<void> => {
    await axiosClient.post(`/opname/${id}/batalkan`)
  },
}

import { axiosClient } from "@/shared/lib/axiosClient"
import type { MonitoringProdukItem, MonitoringFilter } from "@/features/monitoring/types/monitoring.types"

interface ApiResponse<T> {
  success: boolean
  message: string
  data: T
}

export const monitoringApi = {
  getAll: async (filter?: MonitoringFilter): Promise<MonitoringProdukItem[]> => {
    const params = new URLSearchParams()
    if (filter?.kategori_id) params.append("kategori_id", filter.kategori_id)
    if (filter?.indikator_expired) params.append("indikator_expired", filter.indikator_expired)
    if (filter?.status_bud) params.append("status_bud", filter.status_bud)
    if (filter?.nama_produk) params.append("nama_produk", filter.nama_produk)
    const res = await axiosClient.get<ApiResponse<MonitoringProdukItem[]>>(
      `/monitoring?${params.toString()}`
    )
    return res.data.data
  },
}

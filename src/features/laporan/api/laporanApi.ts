import { axiosClient } from "@/shared/lib/axiosClient"
import type {
  LaporanStokMasukItem,
  LaporanStokKeluarItem,
  LaporanSisaStokItem,
  LaporanFilter,
} from "@/features/laporan/types/laporan.types"

interface ApiResponse<T> {
  success: boolean
  message: string
  data: T
}

export const laporanApi = {
  getStokMasuk: async (filter: LaporanFilter): Promise<LaporanStokMasukItem[]> => {
    const params = new URLSearchParams({ dari: filter.dari!, sampai: filter.sampai! })
    if (filter.kategori_id) params.append("kategori_id", filter.kategori_id)
    if (filter.produk_id) params.append("produk_id", filter.produk_id)
    const res = await axiosClient.get<ApiResponse<LaporanStokMasukItem[]>>(`/laporan/stok-masuk?${params}`)
    return res.data.data
  },

  getStokKeluar: async (filter: LaporanFilter): Promise<LaporanStokKeluarItem[]> => {
    const params = new URLSearchParams({ dari: filter.dari!, sampai: filter.sampai! })
    if (filter.kategori_id) params.append("kategori_id", filter.kategori_id)
    if (filter.produk_id) params.append("produk_id", filter.produk_id)
    const res = await axiosClient.get<ApiResponse<LaporanStokKeluarItem[]>>(`/laporan/stok-keluar?${params}`)
    return res.data.data
  },

  getSisaStok: async (filter: LaporanFilter): Promise<LaporanSisaStokItem[]> => {
    const params = new URLSearchParams()
    if (filter.dari) params.append("dari", filter.dari)
    if (filter.sampai) params.append("sampai", filter.sampai)
    if (filter.kategori_id) params.append("kategori_id", filter.kategori_id)
    if (filter.produk_id) params.append("produk_id", filter.produk_id)
    const res = await axiosClient.get<ApiResponse<LaporanSisaStokItem[]>>(`/laporan/sisa-stok?${params}`)
    return res.data.data
  },
}

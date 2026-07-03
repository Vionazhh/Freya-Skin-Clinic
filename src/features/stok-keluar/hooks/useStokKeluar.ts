import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { stokKeluarApi } from "@/features/stok-keluar/api/stokKeluarApi"
import type { StokKeluarRequest } from "@/features/stok-keluar/types/stok-keluar.types"

const QUERY_KEY = ["stok-keluar"]

export function useStokKeluarList() {
  return useQuery({
    queryKey: QUERY_KEY,
    queryFn: stokKeluarApi.getAll,
  })
}

export function usePreviewBatch(produkId: string | null) {
  return useQuery({
    queryKey: ["preview-batch", produkId],
    queryFn: () => stokKeluarApi.previewBatch(produkId!),
    enabled: !!produkId,
  })
}

export function useCreateStokKeluar() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (req: StokKeluarRequest) => stokKeluarApi.create(req),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEY })
      qc.invalidateQueries({ queryKey: ["produk"] })
      qc.invalidateQueries({ queryKey: ["preview-batch"] })
      toast.success("Data penggunaan berhasil disimpan.")
    },
    onError: (err: { response?: { data?: { message?: string } } }) => {
      toast.error(err?.response?.data?.message ?? "Gagal menyimpan stok keluar.")
    },
  })
}

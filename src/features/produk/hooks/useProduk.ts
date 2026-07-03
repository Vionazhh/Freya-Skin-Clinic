import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { produkApi } from "@/features/produk/api/produkApi"
import type { CreateProdukRequest, UpdateProdukRequest } from "@/features/produk/types/produk.types"

const QUERY_KEY = ["produk"]

export function useProdukList() {
  return useQuery({
    queryKey: QUERY_KEY,
    queryFn: produkApi.getAll,
  })
}

export function useCreateProduk() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (req: CreateProdukRequest) => produkApi.create(req),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEY })
      toast.success("Produk berhasil ditambahkan.")
    },
    onError: (err: { response?: { data?: { message?: string } } }) => {
      toast.error(err?.response?.data?.message ?? "Gagal menambahkan produk.")
    },
  })
}

export function useUpdateProduk() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, req }: { id: string; req: UpdateProdukRequest }) =>
      produkApi.update(id, req),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEY })
      qc.invalidateQueries({ queryKey: ["stok-masuk"] })
      qc.invalidateQueries({ queryKey: ["preview-batch"] })
      toast.success("Produk berhasil diperbarui.")
    },
    onError: (err: { response?: { data?: { message?: string } } }) => {
      toast.error(err?.response?.data?.message ?? "Gagal memperbarui produk.")
    },
  })
}

export function useDeleteProduk() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => produkApi.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEY })
      toast.success("Data produk berhasil dihapus.")
    },
    onError: (err: { response?: { data?: { message?: string } } }) => {
      toast.error(err?.response?.data?.message ?? "Gagal menghapus produk.")
    },
  })
}

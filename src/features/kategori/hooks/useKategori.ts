import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { kategoriApi } from "@/features/kategori/api/kategoriApi"
import type { CreateKategoriRequest, UpdateKategoriRequest } from "@/features/kategori/types/kategori.types"

const QUERY_KEY = ["kategori"]

export function useKategoriList() {
  return useQuery({
    queryKey: QUERY_KEY,
    queryFn: kategoriApi.getAll,
  })
}

export function useCreateKategori() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (req: CreateKategoriRequest) => kategoriApi.create(req),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEY })
      toast.success("Kategori berhasil ditambahkan.")
    },
    onError: (err: { response?: { data?: { message?: string } } }) => {
      toast.error(err?.response?.data?.message ?? "Gagal menambahkan kategori.")
    },
  })
}

export function useUpdateKategori() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, req }: { id: string; req: UpdateKategoriRequest }) =>
      kategoriApi.update(id, req),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEY })
      toast.success("Kategori berhasil diperbarui.")
    },
    onError: (err: { response?: { data?: { message?: string } } }) => {
      toast.error(err?.response?.data?.message ?? "Gagal memperbarui kategori.")
    },
  })
}

export function useDeleteKategori() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => kategoriApi.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEY })
      toast.success("Kategori berhasil dihapus.")
    },
    onError: (err: { response?: { data?: { message?: string } } }) => {
      toast.error(err?.response?.data?.message ?? "Gagal menghapus kategori.")
    },
  })
}

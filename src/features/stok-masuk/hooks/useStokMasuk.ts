import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { stokMasukApi } from "@/features/stok-masuk/api/stokMasukApi";
import type {
  StokMasukRequest,
  UpdateStokMasukRequest,
} from "@/features/stok-masuk/types/stok-masuk.types";

const QUERY_KEY = ["stok-masuk"];

export function useStokMasukList() {
  return useQuery({
    queryKey: QUERY_KEY,
    queryFn: stokMasukApi.getAll,
  });
}

export function useCreateStokMasuk() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (req: StokMasukRequest) => stokMasukApi.create(req),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEY, refetchType: "all" });
      qc.invalidateQueries({ queryKey: ["produk"], refetchType: "all" });
      qc.invalidateQueries({ queryKey: ["preview-batch"], refetchType: "all" });
      qc.invalidateQueries({ queryKey: ["stok-keluar"], refetchType: "all" });
      toast.success("Data stok masuk berhasil disimpan.");
    },
    onError: (err: { response?: { data?: { message?: string } } }) => {
      toast.error(
        err?.response?.data?.message ?? "Gagal menyimpan stok masuk.",
      );
    },
  });
}

export function useUpdateStokMasuk() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, req }: { id: string; req: UpdateStokMasukRequest }) =>
      stokMasukApi.update(id, req),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEY, refetchType: "all" });
      qc.invalidateQueries({ queryKey: ["produk"], refetchType: "all" });
      qc.invalidateQueries({ queryKey: ["preview-batch"], refetchType: "all" });
      qc.invalidateQueries({ queryKey: ["stok-keluar"], refetchType: "all" });
      toast.success("Data stok masuk berhasil diubah.");
    },
    onError: (err: { response?: { data?: { message?: string } } }) => {
      toast.error(err?.response?.data?.message ?? "Gagal mengubah stok masuk.");
    },
  });
}

export function useDeleteStokMasuk() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => stokMasukApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEY, refetchType: "all" });
      qc.invalidateQueries({ queryKey: ["produk"], refetchType: "all" });
      qc.invalidateQueries({ queryKey: ["preview-batch"], refetchType: "all" });
      qc.invalidateQueries({ queryKey: ["stok-keluar"], refetchType: "all" });
      toast.success("Data stok masuk berhasil dihapus.");
    },
    onError: (err: { response?: { data?: { message?: string } } }) => {
      toast.error(
        err?.response?.data?.message ?? "Gagal menghapus stok masuk.",
      );
    },
  });
}

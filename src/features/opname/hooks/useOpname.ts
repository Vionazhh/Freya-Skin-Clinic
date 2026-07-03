import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { opnameApi } from "@/features/opname/api/opnameApi";
import type { SelesaikanOpnameRequest } from "@/features/opname/types/opname.types";

const QUERY_KEY = ["opname"];

export function useOpnameList() {
  return useQuery({
    queryKey: QUERY_KEY,
    queryFn: opnameApi.getAll,
  });
}

export function useOpnameDetail(id: string | null) {
  return useQuery({
    queryKey: [...QUERY_KEY, id],
    queryFn: () => opnameApi.getDetail(id!),
    enabled: !!id,
  });
}

export function useMulaiOpname() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: opnameApi.mulai,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEY });
    },
    onError: (err: { response?: { data?: { message?: string } } }) => {
      toast.error(err?.response?.data?.message ?? "Gagal memulai opname.");
    },
  });
}

export function useSelesaikanOpname() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, req }: { id: string; req: SelesaikanOpnameRequest }) =>
      opnameApi.selesaikan(id, req),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEY });
      qc.invalidateQueries({ queryKey: ["produk"] });
      toast.success("Stok opname berhasil disimpan.");
    },
    onError: (err: { response?: { data?: { message?: string } } }) => {
      toast.error(err?.response?.data?.message ?? "Gagal menyimpan opname.");
    },
  });
}

export function useBatalkanOpname() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => opnameApi.batalkan(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEY });
      toast.success("Sesi opname berhasil dibatalkan.");
    },
    onError: (err: { response?: { data?: { message?: string } } }) => {
      toast.error(err?.response?.data?.message ?? "Gagal membatalkan opname.");
    },
  });
}

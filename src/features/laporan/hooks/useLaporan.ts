import { useQuery } from "@tanstack/react-query";
import { laporanApi } from "@/features/laporan/api/laporanApi";
import type { LaporanFilter } from "@/features/laporan/types/laporan.types";

export function useLaporanStokMasuk(filter: LaporanFilter | null) {
  return useQuery({
    queryKey: ["laporan-stok-masuk", filter],
    queryFn: () => laporanApi.getStokMasuk(filter!),
    enabled: !!filter?.dari && !!filter?.sampai,
  });
}

export function useLaporanStokKeluar(filter: LaporanFilter | null) {
  return useQuery({
    queryKey: ["laporan-stok-keluar", filter],
    queryFn: () => laporanApi.getStokKeluar(filter!),
    enabled: !!filter?.dari && !!filter?.sampai,
  });
}

export function useLaporanSisaStok(kategoriId?: string) {
  return useQuery({
    queryKey: ["laporan-sisa-stok", kategoriId],
    queryFn: () =>
      laporanApi.getSisaStok({
        kategori_id: kategoriId || undefined,
      } as LaporanFilter),
  });
}

export interface StokKeluar {
  id: string;
  id_produk: string;
  nama_produk: string;
  kode_batch: string;
  pola_penggunaan: string;
  satuan_isi: string;
  tanggal_penggunaan: string;
  jumlah_kemasan_dipakai: number;
  jumlah_isi_dipakai: number;
  keterangan?: string;
  created_at: string;
}

export interface StokKeluarRequest {
  id_produk: string;
  tanggal_penggunaan: string;
  jumlah_kemasan_dipakai?: number;
  jumlah_isi_dipakai?: number;
  keterangan?: string;
}

export interface KemasanTerbukaInfo {
  id: string;
  bud: string;
  isi_tersisa: number;
  status_bud: "AKTIF" | "KADALUWARSA";
}

export interface PreviewBatch {
  id_batch: string;
  kode_batch: string;
  expired_date: string;
  stok_kemasan: number;
  total_isi_tersedia: number;
  total_stok_semua: number;
  pola_penggunaan: string;
  satuan_isi: string;
  isi_per_kemasan?: number | null;
  kemasan_terbuka?: KemasanTerbukaInfo | null;
}

export interface MonitoringKemasanTerbuka {
  id: string;
  tanggal_dibuka: string;
  bud: string;
  isi_awal: number;
  isi_tersisa: number;
  status_bud: "AKTIF" | "KADALUWARSA";
}

export interface MonitoringBatchItem {
  id_batch: string;
  kode_batch: string;
  expired_date: string;
  stok_kemasan: number;
  total_isi_tersedia: number;
  status_batch: "AKTIF" | "HABIS" | "KADALUWARSA";
  indikator_expired: "AMAN" | "MENDEKATI" | "KADALUWARSA";
  kemasan_terbuka?: MonitoringKemasanTerbuka | null;
}

export interface MonitoringProdukItem {
  id_produk: string;
  kode_produk: string;
  nama_produk: string;
  id_kategori: string;
  nama_kategori: string;
  pola_penggunaan: string;
  satuan_isi: string;
  total_stok: number;
  total_isi: number;
  batches: MonitoringBatchItem[];
}

export interface MonitoringFilter {
  kategori_id?: string;
  indikator_expired?: string;
  status_bud?: string;
  nama_produk?: string;
}

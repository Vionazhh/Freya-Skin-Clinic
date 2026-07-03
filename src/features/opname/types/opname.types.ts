export interface OpnameItem {
  id_batch: string;
  kode_batch: string;
  nama_produk: string;
  expired_date: string;
  pola_penggunaan: string;
  satuan_isi: string;
  id_kemasan_terbuka?: string | null;
  isi_tersisa?: number | null;
  stok_sistem: number;
  stok_kemasan_sistem?: number | null;
  stok_fisik?: number | null;
  selisih?: number | null;
  sisa_isi_sistem?: number | null;
  sisa_isi_fisik?: number | null;
  selisih_sisa_isi?: number | null;
  keterangan?: string;
}

export interface StokOpname {
  id: string;
  id_user: string;
  tanggal_opname: string;
  status: "AKTIF" | "SELESAI" | "DIBATALKAN";
  catatan?: string;
  created_at: string;
  items?: OpnameItem[];
}

export interface DetailOpnameInput {
  id_batch: string;
  id_kemasan_terbuka?: string | null;
  stok_fisik: number;
  sisa_isi_terbuka?: number | null;
  keterangan?: string;
}

export interface SelesaikanOpnameRequest {
  details: DetailOpnameInput[];
}

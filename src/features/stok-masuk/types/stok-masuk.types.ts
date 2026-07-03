export interface StokMasuk {
  id: string;
  id_produk: string;
  kode_produk: string;
  nama_produk: string;
  nama_kategori: string;
  pola_penggunaan: string;
  satuan_isi: string;
  isi_per_kemasan?: number | null;
  kode_batch: string;
  tanggal_penerimaan: string;
  expired_date: string;
  jumlah_kemasan: number;
  total_isi_masuk: number;
  keterangan?: string;
  created_at: string;
  batch_digunakan: boolean;
}

export interface StokMasukRequest {
  id_produk: string;
  tanggal_penerimaan: string;
  expired_date: string;
  jumlah_kemasan: number;
  keterangan?: string;
}

export interface UpdateStokMasukRequest {
  tanggal_penerimaan: string;
  jumlah_kemasan: number;
  keterangan?: string;
}

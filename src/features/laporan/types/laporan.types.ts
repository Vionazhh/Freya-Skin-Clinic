export interface LaporanFilter {
  dari?: string;
  sampai?: string;
  kategori_id?: string;
  produk_id?: string;
}

export interface LaporanStokMasukItem {
  id: string;
  tanggal_penerimaan: string;
  nama_produk: string;
  kode_produk: string;
  nama_kategori: string;
  pola_penggunaan: string;
  satuan_isi: string;
  kode_batch: string;
  expired_date: string;
  jumlah_kemasan: number;
  total_isi_masuk: number;
  keterangan?: string;
}

export interface LaporanStokKeluarItem {
  id: string;
  tanggal_penggunaan: string;
  nama_produk: string;
  kode_produk: string;
  nama_kategori: string;
  kode_batch: string;
  pola_penggunaan: string;
  satuan_isi: string;
  jumlah_kemasan_dipakai: number;
  jumlah_isi_dipakai: number;
  keterangan?: string;
}

export interface LaporanSisaStokItem {
  kode_produk: string;
  nama_produk: string;
  nama_kategori: string;
  pola_penggunaan: string;
  satuan_isi: string;
  total_stok: number;
  total_isi: number;
}

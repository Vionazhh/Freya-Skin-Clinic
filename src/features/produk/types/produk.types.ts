export type PolaPenggunaan = 'FULL_USE' | 'PARTIAL_USE'

export interface Produk {
  id: string
  kode_produk: string
  nama_produk: string
  id_kategori: string
  nama_kategori: string
  bentuk_kemasan: string
  satuan_isi: string
  isi_per_kemasan?: number | null
  pola_penggunaan: PolaPenggunaan
  stok_kemasan: number
  total_isi_tersedia: number
  has_transaksi: boolean
}

export interface CreateProdukRequest {
  nama_produk: string
  id_kategori: string
  bentuk_kemasan: string
  satuan_isi: string
  isi_per_kemasan?: number | null
  pola_penggunaan: PolaPenggunaan
}

export interface UpdateProdukRequest {
  nama_produk: string
  id_kategori: string
  bentuk_kemasan: string
  satuan_isi: string
  isi_per_kemasan?: number | null
  pola_penggunaan: PolaPenggunaan
}

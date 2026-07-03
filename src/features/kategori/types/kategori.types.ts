export interface Kategori {
  id: string
  kode_kategori: string
  nama_kategori: string
  jumlah_produk: number
  created_at?: string
  updated_at?: string
}

export interface CreateKategoriRequest {
  nama_kategori: string
}

export interface UpdateKategoriRequest {
  nama_kategori: string
}

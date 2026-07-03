import { useState } from "react"
import { type ColumnDef } from "@tanstack/react-table"
import { Search, Pencil, Trash2 } from "lucide-react"
import { PageHeader } from "@/shared/components/page/PageHeader"
import { DataTable } from "@/shared/components/table/DataTable"
import { Button } from "@/shared/components/ui/button"
import { Input } from "@/shared/components/ui/input"
import { ConfirmDialog } from "@/shared/components/dialog/ConfirmDialog"
import { StokMasukFormModal } from "@/features/stok-masuk/components/StokMasukFormModal"
import { StokMasukEditModal } from "@/features/stok-masuk/components/StokMasukEditModal"
import { useStokMasukList, useDeleteStokMasuk } from "@/features/stok-masuk/hooks/useStokMasuk"
import type { StokMasuk } from "@/features/stok-masuk/types/stok-masuk.types"

export function StokMasukPage() {
  const { data = [], isLoading } = useStokMasukList()
  const deleteMutation = useDeleteStokMasuk()
  const [modalOpen, setModalOpen] = useState(false)
  const [editData, setEditData] = useState<StokMasuk | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<{ open: boolean; id: string }>({ open: false, id: "" })
  const [search, setSearch] = useState("")
  const [searchQuery, setSearchQuery] = useState("")

  const filtered = data.filter((item) =>
    searchQuery === "" ||
    item.nama_produk.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.kode_produk.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const columns: ColumnDef<StokMasuk>[] = [
    { accessorKey: "tanggal_penerimaan", header: "Tanggal" },
    {
      accessorKey: "nama_produk",
      header: "Produk",
      cell: ({ row }) => (
        <div>
          <p className="font-medium">{row.original.nama_produk}</p>
          <p className="text-xs text-muted-foreground">{row.original.kode_produk} · {row.original.nama_kategori}</p>
        </div>
      ),
    },
    { accessorKey: "kode_batch", header: "Kode Batch" },
    { accessorKey: "expired_date", header: "Expired" },
    {
      accessorKey: "jumlah_kemasan",
      header: "Jumlah Kemasan",
      cell: ({ row }) => <span className="font-medium">{row.original.jumlah_kemasan}</span>,
    },
    {
      accessorKey: "total_isi_masuk",
      header: "Total Isi Masuk",
      cell: ({ row }) => (
        <span>
          {row.original.pola_penggunaan === "PARTIAL_USE"
            ? <>{row.original.total_isi_masuk} <span className="text-muted-foreground text-xs">{row.original.satuan_isi}</span></>
            : <span className="text-muted-foreground text-xs">—</span>
          }
        </span>
      ),
    },
    {
      accessorKey: "keterangan",
      header: "Keterangan",
      cell: ({ row }) => (
        <span className="text-muted-foreground text-sm">{row.original.keterangan || "—"}</span>
      ),
    },
    {
      id: "aksi",
      header: "Aksi",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={row.original.batch_digunakan}
            title={row.original.batch_digunakan ? "Tidak dapat diubah karena batch sudah digunakan dalam transaksi stok keluar" : undefined}
            onClick={() => !row.original.batch_digunakan && setEditData(row.original)}
          >
            <Pencil className="h-3.5 w-3.5 mr-1" />Ubah
          </Button>
          <Button
            variant="destructive"
            size="sm"
            disabled={row.original.batch_digunakan}
            title={row.original.batch_digunakan ? "Tidak dapat dihapus karena batch sudah digunakan dalam transaksi stok keluar" : undefined}
            onClick={() => !row.original.batch_digunakan && setConfirmDelete({ open: true, id: row.original.id })}
          >
            <Trash2 className="h-3.5 w-3.5 mr-1" />Hapus
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Kelola Stok Masuk"
        subtitle="Riwayat penerimaan produk farmasi"
        action={
          <Button variant="primary" onClick={() => setModalOpen(true)}>
            Tambah Penerimaan
          </Button>
        }
      />

      <div className="bg-white rounded-xl shadow-soft p-6">
        <div className="flex items-center gap-2 mb-4">
          <Input
            placeholder="Cari nama / kode produk..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && setSearchQuery(search)}
            className="h-9 max-w-xs"
          />
          <button
            onClick={() => setSearchQuery(search)}
            className="h-9 w-9 flex items-center justify-center rounded-md bg-brand-primary text-white hover:bg-brand-primary/90 shrink-0"
          >
            <Search className="h-4 w-4" />
          </button>
        </div>
        <DataTable
          columns={columns}
          data={filtered}
          isLoading={isLoading}
          emptyMessage="Belum ada data penerimaan stok"
        />
      </div>

      <StokMasukFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
      />

      {editData && (
        <StokMasukEditModal
          open={!!editData}
          data={editData}
          onClose={() => setEditData(null)}
        />
      )}

      <ConfirmDialog
        open={confirmDelete.open}
        title="Hapus Data Penerimaan"
        description="Apakah Anda yakin ingin menghapus data stok masuk ini? Batch terkait akan ikut terhapus. Hanya bisa dihapus jika batch belum pernah digunakan."
        onConfirm={() => {
          deleteMutation.mutate(confirmDelete.id, {
            onSettled: () => setConfirmDelete({ open: false, id: "" }),
          })
        }}
        onCancel={() => setConfirmDelete({ open: false, id: "" })}
        isLoading={deleteMutation.isPending}
        confirmLabel="Hapus"
      />
    </div>
  )
}

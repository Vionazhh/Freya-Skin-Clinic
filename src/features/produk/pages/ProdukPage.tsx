import { useState } from "react"
import { type ColumnDef } from "@tanstack/react-table"
import { Pencil, Trash2 } from "lucide-react"
import { PageHeader } from "@/shared/components/page/PageHeader"
import { DataTable } from "@/shared/components/table/DataTable"
import { Button } from "@/shared/components/ui/button"
import { Badge } from "@/shared/components/ui/badge"
import { ConfirmDialog } from "@/shared/components/dialog/ConfirmDialog"
import { ProdukFormModal } from "@/features/produk/components/ProdukFormModal"
import { useProdukList, useDeleteProduk } from "@/features/produk/hooks/useProduk"
import type { Produk } from "@/features/produk/types/produk.types"

export function ProdukPage() {
  const { data = [], isLoading } = useProdukList()
  const deleteMutation = useDeleteProduk()

  const [modal, setModal] = useState<{ open: boolean; mode: "create" | "edit"; data?: Produk }>({
    open: false, mode: "create",
  })
  const [confirmDelete, setConfirmDelete] = useState<{ open: boolean; id: string }>({
    open: false, id: "",
  })

  const columns: ColumnDef<Produk>[] = [
    { accessorKey: "kode_produk", header: "Kode Produk" },
    { accessorKey: "nama_produk", header: "Nama Produk" },
    { accessorKey: "nama_kategori", header: "Kategori" },
    { accessorKey: "bentuk_kemasan", header: "Kemasan" },
    { accessorKey: "satuan_isi", header: "Satuan Isi" },
    {
      accessorKey: "isi_per_kemasan",
      header: "Isi/Kemasan",
      cell: ({ row }) => (
        row.original.pola_penggunaan === "FULL_USE"
          ? <span className="text-muted-foreground text-xs">per pcs</span>
          : row.original.isi_per_kemasan
            ? <span>{row.original.isi_per_kemasan} {row.original.satuan_isi}</span>
            : <span className="text-muted-foreground">—</span>
      ),
    },
    {
      accessorKey: "pola_penggunaan",
      header: "Pola",
      cell: ({ row }) => (
        <Badge variant={row.original.pola_penggunaan === "PARTIAL_USE" ? "pink" : "alt"}>
          {row.original.pola_penggunaan === "PARTIAL_USE" ? "Partial" : "Full"}
        </Badge>
      ),
    },
    {
      accessorKey: "stok_kemasan",
      header: "Stok Kemasan",
      cell: ({ row }) => <span className="font-medium">{row.original.stok_kemasan}</span>,
    },
    {
      accessorKey: "total_isi_tersedia",
      header: "Total Isi",
      cell: ({ row }) => (
        <span>{row.original.total_isi_tersedia} {row.original.satuan_isi}</span>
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
            disabled={row.original.has_transaksi}
            title={row.original.has_transaksi ? "Produk tidak dapat diubah karena sudah memiliki riwayat transaksi" : undefined}
            onClick={() => !row.original.has_transaksi && setModal({ open: true, mode: "edit", data: row.original })}
          >
            <Pencil className="h-3.5 w-3.5 mr-1" />Ubah
          </Button>
          <Button variant="destructive" size="sm" onClick={() => setConfirmDelete({ open: true, id: row.original.id })}>
            <Trash2 className="h-3.5 w-3.5 mr-1" />Hapus
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Kelola Produk"
        subtitle="Data master produk farmasi"
        action={
          <Button variant="primary" onClick={() => setModal({ open: true, mode: "create" })}>
            Tambah Produk
          </Button>
        }
      />

      <div className="bg-white rounded-xl shadow-soft p-6">
        <DataTable columns={columns} data={data} isLoading={isLoading} emptyMessage="Belum ada data produk" />
      </div>

      <ProdukFormModal
        mode={modal.mode}
        data={modal.data}
        open={modal.open}
        onClose={() => setModal((m) => ({ ...m, open: false }))}
      />

      <ConfirmDialog
        open={confirmDelete.open}
        title="Hapus Produk"
        description="Apakah Anda yakin ingin menghapus produk ini? Produk dengan stok aktif atau riwayat transaksi tidak dapat dihapus."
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

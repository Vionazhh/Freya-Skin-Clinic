import { useState } from "react"
import { type ColumnDef } from "@tanstack/react-table"
import { Pencil, Trash2 } from "lucide-react"
import { PageHeader } from "@/shared/components/page/PageHeader"
import { DataTable } from "@/shared/components/table/DataTable"
import { Button } from "@/shared/components/ui/button"
import { ConfirmDialog } from "@/shared/components/dialog/ConfirmDialog"
import { KategoriFormModal } from "@/features/kategori/components/KategoriFormModal"
import { useKategoriList, useDeleteKategori } from "@/features/kategori/hooks/useKategori"
import type { Kategori } from "@/features/kategori/types/kategori.types"

export function KategoriPage() {
  const { data = [], isLoading } = useKategoriList()
  const deleteMutation = useDeleteKategori()

  const [modal, setModal] = useState<{
    open: boolean
    mode: "create" | "edit"
    data?: Kategori
  }>({ open: false, mode: "create" })

  const [confirmDelete, setConfirmDelete] = useState<{ open: boolean; id: string }>({
    open: false,
    id: "",
  })

  const columns: ColumnDef<Kategori>[] = [
    {
      accessorKey: "kode_kategori",
      header: "Kode Kategori",
    },
    {
      accessorKey: "nama_kategori",
      header: "Nama Kategori",
    },
    {
      accessorKey: "jumlah_produk",
      header: "Jumlah Produk",
      cell: ({ row }) => (
        <span className="text-muted-foreground">{row.original.jumlah_produk} produk</span>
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
            onClick={() => setModal({ open: true, mode: "edit", data: row.original })}
          >
            <Pencil className="h-3.5 w-3.5 mr-1" />
            Ubah
          </Button>
          <Button
            variant="destructive"
            size="sm"
            disabled={row.original.jumlah_produk > 0}
            title={row.original.jumlah_produk > 0 ? `Tidak dapat dihapus karena masih memiliki ${row.original.jumlah_produk} produk terkait` : undefined}
            onClick={() => setConfirmDelete({ open: true, id: row.original.id })}
          >
            <Trash2 className="h-3.5 w-3.5 mr-1" />
            Hapus
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Kelola Kategori"
        subtitle="Data master kategori produk farmasi"
        action={
          <Button
            variant="primary"
            onClick={() => setModal({ open: true, mode: "create" })}
          >
            Tambah Kategori
          </Button>
        }
      />

      <div className="bg-white rounded-xl shadow-soft p-6">
        <DataTable
          columns={columns}
          data={data}
          isLoading={isLoading}
          emptyMessage="Belum ada data kategori"
        />
      </div>

      <KategoriFormModal
        mode={modal.mode}
        data={modal.data}
        open={modal.open}
        onClose={() => setModal((m) => ({ ...m, open: false }))}
      />

      <ConfirmDialog
        open={confirmDelete.open}
        title="Hapus Kategori"
        description="Apakah Anda yakin ingin menghapus kategori ini? Kategori yang memiliki produk terkait tidak dapat dihapus."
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

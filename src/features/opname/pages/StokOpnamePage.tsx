import { useState } from "react"
import { type ColumnDef } from "@tanstack/react-table"
import { PageHeader } from "@/shared/components/page/PageHeader"
import { DataTable } from "@/shared/components/table/DataTable"
import { Button } from "@/shared/components/ui/button"
import { Badge } from "@/shared/components/ui/badge"
import { ConfirmDialog } from "@/shared/components/dialog/ConfirmDialog"
import { useOpnameList, useMulaiOpname } from "@/features/opname/hooks/useOpname"
import { StokOpnameDetailPage } from "@/features/opname/pages/StokOpnameDetailPage"
import type { StokOpname } from "@/features/opname/types/opname.types"

const statusVariant: Record<string, "default" | "success" | "warning" | "destructive"> = {
  AKTIF: "warning",
  SELESAI: "success",
  DIBATALKAN: "destructive",
}

export function StokOpnamePage() {
  const { data = [], isLoading } = useOpnameList()
  const mulaiMutation = useMulaiOpname()
  const [activeOpnameId, setActiveOpnameId] = useState<string | null>(null)
  const [showConfirmMulai, setShowConfirmMulai] = useState(false)

  const columns: ColumnDef<StokOpname>[] = [
    { accessorKey: "tanggal_opname", header: "Tanggal" },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => (
        <Badge variant={statusVariant[row.original.status] ?? "default"}>
          {row.original.status}
        </Badge>
      ),
    },
    { accessorKey: "created_at", header: "Dibuat" },
    {
      id: "aksi",
      header: "Aksi",
      cell: ({ row }) => (
        <Button
          variant="outline"
          size="sm"
          onClick={() => setActiveOpnameId(row.original.id)}
        >
          {row.original.status === "AKTIF" ? "Lanjutkan" : "Lihat Detail"}
        </Button>
      ),
    },
  ]

  if (activeOpnameId) {
    return (
      <StokOpnameDetailPage
        opnameId={activeOpnameId}
        onBack={() => setActiveOpnameId(null)}
      />
    )
  }

  return (
    <div>
      <PageHeader
        title="Stok Opname"
        subtitle="Pencocokan data stok sistem dengan kondisi fisik"
        action={
          <Button variant="primary" onClick={() => setShowConfirmMulai(true)}>
            Mulai Opname Baru
          </Button>
        }
      />

      <div className="bg-white rounded-xl shadow-soft p-6">
        <DataTable
          columns={columns}
          data={data}
          isLoading={isLoading}
          emptyMessage="Belum ada sesi opname"
        />
      </div>

      <ConfirmDialog
        open={showConfirmMulai}
        title="Mulai Stok Opname Baru"
        description="Sistem akan menampilkan seluruh data stok yang perlu diperiksa. Apakah Anda ingin memulai sesi opname baru?"
        onConfirm={() => {
          mulaiMutation.mutate(undefined, {
            onSuccess: (data) => {
              setShowConfirmMulai(false)
              setActiveOpnameId(data.id)
            },
            onSettled: () => setShowConfirmMulai(false),
          })
        }}
        onCancel={() => setShowConfirmMulai(false)}
        isLoading={mulaiMutation.isPending}
        confirmLabel="Mulai"
      />
    </div>
  )
}

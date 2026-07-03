import { useState } from "react";
import { type ColumnDef } from "@tanstack/react-table";
import { Search } from "lucide-react";
import { PageHeader } from "@/shared/components/page/PageHeader";
import { DataTable } from "@/shared/components/table/DataTable";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { Input } from "@/shared/components/ui/input";
import { StokKeluarFormModal } from "@/features/stok-keluar/components/StokKeluarFormModal";
import { useStokKeluarList } from "@/features/stok-keluar/hooks/useStokKeluar";
import type { StokKeluar } from "@/features/stok-keluar/types/stok-keluar.types";

export function StokKeluarPage() {
  const { data = [], isLoading } = useStokKeluarList();
  const [modalOpen, setModalOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const filtered = data.filter((item) =>
    searchQuery === "" ||
    item.nama_produk.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const columns: ColumnDef<StokKeluar>[] = [
    { accessorKey: "tanggal_penggunaan", header: "Tanggal" },
    { accessorKey: "nama_produk", header: "Produk" },
    { accessorKey: "kode_batch", header: "Kode Batch" },
    {
      accessorKey: "pola_penggunaan",
      header: "Pola",
      cell: ({ row }) => (
        <Badge
          variant={
            row.original.pola_penggunaan === "PARTIAL_USE" ? "pink" : "alt"
          }
        >
          {row.original.pola_penggunaan === "PARTIAL_USE" ? "Partial" : "Full"}
        </Badge>
      ),
    },
    {
      id: "jumlah",
      header: "Jumlah Dipakai",
      cell: ({ row }) =>
        row.original.pola_penggunaan === "FULL_USE" ? (
          <span className="font-medium">
            {row.original.jumlah_kemasan_dipakai} pcs
          </span>
        ) : (
          <span className="font-medium">
            {row.original.jumlah_isi_dipakai}{" "}
            <span className="text-muted-foreground text-xs">
              {row.original.satuan_isi}
            </span>
          </span>
        ),
    },
    {
      accessorKey: "keterangan",
      header: "Keterangan",
      cell: ({ row }) => (
        <span className="text-muted-foreground text-sm">
          {row.original.keterangan || "—"}
        </span>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Kelola Stok Keluar"
        subtitle="Riwayat penggunaan produk farmasi"
        action={
          <Button variant="primary" onClick={() => setModalOpen(true)}>
            Tambah Penggunaan
          </Button>
        }
      />

      <div className="bg-white rounded-xl shadow-soft p-6">
        <div className="flex items-center gap-2 mb-4">
          <Input
            placeholder="Cari nama produk..."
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
          emptyMessage="Belum ada data penggunaan stok"
        />
      </div>

      <StokKeluarFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}

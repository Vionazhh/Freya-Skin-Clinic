import { useState } from "react";
import { type ColumnDef } from "@tanstack/react-table";
import { Search, Download } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/shared/components/page/PageHeader";
import { DataTable } from "@/shared/components/table/DataTable";
import { Input } from "@/shared/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/shared/components/ui/tabs";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { EmptyState } from "@/shared/components/feedback/EmptyState";
import {
  useLaporanStokMasuk,
  useLaporanStokKeluar,
  useLaporanSisaStok,
} from "@/features/laporan/hooks/useLaporan";
import { useKategoriList } from "@/features/kategori/hooks/useKategori";
import { exportToExcel } from "@/shared/lib/exportUtils";
import type {
  LaporanFilter,
  LaporanStokMasukItem,
  LaporanStokKeluarItem,
  LaporanSisaStokItem,
} from "@/features/laporan/types/laporan.types";

const today = new Date().toISOString().split("T")[0];
const firstDayOfMonth = new Date(
  new Date().getFullYear(),
  new Date().getMonth(),
  1,
)
  .toISOString()
  .split("T")[0];

export function LaporanStokPage() {
  const [dari, setDari] = useState(firstDayOfMonth);
  const [sampai, setSampai] = useState(today);
  const [kategoriId, setKategoriId] = useState("");
  const [activeTab, setActiveTab] = useState("stok-masuk");
  const [activeFilter, setActiveFilter] = useState<LaporanFilter | null>({
    dari: firstDayOfMonth,
    sampai: today,
  });

  const { data: kategoriList = [] } = useKategoriList();

  const handleCari = () => {
    // Validasi tanggal wajib untuk Stok Masuk dan Stok Keluar
    if (activeTab !== "sisa-stok") {
      if (!dari) {
        toast.error("Tanggal Awal wajib diisi.");
        return;
      }
      if (!sampai) {
        toast.error("Tanggal Akhir wajib diisi.");
        return;
      }
    }
    if (dari && sampai && sampai < dari) {
      toast.error("Tanggal akhir tidak boleh lebih kecil dari tanggal awal.");
      return;
    }
    setActiveFilter({ dari, sampai, kategori_id: kategoriId || undefined });
  };

  const stokMasukQuery = useLaporanStokMasuk(activeFilter);
  const stokKeluarQuery = useLaporanStokKeluar(activeFilter);
  const sisaStokQuery = useLaporanSisaStok(kategoriId || undefined);

  const handleExportMasuk = () => {
    const data = (stokMasukQuery.data ?? []).map((item) => ({
      Tanggal: item.tanggal_penerimaan,
      "Kode Produk": item.kode_produk,
      "Nama Produk": item.nama_produk,
      Kategori: item.nama_kategori,
      Pola: item.pola_penggunaan,
      "Kode Batch": item.kode_batch,
      Expired: item.expired_date,
      "Jumlah Kemasan": item.jumlah_kemasan,
      "Total Isi": item.total_isi_masuk,
      Satuan: item.satuan_isi,
      Keterangan: item.keterangan ?? "",
    }));
    exportToExcel(
      data,
      `laporan-stok-masuk-${dari}-sd-${sampai}`,
      "Stok Masuk",
    );
  };

  const handleExportKeluar = () => {
    const data = (stokKeluarQuery.data ?? []).map((item) => ({
      Tanggal: item.tanggal_penggunaan,
      "Nama Produk": item.nama_produk,
      Kategori: item.nama_kategori,
      Pola: item.pola_penggunaan === "PARTIAL_USE" ? "Partial Use" : "Full Use",
      "Kode Batch": item.kode_batch,
      "Jumlah Dipakai":
        item.pola_penggunaan === "FULL_USE"
          ? `${item.jumlah_kemasan_dipakai} pcs`
          : `${item.jumlah_isi_dipakai} ${item.satuan_isi}`,
      Keterangan: item.keterangan ?? "",
    }));
    exportToExcel(
      data,
      `laporan-stok-keluar-${dari}-sd-${sampai}`,
      "Stok Keluar",
    );
  };

  const handleExportSisa = () => {
    const data = (sisaStokQuery.data ?? []).map((item) => ({
      "Kode Produk": item.kode_produk,
      "Nama Produk": item.nama_produk,
      Kategori: item.nama_kategori,
      Pola: item.pola_penggunaan === "PARTIAL_USE" ? "Partial Use" : "Full Use",
      "Stok Kemasan (pcs)": item.total_stok,
      "Total Isi Tersedia":
        item.pola_penggunaan === "PARTIAL_USE"
          ? `${item.total_isi.toFixed(3)} ${item.satuan_isi}`
          : "—",
    }));
    exportToExcel(data, `laporan-sisa-stok-${today}`, "Sisa Stok");
  };

  // Columns Stok Masuk
  const colsMasuk: ColumnDef<LaporanStokMasukItem>[] = [
    { accessorKey: "tanggal_penerimaan", header: "Tanggal" },
    {
      accessorKey: "nama_produk",
      header: "Produk",
      cell: ({ row }) => (
        <div>
          <p className="font-medium">{row.original.nama_produk}</p>
          <p className="text-xs text-muted-foreground">
            {row.original.kode_produk} · {row.original.nama_kategori}
          </p>
        </div>
      ),
    },
    { accessorKey: "kode_batch", header: "Kode Batch" },
    { accessorKey: "expired_date", header: "Expired" },
    {
      accessorKey: "jumlah_kemasan",
      header: "Kemasan",
      cell: ({ row }) => <span>{row.original.jumlah_kemasan}</span>,
    },
    {
      accessorKey: "total_isi_masuk",
      header: "Total Isi",
      cell: ({ row }) =>
        row.original.pola_penggunaan === "PARTIAL_USE" ? (
          <span>
            {row.original.total_isi_masuk}{" "}
            <span className="text-xs text-muted-foreground">
              {row.original.satuan_isi}
            </span>
          </span>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
    {
      accessorKey: "keterangan",
      header: "Keterangan",
      cell: ({ row }) => (
        <span className="text-muted-foreground text-xs">
          {row.original.keterangan || "—"}
        </span>
      ),
    },
  ];

  // Columns Stok Keluar
  const colsKeluar: ColumnDef<LaporanStokKeluarItem>[] = [
    { accessorKey: "tanggal_penggunaan", header: "Tanggal" },
    {
      accessorKey: "nama_produk",
      header: "Produk",
      cell: ({ row }) => (
        <div>
          <p className="font-medium">{row.original.nama_produk}</p>
          <p className="text-xs text-muted-foreground">
            {row.original.nama_kategori}
          </p>
        </div>
      ),
    },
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
    { accessorKey: "kode_batch", header: "Kode Batch" },
    {
      id: "jumlah_kemasan_dipakai",
      header: "Jumlah Kemasan",
      cell: ({ row }) =>
        row.original.pola_penggunaan === "FULL_USE" ? (
          <span>
            {row.original.jumlah_kemasan_dipakai}{" "}
            <span className="text-xs text-muted-foreground">pcs</span>
          </span>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
    {
      id: "jumlah_isi_dipakai",
      header: "Jumlah Isi Dipakai",
      cell: ({ row }) =>
        row.original.pola_penggunaan === "PARTIAL_USE" ? (
          <span>
            {row.original.jumlah_isi_dipakai}{" "}
            <span className="text-xs text-muted-foreground">
              {row.original.satuan_isi}
            </span>
          </span>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
    {
      accessorKey: "keterangan",
      header: "Keterangan",
      cell: ({ row }) => (
        <span className="text-muted-foreground text-xs">
          {row.original.keterangan || "—"}
        </span>
      ),
    },
  ];

  // Columns Sisa Stok
  const colsSisa: ColumnDef<LaporanSisaStokItem>[] = [
    { accessorKey: "kode_produk", header: "Kode Produk" },
    { accessorKey: "nama_produk", header: "Nama Produk" },
    { accessorKey: "nama_kategori", header: "Kategori" },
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
      accessorKey: "total_stok",
      header: "Stok Kemasan (pcs)",
      cell: ({ row }) => (
        <span className="font-bold text-brand-primary">
          {row.original.total_stok}
        </span>
      ),
    },
    {
      accessorKey: "total_isi",
      header: "Total Isi Tersedia",
      cell: ({ row }) =>
        row.original.pola_penggunaan === "PARTIAL_USE" ? (
          <span>
            {row.original.total_isi.toFixed(3)}{" "}
            <span className="text-xs text-muted-foreground">
              {row.original.satuan_isi}
            </span>
          </span>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
  ];

  const isSisaStok = activeTab === "sisa-stok";

  const FilterBar = (
    <div className="bg-white rounded-xl shadow-soft p-4 mb-4 flex flex-wrap gap-3 items-end">
      {!isSisaStok && (
        <>
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground font-medium">Dari</p>
            <Input
              type="date"
              value={dari}
              onChange={(e) => setDari(e.target.value)}
              className="h-9 w-36"
            />
          </div>
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground font-medium">Sampai</p>
            <Input
              type="date"
              value={sampai}
              onChange={(e) => setSampai(e.target.value)}
              className="h-9 w-36"
            />
          </div>
        </>
      )}
      <div className="space-y-1">
        <p className="text-xs text-muted-foreground font-medium">Kategori</p>
        <Select
          value={kategoriId}
          onValueChange={(v) => setKategoriId(v === "__all__" ? "" : v)}
        >
          <SelectTrigger className="w-44 h-9">
            <SelectValue placeholder="Semua Kategori" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__all__">Semua Kategori</SelectItem>
            {kategoriList.map((k) => (
              <SelectItem key={k.id} value={k.id}>
                {k.nama_kategori}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {!isSisaStok && (
        <Button
          variant="primary"
          size="sm"
          className="h-9"
          onClick={handleCari}
        >
          <Search className="h-4 w-4 mr-1" /> Tampilkan
        </Button>
      )}
    </div>
  );

  return (
    <div>
      <PageHeader
        title="Laporan Stok"
        subtitle="Laporan periodik stok farmasi"
      />

      {FilterBar}

      <Tabs defaultValue="stok-masuk" onValueChange={setActiveTab}>
        <TabsList className="mb-4">
          <TabsTrigger value="stok-masuk">Stok Masuk</TabsTrigger>
          <TabsTrigger value="stok-keluar">Stok Keluar</TabsTrigger>
          <TabsTrigger value="sisa-stok">Sisa Stok</TabsTrigger>
        </TabsList>

        <TabsContent value="stok-masuk">
          {!activeFilter?.dari ? (
            <EmptyState
              title="Pilih rentang tanggal"
              description="Isi periode laporan lalu tekan Tampilkan"
            />
          ) : (
            <div className="bg-white rounded-xl shadow-soft p-6">
              <div className="flex justify-end mb-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleExportMasuk}
                  disabled={!stokMasukQuery.data?.length}
                >
                  <Download className="h-4 w-4 mr-1" /> Unduh Excel
                </Button>
              </div>
              <DataTable
                columns={colsMasuk}
                data={stokMasukQuery.data ?? []}
                isLoading={stokMasukQuery.isLoading}
                emptyMessage="Tidak ada data stok masuk pada periode ini"
              />
            </div>
          )}
        </TabsContent>

        <TabsContent value="stok-keluar">
          {!activeFilter?.dari ? (
            <EmptyState
              title="Pilih rentang tanggal"
              description="Isi periode laporan lalu tekan Tampilkan"
            />
          ) : (
            <div className="bg-white rounded-xl shadow-soft p-6">
              <div className="flex justify-end mb-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleExportKeluar}
                  disabled={!stokKeluarQuery.data?.length}
                >
                  <Download className="h-4 w-4 mr-1" /> Unduh Excel
                </Button>
              </div>
              <DataTable
                columns={colsKeluar}
                data={stokKeluarQuery.data ?? []}
                isLoading={stokKeluarQuery.isLoading}
                emptyMessage="Tidak ada data stok keluar pada periode ini"
              />
            </div>
          )}
        </TabsContent>

        <TabsContent value="sisa-stok">
          <div className="bg-white rounded-xl shadow-soft p-6">
            <div className="flex justify-end mb-3">
              <Button
                variant="outline"
                size="sm"
                onClick={handleExportSisa}
                disabled={!sisaStokQuery.data?.length}
              >
                <Download className="h-4 w-4 mr-1" /> Unduh Excel
              </Button>
            </div>
            <DataTable
              columns={colsSisa}
              data={sisaStokQuery.data ?? []}
              isLoading={sisaStokQuery.isLoading}
              emptyMessage="Tidak ada data sisa stok"
            />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

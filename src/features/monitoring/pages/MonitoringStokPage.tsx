import { useState } from "react";
import { Search } from "lucide-react";
import { PageHeader } from "@/shared/components/page/PageHeader";
import { Input } from "@/shared/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { Badge } from "@/shared/components/ui/badge";
import { StatusBatchBadge } from "@/shared/components/badge/StatusBatchBadge";
import { StatusBudBadge } from "@/shared/components/badge/StatusBudBadge";
import { LoadingSpinner } from "@/shared/components/feedback/LoadingSpinner";
import { EmptyState } from "@/shared/components/feedback/EmptyState";
import { useMonitoring } from "@/features/monitoring/hooks/useMonitoring";
import { useKategoriList } from "@/features/kategori/hooks/useKategori";
import type {
  MonitoringFilter,
  MonitoringProdukItem,
} from "@/features/monitoring/types/monitoring.types";
import { cn } from "@/shared/lib/utils";

const indikatorConfig = {
  AMAN: {
    label: "Aman",
    className: "bg-green-100 text-green-700 border-green-200",
  },
  MENDEKATI: {
    label: "Mendekati",
    className: "bg-amber-100 text-amber-700 border-amber-200",
  },
  KADALUWARSA: {
    label: "Kadaluwarsa",
    className: "bg-red-100 text-red-700 border-red-200",
  },
};

type ActiveTab = "full_use" | "partial_use";

export function MonitoringStokPage() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("full_use");
  const [filter, setFilter] = useState<MonitoringFilter>({});
  const [namaProduk, setNamaProduk] = useState("");
  const [expandedProduk, setExpandedProduk] = useState<string | null>(null);

  const { data = [], isLoading } = useMonitoring(filter);
  const { data: kategoriList = [] } = useKategoriList();

  const handleSearch = () => {
    setFilter((f) => ({ ...f, nama_produk: namaProduk }));
  };

  const handleTabChange = (tab: ActiveTab) => {
    setActiveTab(tab);
    setExpandedProduk(null);
    // Reset filter yang tidak relevan saat ganti tab
    setFilter({ nama_produk: namaProduk || undefined });
  };

  const filteredData = data.filter((p) =>
    activeTab === "full_use"
      ? p.pola_penggunaan === "FULL_USE"
      : p.pola_penggunaan === "PARTIAL_USE",
  );

  return (
    <div>
      <PageHeader
        title="Monitoring Stok"
        subtitle="Kondisi stok farmasi secara real-time"
      />

      {/* Tab */}
      <div className="flex gap-1 mb-4 bg-white rounded-xl shadow-soft p-1 w-fit">
        <button
          onClick={() => handleTabChange("full_use")}
          className={cn(
            "px-5 py-2 rounded-lg text-sm font-medium transition-colors",
            activeTab === "full_use"
              ? "bg-brand-primary text-white shadow-sm"
              : "text-muted-foreground hover:text-brand-primary",
          )}
        >
          Full Use
        </button>
        <button
          onClick={() => handleTabChange("partial_use")}
          className={cn(
            "px-5 py-2 rounded-lg text-sm font-medium transition-colors",
            activeTab === "partial_use"
              ? "bg-brand-primary text-white shadow-sm"
              : "text-muted-foreground hover:text-brand-primary",
          )}
        >
          Partial Use
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-xl shadow-soft p-4 mb-4 flex flex-wrap gap-3 items-center">
        {/* Search — selalu tampil */}
        <div className="flex items-center gap-2 flex-1 min-w-[200px]">
          <Input
            placeholder="Cari nama produk..."
            value={namaProduk}
            onChange={(e) => setNamaProduk(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            className="h-9"
          />
          <button
            onClick={handleSearch}
            className="h-9 w-9 flex items-center justify-center rounded-md bg-brand-primary text-white hover:bg-brand-primary/90 shrink-0"
          >
            <Search className="h-4 w-4" />
          </button>
        </div>

        {/* Kategori — selalu tampil */}
        <Select
          onValueChange={(v) =>
            setFilter((f) => ({ ...f, kategori_id: v === "__all__" ? "" : v }))
          }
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

        {/* Filter Indikator Expired — Full Use */}
        {activeTab === "full_use" && (
          <Select
            onValueChange={(v) =>
              setFilter((f) => ({
                ...f,
                indikator_expired: v === "__all__" ? "" : v,
              }))
            }
          >
            <SelectTrigger className="w-44 h-9">
              <SelectValue placeholder="Status Expired" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__all__">Semua Status</SelectItem>
              <SelectItem value="AMAN">Aman</SelectItem>
              <SelectItem value="MENDEKATI">Mendekati</SelectItem>
              <SelectItem value="KADALUWARSA">Kadaluwarsa</SelectItem>
            </SelectContent>
          </Select>
        )}

        {/* Filter Partial Use — dua filter: Indikator Expired + Status BUD */}
        {activeTab === "partial_use" && (
          <>
            <Select
              onValueChange={(v) =>
                setFilter((f) => ({
                  ...f,
                  indikator_expired: v === "__all__" ? "" : v,
                }))
              }
            >
              <SelectTrigger className="w-44 h-9">
                <SelectValue placeholder="Status Expired" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__all__">Semua Status Expired</SelectItem>
                <SelectItem value="AMAN">Aman</SelectItem>
                <SelectItem value="MENDEKATI">Mendekati</SelectItem>
                <SelectItem value="KADALUWARSA">Kadaluwarsa</SelectItem>
              </SelectContent>
            </Select>
            <Select
              onValueChange={(v) =>
                setFilter((f) => ({
                  ...f,
                  status_bud: v === "__all__" ? "" : v,
                }))
              }
            >
              <SelectTrigger className="w-44 h-9">
                <SelectValue placeholder="Status BUD" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__all__">Semua Status BUD</SelectItem>
                <SelectItem value="AKTIF">BUD Aktif</SelectItem>
                <SelectItem value="KADALUWARSA">BUD Kadaluwarsa</SelectItem>
              </SelectContent>
            </Select>
          </>
        )}
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      ) : filteredData.length === 0 ? (
        <EmptyState
          title="Tidak ada data stok"
          description="Tidak ada produk yang sesuai filter"
        />
      ) : (
        <div className="space-y-3">
          {filteredData.map((produk) => (
            <ProdukStokCard
              key={produk.id_produk}
              produk={produk}
              isPartialUse={activeTab === "partial_use"}
              expanded={expandedProduk === produk.id_produk}
              onToggle={() =>
                setExpandedProduk(
                  expandedProduk === produk.id_produk ? null : produk.id_produk,
                )
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}

function ProdukStokCard({
  produk,
  isPartialUse,
  expanded,
  onToggle,
}: {
  produk: MonitoringProdukItem;
  isPartialUse: boolean;
  expanded: boolean;
  onToggle: () => void;
}) {
  const satuan = produk.satuan_isi;
  return (
    <div className="bg-white rounded-xl shadow-soft overflow-hidden">
      {/* Header */}
      <button
        onClick={onToggle}
        className="w-full text-left px-6 py-4 flex items-center justify-between hover:bg-brand-bg-soft/50 transition-colors"
      >
        <div className="flex items-center gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-brand-primary">
                {produk.nama_produk}
              </span>
              <Badge variant="alt" className="text-xs">
                {produk.kode_produk}
              </Badge>
              <Badge
                variant={isPartialUse ? "pink" : "default"}
                className="text-xs"
              >
                {isPartialUse ? "Partial" : "Full"}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground mt-0.5">
              {produk.nama_kategori}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-6 text-sm text-right">
          <div>
            <p className="text-muted-foreground text-xs">Stok Kemasan (pcs)</p>
            <p className="font-bold text-brand-primary text-lg">
              {produk.total_stok}
            </p>
          </div>
          {isPartialUse && (
            <div>
              <p className="text-muted-foreground text-xs">Total Isi</p>
              <p className="font-medium">{produk.total_isi.toFixed(2)}</p>
            </div>
          )}
          <span
            className={cn(
              "text-xs transition-transform",
              expanded && "rotate-180",
            )}
          >
            ▼
          </span>
        </div>
      </button>

      {/* Batch Detail */}
      {expanded && (
        <div className="border-t border-gray-100 px-6 py-4 space-y-3">
          {produk.batches.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Tidak ada batch untuk produk ini
            </p>
          ) : (
            produk.batches.map((batch) => {
              const ind = indikatorConfig[batch.indikator_expired];
              return (
                <div
                  key={batch.id_batch}
                  className="border border-gray-100 rounded-lg p-4 bg-gray-50/50"
                >
                  <div className="flex flex-wrap items-center gap-4 justify-between">
                    <div className="flex items-center gap-3">
                      <span className="font-medium text-sm">
                        {batch.kode_batch}
                      </span>
                      <StatusBatchBadge status={batch.status_batch} />
                      <Badge
                        className={cn(
                          "border text-xs font-medium",
                          ind.className,
                        )}
                      >
                        {ind.label}
                      </Badge>
                    </div>
                    <div className="flex gap-6 text-sm text-right">
                      <div>
                        <p className="text-muted-foreground text-xs">
                          Expired Kemasan
                        </p>
                        <p className="font-medium">{batch.expired_date}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-xs">Stok</p>
                        <p className="font-medium">
                          {batch.stok_kemasan} kemasan
                        </p>
                      </div>
                      {isPartialUse && (
                        <div>
                          <p className="text-muted-foreground text-xs">
                            Total Isi
                          </p>
                          <p className="font-medium">
                            {batch.total_isi_tersedia.toFixed(2)}{" "}
                            <span className="text-xs text-muted-foreground">
                              {satuan}
                            </span>
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Kemasan Terbuka — hanya Partial Use */}
                  {isPartialUse && batch.kemasan_terbuka ? (
                    <div className="mt-3 pt-3 border-t border-gray-200">
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                        Kemasan Terbuka
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 text-sm">
                        <div>
                          <p className="text-muted-foreground text-xs">
                            Tgl Dibuka
                          </p>
                          <p className="font-medium">
                            {batch.kemasan_terbuka.tanggal_dibuka}
                          </p>
                        </div>
                        <div>
                          <p className="text-muted-foreground text-xs">
                            Tanggal BUD
                          </p>
                          <p className="font-medium">
                            {batch.kemasan_terbuka.bud}
                          </p>
                        </div>
                        <div>
                          <p className="text-muted-foreground text-xs">
                            Expired Kemasan
                          </p>
                          <p className="font-medium">{batch.expired_date}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground text-xs">
                            Isi Awal
                          </p>
                          <p className="font-medium">
                            {batch.kemasan_terbuka.isi_awal.toFixed(3)}{" "}
                            <span className="text-xs text-muted-foreground">
                              {satuan}
                            </span>
                          </p>
                        </div>
                        <div>
                          <p className="text-muted-foreground text-xs">Sisa</p>
                          <p className="font-medium">
                            {batch.kemasan_terbuka.isi_tersisa.toFixed(3)}{" "}
                            <span className="text-xs text-muted-foreground">
                              {satuan}
                            </span>
                          </p>
                        </div>
                      </div>
                      <div className="mt-2">
                        <StatusBudBadge
                          status={batch.kemasan_terbuka.status_bud}
                          bud={batch.kemasan_terbuka.bud}
                        />
                      </div>
                    </div>
                  ) : isPartialUse && !batch.kemasan_terbuka ? (
                    <div className="mt-3 pt-3 border-t border-gray-200">
                      <p className="text-xs text-muted-foreground italic">
                        Belum ada kemasan terbuka
                      </p>
                    </div>
                  ) : null}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

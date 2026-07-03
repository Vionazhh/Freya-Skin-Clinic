import { useState, useEffect } from "react";
import { ArrowLeft, CheckCircle, XCircle } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Textarea } from "@/shared/components/ui/textarea";
import { Badge } from "@/shared/components/ui/badge";
import { ConfirmDialog } from "@/shared/components/dialog/ConfirmDialog";
import { LoadingSpinner } from "@/shared/components/feedback/LoadingSpinner";
import {
  useOpnameDetail,
  useSelesaikanOpname,
  useBatalkanOpname,
} from "@/features/opname/hooks/useOpname";
import type {
  OpnameItem,
  DetailOpnameInput,
} from "@/features/opname/types/opname.types";
import { cn } from "@/shared/lib/utils";

interface StokOpnameDetailPageProps {
  opnameId: string;
  onBack: () => void;
}

type InputState = {
  stok_fisik: string;
  sisa_isi_terbuka: string;
  keterangan: string;
};

type ActiveTab = "full_use" | "partial_use";

export function StokOpnameDetailPage({
  opnameId,
  onBack,
}: StokOpnameDetailPageProps) {
  const { data: opname, isLoading } = useOpnameDetail(opnameId);
  const selesaikanMutation = useSelesaikanOpname();
  const batalkanMutation = useBatalkanOpname();

  const [inputs, setInputs] = useState<Record<string, InputState>>({});
  const [activeTab, setActiveTab] = useState<ActiveTab>("full_use");
  const [showConfirmSelesai, setShowConfirmSelesai] = useState(false);
  const [showConfirmBatal, setShowConfirmBatal] = useState(false);

  useEffect(() => {
    if (opname?.items) {
      const init: typeof inputs = {};
      opname.items.forEach((item) => {
        const key = item.id_kemasan_terbuka ?? item.id_batch;
        init[key] = {
          // stok_fisik selalu init ke stok_sistem (= stok_kemasan untuk semua item)
          stok_fisik: String(item.stok_sistem),
          // sisa_isi_terbuka init ke isi_tersisa dari kemasan terbuka jika ada
          sisa_isi_terbuka:
            item.isi_tersisa != null ? String(item.isi_tersisa) : "",
          keterangan: "",
        };
      });
      setInputs(init);
    }
  }, [opname]);

  const getKey = (item: OpnameItem) => item.id_kemasan_terbuka ?? item.id_batch;

  const getSelisihKemasan = (item: OpnameItem): number | null => {
    const key = getKey(item);
    const val = inputs[key]?.stok_fisik;
    if (val === "" || val === undefined) return null;
    // stok_sistem = stok_kemasan untuk semua item (FULL_USE maupun PARTIAL_USE)
    return parseFloat(val) - item.stok_sistem;
  };

  const getSelisihSisaIsi = (item: OpnameItem): number | null => {
    const key = getKey(item);
    const val = inputs[key]?.sisa_isi_terbuka;
    // Hanya relevan untuk PARTIAL_USE dengan kemasan terbuka
    if (!item.id_kemasan_terbuka || val === "" || val === undefined)
      return null;
    // isi_tersisa = sisa isi kemasan terbuka sistem
    if (item.isi_tersisa == null) return null;
    return parseFloat(val) - item.isi_tersisa;
  };

  const fullItems =
    opname?.items?.filter((i) => i.pola_penggunaan === "FULL_USE") ?? [];
  const partialItems =
    opname?.items?.filter((i) => i.pola_penggunaan === "PARTIAL_USE") ?? [];
  const activeItems = activeTab === "full_use" ? fullItems : partialItems;

  const hasInvalidItems =
    opname?.items?.some((item) => {
      const selisihK = getSelisihKemasan(item);
      const selisihI = getSelisihSisaIsi(item);
      const key = getKey(item);
      const hasSelisihK = selisihK !== null && selisihK !== 0;
      const hasSelisihI = selisihI !== null && selisihI !== 0;
      return (hasSelisihK || hasSelisihI) && !inputs[key]?.keterangan?.trim();
    }) ?? false;

  const handleSelesaikan = () => {
    if (!opname?.items) return;
    const details: DetailOpnameInput[] = opname.items.map((item) => {
      const key = getKey(item);
      const inp = inputs[key];
      const isPartial = item.pola_penggunaan === "PARTIAL_USE";
      return {
        id_batch: item.id_batch,
        id_kemasan_terbuka: item.id_kemasan_terbuka ?? null,
        // stok_fisik = jumlah kemasan fisik (basis = stok_sistem untuk semua item)
        stok_fisik: parseFloat(inp?.stok_fisik ?? String(item.stok_sistem)),
        // sisa_isi_terbuka hanya dikirim untuk PARTIAL_USE yang punya kemasan terbuka
        sisa_isi_terbuka:
          isPartial && item.id_kemasan_terbuka && inp?.sisa_isi_terbuka !== ""
            ? parseFloat(inp.sisa_isi_terbuka)
            : null,
        keterangan: inp?.keterangan?.trim() || undefined,
      };
    });
    selesaikanMutation.mutate(
      { id: opnameId, req: { details } },
      {
        onSuccess: () => {
          setShowConfirmSelesai(false);
          onBack();
        },
        onSettled: () => setShowConfirmSelesai(false),
      },
    );
  };

  const isReadOnly = opname?.status !== "AKTIF";

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const renderTable = (items: OpnameItem[]) => {
    const isPartialTab = activeTab === "partial_use";
    return (
      <div className="bg-white rounded-xl shadow-soft overflow-hidden mb-4">
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[640px]">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-4 py-3 text-left font-semibold text-muted-foreground text-xs uppercase">
                  Produk
                </th>
                <th className="px-4 py-3 text-left font-semibold text-muted-foreground text-xs uppercase">
                  Batch
                </th>
                <th className="px-4 py-3 text-left font-semibold text-muted-foreground text-xs uppercase">
                  Expired
                </th>
                <th className="px-4 py-3 text-right font-semibold text-muted-foreground text-xs uppercase">
                  Stok Sistem
                </th>
                <th className="px-4 py-3 text-center font-semibold text-muted-foreground text-xs uppercase w-36">
                  Stok Fisik
                </th>
                {isPartialTab && (
                  <th className="px-4 py-3 text-right font-semibold text-muted-foreground text-xs uppercase">
                    Selisih Kemasan
                  </th>
                )}
                {isPartialTab && (
                  <th className="px-4 py-3 text-right font-semibold text-muted-foreground text-xs uppercase">
                    Sisa Isi Terbuka Sistem
                  </th>
                )}
                {isPartialTab && (
                  <th className="px-4 py-3 text-center font-semibold text-muted-foreground text-xs uppercase w-36">
                    Sisa Isi Terbuka Fisik
                  </th>
                )}
                {isPartialTab && (
                  <th className="px-4 py-3 text-right font-semibold text-muted-foreground text-xs uppercase">
                    Selisih Sisa Isi
                  </th>
                )}
                {!isPartialTab && (
                  <th className="px-4 py-3 text-right font-semibold text-muted-foreground text-xs uppercase">
                    Selisih
                  </th>
                )}
                <th className="px-4 py-3 text-left font-semibold text-muted-foreground text-xs uppercase">
                  Keterangan
                </th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td
                    colSpan={isPartialTab ? 10 : 7}
                    className="px-4 py-8 text-center text-muted-foreground text-sm"
                  >
                    Tidak ada item untuk tab ini
                  </td>
                </tr>
              ) : (
                items.map((item) => {
                  const key = getKey(item);
                  const isPartial = item.pola_penggunaan === "PARTIAL_USE";
                  // Saat read-only (SELESAI/DIBATALKAN): pakai nilai dari backend
                  // Saat AKTIF: hitung real-time dari input user
                  const selisihK = isReadOnly
                    ? (item.selisih ?? null)
                    : getSelisihKemasan(item);
                  const selisihI = isReadOnly
                    ? (item.selisih_sisa_isi ?? null)
                    : getSelisihSisaIsi(item);
                  const hasSelisihK = selisihK !== null && selisihK !== 0;
                  const hasSelisihI = selisihI !== null && selisihI !== 0;
                  const hasSelisih = isPartial
                    ? hasSelisihK || hasSelisihI
                    : hasSelisihK;
                  const missingKet =
                    hasSelisih && !inputs[key]?.keterangan?.trim();
                  // stok_sistem sudah = stok_kemasan untuk semua item dari backend
                  const stokSistem = item.stok_sistem;

                  return (
                    <tr
                      key={key}
                      className={cn(
                        "border-b border-gray-50 hover:bg-brand-bg-soft/50",
                        hasSelisih && "bg-amber-50/30",
                      )}
                    >
                      <td className="px-4 py-3 font-medium">
                        {item.nama_produk}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {item.kode_batch}
                        {item.id_kemasan_terbuka && (
                          <span className="ml-1 text-xs bg-pink-100 text-pink-700 px-1.5 py-0.5 rounded">
                            terbuka
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">{item.expired_date}</td>
                      <td className="px-4 py-3 text-right font-medium">
                        {stokSistem}{" "}
                        <span className="text-xs text-muted-foreground">
                          pcs
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        {isReadOnly ? (
                          <span>
                            {item.stok_fisik ?? stokSistem}{" "}
                            <span className="text-xs text-muted-foreground">
                              pcs
                            </span>
                          </span>
                        ) : (
                          <div className="flex items-center gap-1">
                            <Input
                              type="number"
                              min={0}
                              className="h-8 w-24 text-center"
                              value={inputs[key]?.stok_fisik ?? ""}
                              onChange={(e) =>
                                setInputs((prev) => ({
                                  ...prev,
                                  [key]: {
                                    ...prev[key],
                                    stok_fisik: e.target.value,
                                  },
                                }))
                              }
                            />
                            <span className="text-xs text-muted-foreground whitespace-nowrap">
                              pcs
                            </span>
                          </div>
                        )}
                      </td>
                      {/* Partial Use: Selisih Kemasan */}
                      {isPartialTab && (
                        <td className="px-4 py-3 text-right font-semibold">
                          {selisihK !== null ? (
                            <span
                              className={cn(
                                selisihK !== 0
                                  ? "text-destructive"
                                  : "text-muted-foreground",
                              )}
                            >
                              {selisihK > 0 ? "+" : ""}
                              {selisihK} pcs
                            </span>
                          ) : (
                            <span className="text-muted-foreground text-xs">
                              —
                            </span>
                          )}
                        </td>
                      )}
                      {/* Partial Use: Sisa Isi Terbuka Sistem (read-only) */}
                      {isPartialTab && (
                        <td className="px-4 py-3 text-right font-medium">
                          {item.id_kemasan_terbuka ? (
                            <>
                              {item.isi_tersisa?.toFixed(3) ?? "—"}{" "}
                              <span className="text-xs text-muted-foreground">
                                {item.satuan_isi}
                              </span>
                            </>
                          ) : (
                            <span className="text-muted-foreground text-xs">
                              —
                            </span>
                          )}
                        </td>
                      )}
                      {/* Partial Use: Sisa Isi Terbuka Fisik (input) */}
                      {isPartialTab && (
                        <td className="px-4 py-3 text-center">
                          {isPartial && item.id_kemasan_terbuka ? (
                            isReadOnly ? (
                              <span>
                                {item.isi_tersisa?.toFixed(3) ?? "—"}{" "}
                                <span className="text-xs text-muted-foreground">
                                  {item.satuan_isi}
                                </span>
                              </span>
                            ) : (
                              <div className="flex items-center gap-1">
                                <Input
                                  type="number"
                                  step="0.001"
                                  min={0}
                                  className="h-8 w-24 text-center"
                                  value={inputs[key]?.sisa_isi_terbuka ?? ""}
                                  onChange={(e) =>
                                    setInputs((prev) => ({
                                      ...prev,
                                      [key]: {
                                        ...prev[key],
                                        sisa_isi_terbuka: e.target.value,
                                      },
                                    }))
                                  }
                                />
                                <span className="text-xs text-muted-foreground whitespace-nowrap">
                                  {item.satuan_isi}
                                </span>
                              </div>
                            )
                          ) : (
                            <span className="text-muted-foreground text-xs">
                              —
                            </span>
                          )}
                        </td>
                      )}
                      {/* Selisih column - different for Full vs Partial */}
                      {!isPartialTab ? (
                        <td className="px-4 py-3 text-right font-semibold">
                          {selisihK !== null ? (
                            <span
                              className={cn(
                                selisihK !== 0
                                  ? "text-destructive"
                                  : "text-muted-foreground",
                              )}
                            >
                              {selisihK! > 0 ? "+" : ""}
                              {selisihK} pcs
                            </span>
                          ) : (
                            <span className="text-muted-foreground text-xs">
                              —
                            </span>
                          )}
                        </td>
                      ) : (
                        <td className="px-4 py-3 text-right font-semibold">
                          {selisihI !== null ? (
                            <span
                              className={cn(
                                selisihI !== 0
                                  ? "text-destructive"
                                  : "text-muted-foreground",
                              )}
                            >
                              {selisihI! > 0 ? "+" : ""}
                              {selisihI?.toFixed(3)} {item.satuan_isi}
                            </span>
                          ) : (
                            <span className="text-muted-foreground text-xs">
                              —
                            </span>
                          )}
                        </td>
                      )}
                      {!isReadOnly ? (
                        <td className="px-4 py-3">
                          {hasSelisih ? (
                            <div>
                              <Textarea
                                placeholder="Wajib diisi..."
                                className={cn(
                                  "h-8 min-h-0 text-xs resize-none",
                                  missingKet && "border-destructive",
                                )}
                                value={inputs[key]?.keterangan ?? ""}
                                onChange={(e) =>
                                  setInputs((prev) => ({
                                    ...prev,
                                    [key]: {
                                      ...prev[key],
                                      keterangan: e.target.value,
                                    },
                                  }))
                                }
                              />
                              {missingKet && (
                                <p className="text-xs text-destructive mt-0.5">
                                  Wajib diisi
                                </p>
                              )}
                            </div>
                          ) : (
                            <span className="text-muted-foreground text-xs">
                              —
                            </span>
                          )}
                        </td>
                      ) : (
                        <td className="px-4 py-3 text-sm">
                          {item.keterangan ? (
                            <span>{item.keterangan}</span>
                          ) : (
                            <span className="text-muted-foreground text-xs">
                              —
                            </span>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <Button variant="outline" size="sm" onClick={onBack}>
          <ArrowLeft className="h-4 w-4 mr-1" /> Kembali
        </Button>
        <div>
          <h1 className="text-xl font-bold text-brand-primary">
            {opname?.status === "AKTIF"
              ? "Sesi Stok Opname"
              : "Detail Stok Opname"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {opname?.tanggal_opname} —{" "}
            <Badge
              variant={
                opname?.status === "SELESAI"
                  ? "success"
                  : opname?.status === "DIBATALKAN"
                    ? "destructive"
                    : "warning"
              }
            >
              {opname?.status}
            </Badge>
          </p>
        </div>
      </div>

      {/* Tab */}
      <div className="flex gap-1 mb-4 bg-white rounded-xl shadow-soft p-1 w-fit">
        <button
          onClick={() => setActiveTab("full_use")}
          className={cn(
            "px-5 py-2 rounded-lg text-sm font-medium transition-colors",
            activeTab === "full_use"
              ? "bg-brand-primary text-white shadow-sm"
              : "text-muted-foreground hover:text-brand-primary",
          )}
        >
          Full Use{" "}
          <span className="ml-1 text-xs opacity-70">({fullItems.length})</span>
        </button>
        <button
          onClick={() => setActiveTab("partial_use")}
          className={cn(
            "px-5 py-2 rounded-lg text-sm font-medium transition-colors",
            activeTab === "partial_use"
              ? "bg-brand-primary text-white shadow-sm"
              : "text-muted-foreground hover:text-brand-primary",
          )}
        >
          Partial Use{" "}
          <span className="ml-1 text-xs opacity-70">
            ({partialItems.length})
          </span>
        </button>
      </div>

      {renderTable(activeItems)}

      {/* Actions */}
      {!isReadOnly && (
        <div className="flex justify-between items-center mt-4">
          {hasInvalidItems && (
            <p className="text-sm text-destructive">
              Isi keterangan untuk semua item yang memiliki selisih sebelum
              menyelesaikan.
            </p>
          )}
          <div className="flex gap-3 ml-auto">
            <Button variant="outline" onClick={() => setShowConfirmBatal(true)}>
              <XCircle className="h-4 w-4 mr-1" /> Batalkan Opname
            </Button>
            <Button
              variant="primary"
              onClick={() => setShowConfirmSelesai(true)}
              disabled={hasInvalidItems}
            >
              <CheckCircle className="h-4 w-4 mr-1" /> Selesaikan Opname
            </Button>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={showConfirmSelesai}
        title="Selesaikan Stok Opname"
        description="Apakah Anda yakin ingin menyimpan hasil opname dan melakukan penyesuaian stok?"
        onConfirm={handleSelesaikan}
        onCancel={() => setShowConfirmSelesai(false)}
        isLoading={selesaikanMutation.isPending}
        confirmLabel="Simpan & Selesaikan"
      />

      <ConfirmDialog
        open={showConfirmBatal}
        title="Batalkan Stok Opname"
        description="Sesi opname yang dibatalkan tidak akan mengubah stok. Apakah Anda yakin?"
        onConfirm={() => {
          batalkanMutation.mutate(opnameId, {
            onSuccess: () => {
              setShowConfirmBatal(false);
              onBack();
            },
            onSettled: () => setShowConfirmBatal(false),
          });
        }}
        onCancel={() => setShowConfirmBatal(false)}
        isLoading={batalkanMutation.isPending}
        confirmLabel="Batalkan"
      />
    </div>
  );
}

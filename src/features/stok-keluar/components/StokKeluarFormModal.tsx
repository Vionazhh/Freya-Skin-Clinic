import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/shared/components/ui/dialog";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { Textarea } from "@/shared/components/ui/textarea";
import { ConfirmDialog } from "@/shared/components/dialog/ConfirmDialog";
import { StatusBudBadge } from "@/shared/components/badge/StatusBudBadge";
import { LoadingSpinner } from "@/shared/components/feedback/LoadingSpinner";
import { AlertTriangle } from "lucide-react";
import {
  useCreateStokKeluar,
  usePreviewBatch,
} from "@/features/stok-keluar/hooks/useStokKeluar";
import { useProdukList } from "@/features/produk/hooks/useProduk";

import type { Produk } from "@/features/produk/types/produk.types";

const baseSchema = z.object({
  id_produk: z.string().min(1, "Produk wajib dipilih"),
  tanggal_penggunaan: z.string().min(1, "Tanggal penggunaan wajib diisi"),
  keterangan: z.string().optional(),
  jumlah_kemasan_dipakai: z.number().int().positive().optional(),
  jumlah_isi_dipakai: z.number().positive().optional(),
});

const createSchema = (produkList: Produk[]) =>
  baseSchema.superRefine((data, ctx) => {
    if (!data.id_produk) return;
    const produk = produkList.find((p) => p.id === data.id_produk);
    if (!produk) return;
    if (produk.pola_penggunaan === "FULL_USE") {
      if (!data.jumlah_kemasan_dipakai || data.jumlah_kemasan_dipakai <= 0) {
        ctx.addIssue({
          code: "custom",
          path: ["jumlah_kemasan_dipakai"],
          message: "Jumlah kemasan wajib diisi untuk produk Full Use",
        });
      }
    } else if (produk.pola_penggunaan === "PARTIAL_USE") {
      if (!data.jumlah_isi_dipakai || data.jumlah_isi_dipakai <= 0) {
        ctx.addIssue({
          code: "custom",
          path: ["jumlah_isi_dipakai"],
          message: "Jumlah pemakaian wajib diisi untuk produk Partial Use",
        });
      }
    }
  });

type FormValues = z.infer<typeof baseSchema>;

interface StokKeluarFormModalProps {
  open: boolean;
  onClose: () => void;
}

export function StokKeluarFormModal({
  open,
  onClose,
}: StokKeluarFormModalProps) {
  const [showConfirm, setShowConfirm] = useState(false);
  const [pendingValues, setPendingValues] = useState<FormValues | null>(null);
  const [selectedProdukId, setSelectedProdukId] = useState<string | null>(null);
  const [searchProduk, setSearchProduk] = useState("");

  const createMutation = useCreateStokKeluar();
  const { data: produkList = [] } = useProdukList();
  const { data: previewBatch, isLoading: previewLoading } =
    usePreviewBatch(selectedProdukId);
  const isLoading = createMutation.isPending;

  const filteredProduk = produkList.filter(
    (p) =>
      searchProduk === "" ||
      p.nama_produk.toLowerCase().includes(searchProduk.toLowerCase()) ||
      p.kode_produk.toLowerCase().includes(searchProduk.toLowerCase()),
  );

  const today = new Date().toISOString().split("T")[0];

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(createSchema(produkList)),
    defaultValues: { tanggal_penggunaan: today },
  });

  const onSubmit = (values: FormValues) => {
    setPendingValues(values);
    setShowConfirm(true);
  };

  const handleConfirm = () => {
    if (!pendingValues) return;
    createMutation.mutate(pendingValues, {
      onSuccess: () => {
        setShowConfirm(false);
        reset();
        setSelectedProdukId(null);
        onClose();
      },
      onSettled: () => setShowConfirm(false),
    });
  };

  const handleClose = () => {
    reset();
    setSelectedProdukId(null);
    onClose();
  };

  const isPartialUse = previewBatch?.pola_penggunaan === "PARTIAL_USE";
  const kemasanTerbuka = previewBatch?.kemasan_terbuka;
  const budExpired = kemasanTerbuka?.status_bud === "KADALUWARSA";

  return (
    <>
      <Dialog open={open} onOpenChange={(o) => !o && handleClose()}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Tambah Penggunaan Stok</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-2">
            {/* Produk */}
            <div className="space-y-1.5">
              <Label>Produk</Label>
              <Select
                onValueChange={(v) => {
                  setValue("id_produk", v);
                  setSelectedProdukId(v);
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih produk" />
                </SelectTrigger>
                <SelectContent>
                  <div className="px-2 pb-1 pt-0.5">
                    <input
                      className="w-full rounded-md border border-input bg-background px-2 py-1 text-sm outline-none placeholder:text-muted-foreground"
                      placeholder="Cari produk..."
                      value={searchProduk}
                      onChange={(e) => setSearchProduk(e.target.value)}
                      onKeyDown={(e) => e.stopPropagation()}
                    />
                  </div>
                  {filteredProduk.length === 0 ? (
                    <div className="px-2 py-2 text-sm text-muted-foreground">
                      Tidak ditemukan
                    </div>
                  ) : (
                    filteredProduk.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.kode_produk} — {p.nama_produk}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
              {errors.id_produk && (
                <p className="text-xs text-destructive">
                  {errors.id_produk.message}
                </p>
              )}
            </div>

            {/* Tanggal */}
            <div className="space-y-1.5">
              <Label htmlFor="tanggal_penggunaan">Tanggal Penggunaan</Label>
              <Input
                id="tanggal_penggunaan"
                type="date"
                max={today}
                {...register("tanggal_penggunaan")}
              />
              {errors.tanggal_penggunaan && (
                <p className="text-xs text-destructive">
                  {errors.tanggal_penggunaan.message}
                </p>
              )}
            </div>

            {/* Preview Batch */}
            {selectedProdukId && (
              <div className="rounded-lg border border-brand-bg-alt bg-brand-bg-soft p-4 space-y-2">
                {previewLoading ? (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <LoadingSpinner size="sm" /> Memuat info batch...
                  </div>
                ) : previewBatch ? (
                  <>
                    <p className="text-sm font-medium text-brand-primary">
                      Batch Prioritas FEFO
                    </p>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <span className="text-muted-foreground">Kode:</span>{" "}
                        <span className="font-medium">
                          {previewBatch.kode_batch}
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Expired:</span>{" "}
                        <span className="font-medium">
                          {previewBatch.expired_date}
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Stok:</span>{" "}
                        <span className="font-medium">
                          {previewBatch.stok_kemasan} kemasan
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">
                          Total Stok:
                        </span>{" "}
                        <span className="font-medium">
                          {previewBatch.total_stok_semua} kemasan
                        </span>
                      </div>
                      {isPartialUse && previewBatch.isi_per_kemasan && (
                        <div>
                          <span className="text-muted-foreground">
                            Total Isi:
                          </span>{" "}
                          <span className="font-medium">
                            {previewBatch.total_isi_tersedia.toFixed(2)}{" "}
                            <span className="text-xs text-muted-foreground">
                              {previewBatch.satuan_isi}
                            </span>
                          </span>
                        </div>
                      )}
                    </div>

                    {isPartialUse && kemasanTerbuka && (
                      <div className="mt-2 pt-2 border-t border-brand-bg-alt space-y-1">
                        <p className="text-sm font-medium text-brand-primary">
                          Kemasan Terbuka
                        </p>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div>
                            <span className="text-muted-foreground">BUD:</span>{" "}
                            <span className="font-medium">
                              {kemasanTerbuka.bud}
                            </span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Sisa:</span>{" "}
                            <span className="font-medium">
                              {kemasanTerbuka.isi_tersisa}{" "}
                              <span className="text-xs text-muted-foreground">
                                {previewBatch.satuan_isi}
                              </span>
                            </span>
                          </div>
                          <div>
                            <StatusBudBadge
                              status={kemasanTerbuka.status_bud}
                              bud={kemasanTerbuka.bud}
                            />
                          </div>
                        </div>
                        {budExpired && (
                          <div className="flex items-center gap-1.5 text-xs text-amber-700 bg-amber-50 rounded p-2 mt-1">
                            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                            Kemasan terbuka telah melewati BUD, akan dibuka
                            kemasan baru
                          </div>
                        )}
                      </div>
                    )}

                    {isPartialUse && !kemasanTerbuka && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Tidak ada kemasan terbuka — akan buka kemasan baru
                      </p>
                    )}
                  </>
                ) : (
                  <p className="text-sm text-destructive">
                    Tidak ada stok aktif untuk produk ini
                  </p>
                )}
              </div>
            )}

            {/* Input jumlah */}
            {previewBatch &&
              (isPartialUse ? (
                <div className="space-y-1.5">
                  <Label htmlFor="jumlah_isi_dipakai">Jumlah Isi Dipakai</Label>
                  <Input
                    id="jumlah_isi_dipakai"
                    type="number"
                    step="0.001"
                    min={0.001}
                    {...register("jumlah_isi_dipakai", { valueAsNumber: true })}
                  />
                  {errors.jumlah_isi_dipakai && (
                    <p className="text-xs text-destructive">
                      {errors.jumlah_isi_dipakai.message}
                    </p>
                  )}
                </div>
              ) : (
                <div className="space-y-1.5">
                  <Label htmlFor="jumlah_kemasan_dipakai">
                    Jumlah Kemasan Dipakai
                  </Label>
                  <Input
                    id="jumlah_kemasan_dipakai"
                    type="number"
                    min={1}
                    {...register("jumlah_kemasan_dipakai", {
                      valueAsNumber: true,
                    })}
                  />
                  {errors.jumlah_kemasan_dipakai && (
                    <p className="text-xs text-destructive">
                      {errors.jumlah_kemasan_dipakai.message}
                    </p>
                  )}
                </div>
              ))}

            {/* Keterangan */}
            <div className="space-y-1.5">
              <Label htmlFor="keterangan">Keterangan (opsional)</Label>
              <Textarea
                id="keterangan"
                placeholder="Catatan tambahan..."
                {...register("keterangan")}
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
                disabled={isLoading}
              >
                Batal
              </Button>
              <Button
                type="submit"
                variant="primary"
                isLoading={isLoading}
                disabled={!previewBatch}
              >
                Simpan
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={showConfirm}
        title="Simpan Data Penggunaan"
        description="Apakah Anda yakin ingin menyimpan data penggunaan stok ini?"
        onConfirm={handleConfirm}
        onCancel={() => setShowConfirm(false)}
        isLoading={isLoading}
      />
    </>
  );
}

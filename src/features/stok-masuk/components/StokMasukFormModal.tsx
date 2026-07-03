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
import { useCreateStokMasuk } from "@/features/stok-masuk/hooks/useStokMasuk";
import { useProdukList } from "@/features/produk/hooks/useProduk";
import type { Produk } from "@/features/produk/types/produk.types";

const schema = z
  .object({
    id_produk: z.string().min(1, "Produk wajib dipilih"),
    tanggal_penerimaan: z.string().min(1, "Tanggal penerimaan wajib diisi"),
    expired_date: z.string().min(1, "Expired date wajib diisi"),
    jumlah_kemasan: z.number().int().positive("Jumlah kemasan harus > 0"),
    keterangan: z.string().optional(),
  })
  .refine((d) => d.expired_date > d.tanggal_penerimaan, {
    message: "Expired date harus setelah tanggal penerimaan",
    path: ["expired_date"],
  });

type FormValues = z.infer<typeof schema>;

interface StokMasukFormModalProps {
  open: boolean;
  onClose: () => void;
}

export function StokMasukFormModal({ open, onClose }: StokMasukFormModalProps) {
  const [showConfirm, setShowConfirm] = useState(false);
  const [pendingValues, setPendingValues] = useState<FormValues | null>(null);
  const [searchProduk, setSearchProduk] = useState("");
  const [selectedProduk, setSelectedProduk] = useState<Produk | null>(null);
  const createMutation = useCreateStokMasuk();
  const { data: produkList = [] } = useProdukList();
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
    resolver: zodResolver(schema),
    defaultValues: { tanggal_penerimaan: today, jumlah_kemasan: 1 },
  });

  const handleProdukChange = (id: string) => {
    setValue("id_produk", id);
    const produk = produkList.find((p) => p.id === id) ?? null;
    setSelectedProduk(produk);
  };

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
        setSelectedProduk(null);
        onClose();
      },
      onSettled: () => setShowConfirm(false),
    });
  };

  return (
    <>
      <Dialog
        open={open}
        onOpenChange={(o) => {
          if (!o) {
            onClose();
            setSelectedProduk(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Tambah Data Penerimaan</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>Produk</Label>
              <Select onValueChange={handleProdukChange}>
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

            {/* Kotak informasi produk read-only — tampil setelah produk dipilih */}
            {selectedProduk && (
              <div className="rounded-lg border bg-muted/40 p-3 space-y-2">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Informasi Produk
                </p>
                <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm">
                  <div>
                    <span className="text-muted-foreground">Kategori</span>
                    <p className="font-medium">
                      {selectedProduk.nama_kategori}
                    </p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">
                      Bentuk Kemasan
                    </span>
                    <p className="font-medium">
                      {selectedProduk.bentuk_kemasan}
                    </p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Satuan Isi</span>
                    <p className="font-medium">{selectedProduk.satuan_isi}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">
                      Kapasitas Isi/Kemasan
                    </span>
                    <p className="font-medium">
                      {selectedProduk.pola_penggunaan === "FULL_USE"
                        ? "per pcs"
                        : selectedProduk.isi_per_kemasan
                          ? `${selectedProduk.isi_per_kemasan} ${selectedProduk.satuan_isi}`
                          : "—"}
                    </p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">
                      Pola Penggunaan
                    </span>
                    <p className="font-medium">
                      {selectedProduk.pola_penggunaan === "FULL_USE"
                        ? "Full Use"
                        : "Partial Use"}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="tanggal_penerimaan">Tanggal Penerimaan</Label>
                <Input
                  id="tanggal_penerimaan"
                  type="date"
                  max={today}
                  {...register("tanggal_penerimaan")}
                />
                {errors.tanggal_penerimaan && (
                  <p className="text-xs text-destructive">
                    {errors.tanggal_penerimaan.message}
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="expired_date">Tanggal Kedaluwarsa</Label>
                <Input
                  id="expired_date"
                  type="date"
                  {...register("expired_date")}
                />
                {errors.expired_date && (
                  <p className="text-xs text-destructive">
                    {errors.expired_date.message}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="jumlah_kemasan">Jumlah Kemasan</Label>
              <Input
                id="jumlah_kemasan"
                type="number"
                min={1}
                {...register("jumlah_kemasan", { valueAsNumber: true })}
              />
              {errors.jumlah_kemasan && (
                <p className="text-xs text-destructive">
                  {errors.jumlah_kemasan.message}
                </p>
              )}
            </div>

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
                onClick={onClose}
                disabled={isLoading}
              >
                Batal
              </Button>
              <Button type="submit" variant="primary" isLoading={isLoading}>
                Simpan
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={showConfirm}
        title="Simpan Data Penerimaan"
        description="Apakah Anda yakin ingin menyimpan data stok masuk ini?"
        onConfirm={handleConfirm}
        onCancel={() => setShowConfirm(false)}
        isLoading={isLoading}
      />
    </>
  );
}

import { useState, useEffect } from "react";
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
import { Textarea } from "@/shared/components/ui/textarea";
import { ConfirmDialog } from "@/shared/components/dialog/ConfirmDialog";
import { useUpdateStokMasuk } from "@/features/stok-masuk/hooks/useStokMasuk";
import type { StokMasuk } from "@/features/stok-masuk/types/stok-masuk.types";

const schema = z.object({
  tanggal_penerimaan: z.string().min(1, "Tanggal penerimaan wajib diisi"),
  jumlah_kemasan: z.number().int().positive("Jumlah kemasan harus > 0"),
  keterangan: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

interface StokMasukEditModalProps {
  open: boolean;
  data: StokMasuk;
  onClose: () => void;
}

export function StokMasukEditModal({
  open,
  data,
  onClose,
}: StokMasukEditModalProps) {
  const [showConfirm, setShowConfirm] = useState(false);
  const [pendingValues, setPendingValues] = useState<FormValues | null>(null);
  const updateMutation = useUpdateStokMasuk();
  const isLoading = updateMutation.isPending;

  const today = new Date().toISOString().split("T")[0];

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      tanggal_penerimaan: data.tanggal_penerimaan,
      jumlah_kemasan: data.jumlah_kemasan,
      keterangan: data.keterangan ?? "",
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        tanggal_penerimaan: data.tanggal_penerimaan,
        jumlah_kemasan: data.jumlah_kemasan,
        keterangan: data.keterangan ?? "",
      });
    }
  }, [open, data, reset]);

  const onSubmit = (values: FormValues) => {
    setPendingValues(values);
    setShowConfirm(true);
  };

  const handleConfirm = () => {
    if (!pendingValues) return;
    updateMutation.mutate(
      { id: data.id, req: pendingValues },
      {
        onSuccess: () => {
          setShowConfirm(false);
          onClose();
        },
        onSettled: () => setShowConfirm(false),
      },
    );
  };

  return (
    <>
      <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Ubah Data Penerimaan</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>Produk</Label>
              <Input
                value={`${data.kode_produk} — ${data.nama_produk}`}
                readOnly
                disabled
                className="bg-muted text-muted-foreground cursor-not-allowed"
              />
            </div>

            <div className="space-y-1.5">
              <Label>Kode Batch</Label>
              <Input
                value={data.kode_batch}
                readOnly
                disabled
                className="bg-muted text-muted-foreground cursor-not-allowed"
              />
            </div>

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
              <Label htmlFor="expired_date">Expired Date</Label>
              <Input
                id="expired_date"
                type="date"
                readOnly
                disabled
                className="bg-muted text-muted-foreground cursor-not-allowed"
                value={data.expired_date}
              />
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
                Simpan Perubahan
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={showConfirm}
        title="Ubah Data Penerimaan"
        description="Apakah Anda yakin ingin mengubah data stok masuk ini? Stok batch akan ikut disesuaikan."
        onConfirm={handleConfirm}
        onCancel={() => setShowConfirm(false)}
        isLoading={isLoading}
      />
    </>
  );
}

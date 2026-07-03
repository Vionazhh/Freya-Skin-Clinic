import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/shared/components/ui/dialog"
import { Button } from "@/shared/components/ui/button"
import { Input } from "@/shared/components/ui/input"
import { Label } from "@/shared/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select"
import { ConfirmDialog } from "@/shared/components/dialog/ConfirmDialog"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/shared/components/ui/tooltip"
import { Info } from "lucide-react"
import { useCreateProduk, useUpdateProduk } from "@/features/produk/hooks/useProduk"
import { useKategoriList } from "@/features/kategori/hooks/useKategori"
import type { Produk } from "@/features/produk/types/produk.types"

const schema = z.object({
  nama_produk: z.string().min(1, "Nama produk wajib diisi"),
  id_kategori: z.string().min(1, "Kategori wajib dipilih"),
  bentuk_kemasan: z.string().min(1, "Bentuk kemasan wajib diisi"),
  satuan_isi: z.string().min(1, "Satuan isi wajib diisi"),
  pola_penggunaan: z.enum(["FULL_USE", "PARTIAL_USE"]),
  isi_per_kemasan: z.number().positive("Isi per kemasan harus > 0").optional().nullable(),
}).superRefine((data, ctx) => {
  if (data.pola_penggunaan === "PARTIAL_USE" && !data.isi_per_kemasan) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Isi per kemasan wajib diisi untuk produk Partial Use",
      path: ["isi_per_kemasan"],
    })
  }
})

type FormValues = z.infer<typeof schema>

interface ProdukFormModalProps {
  mode: "create" | "edit"
  data?: Produk
  open: boolean
  onClose: () => void
}

export function ProdukFormModal({ mode, data, open, onClose }: ProdukFormModalProps) {
  const [showConfirm, setShowConfirm] = useState(false)
  const [pendingValues, setPendingValues] = useState<FormValues | null>(null)

  const createMutation = useCreateProduk()
  const updateMutation = useUpdateProduk()
  const { data: kategoriList = [] } = useKategoriList()
  const isLoading = createMutation.isPending || updateMutation.isPending

  const {
    register, handleSubmit, reset, watch, setValue,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      nama_produk: data?.nama_produk ?? "",
      id_kategori: data?.id_kategori ?? "",
      bentuk_kemasan: data?.bentuk_kemasan ?? "",
      satuan_isi: data?.satuan_isi ?? "",
      pola_penggunaan: data?.pola_penggunaan ?? "FULL_USE",
      isi_per_kemasan: data?.isi_per_kemasan ?? null,
    },
  })

  const polaPenggunaan = watch("pola_penggunaan")
  const isPoleLocked = mode === "edit" && !!data?.has_transaksi

  useEffect(() => {
    if (open) {
      reset({
        nama_produk: data?.nama_produk ?? "",
        id_kategori: data?.id_kategori ?? "",
        bentuk_kemasan: data?.bentuk_kemasan ?? "",
        satuan_isi: data?.satuan_isi ?? "",
        pola_penggunaan: data?.pola_penggunaan ?? "FULL_USE",
        isi_per_kemasan: data?.isi_per_kemasan ?? null,
      })
    }
  }, [open, data, reset])

  const onSubmit = (values: FormValues) => {
    setPendingValues(values)
    setShowConfirm(true)
  }

  const handleConfirm = () => {
    if (!pendingValues) return
    if (mode === "create") {
      createMutation.mutate(pendingValues, {
        onSuccess: () => { setShowConfirm(false); onClose() },
        onSettled: () => setShowConfirm(false),
      })
    } else if (data) {
      updateMutation.mutate(
        { id: data.id, req: pendingValues },
        {
          onSuccess: () => { setShowConfirm(false); onClose() },
          onSettled: () => setShowConfirm(false),
        }
      )
    }
  }

  return (
    <>
      <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{mode === "create" ? "Tambah Produk" : "Ubah Produk"}</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-2">
            {/* Kode Produk — read-only, hanya tampil saat mode edit */}
            {mode === "edit" && data?.kode_produk && (
              <div className="space-y-1.5">
                <Label>Kode Produk</Label>
                <Input
                  value={data.kode_produk}
                  readOnly
                  disabled
                  className="bg-muted text-muted-foreground cursor-not-allowed"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="nama_produk">Nama Produk</Label>
              <Input id="nama_produk" placeholder="Contoh: Botox Bionex 100 IU" {...register("nama_produk")} />
              {errors.nama_produk && <p className="text-xs text-destructive">{errors.nama_produk.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label>Kategori</Label>
              <Select
                defaultValue={data?.id_kategori}
                onValueChange={(v) => setValue("id_kategori", v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih kategori" />
                </SelectTrigger>
                <SelectContent>
                  {kategoriList.length === 0 ? (
                    <SelectItem value="__none__" disabled>Belum ada kategori</SelectItem>
                  ) : (
                    kategoriList.map((k) => (
                      <SelectItem key={k.id} value={k.id}>{k.nama_kategori}</SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
              {errors.id_kategori && <p className="text-xs text-destructive">{errors.id_kategori.message}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="bentuk_kemasan">Bentuk Kemasan</Label>
                <Input id="bentuk_kemasan" placeholder="Vial, Jar, Botol..." {...register("bentuk_kemasan")} />
                {errors.bentuk_kemasan && <p className="text-xs text-destructive">{errors.bentuk_kemasan.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="satuan_isi">Satuan Isi</Label>
                <Input id="satuan_isi" placeholder="pcs, cc, gram..." {...register("satuan_isi")} />
                {errors.satuan_isi && <p className="text-xs text-destructive">{errors.satuan_isi.message}</p>}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5">
                <Label>Pola Penggunaan</Label>
                {isPoleLocked && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Info className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
                    </TooltipTrigger>
                    <TooltipContent>
                      Pola penggunaan tidak dapat diubah karena produk sudah memiliki transaksi
                    </TooltipContent>
                  </Tooltip>
                )}
              </div>
              <Select
                defaultValue={data?.pola_penggunaan ?? "FULL_USE"}
                disabled={isPoleLocked}
                onValueChange={(v) => setValue("pola_penggunaan", v as "FULL_USE" | "PARTIAL_USE")}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="FULL_USE">Full Use</SelectItem>
                  <SelectItem value="PARTIAL_USE">Partial Use</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {polaPenggunaan === "PARTIAL_USE" && (
              <div className="space-y-1.5">
                <Label htmlFor="isi_per_kemasan">Isi per Kemasan</Label>
                <Input
                  id="isi_per_kemasan"
                  type="number"
                  step="0.001"
                  placeholder="Contoh: 100"
                  {...register("isi_per_kemasan", { valueAsNumber: true })}
                />
                {errors.isi_per_kemasan && <p className="text-xs text-destructive">{errors.isi_per_kemasan.message}</p>}
              </div>
            )}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>Batal</Button>
              <Button type="submit" variant="primary" isLoading={isLoading}>Simpan</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={showConfirm}
        title={mode === "create" ? "Tambah Produk" : "Ubah Produk"}
        description={mode === "create" ? "Apakah Anda yakin ingin menambahkan produk ini?" : "Apakah Anda yakin ingin menyimpan perubahan produk ini?"}
        onConfirm={handleConfirm}
        onCancel={() => setShowConfirm(false)}
        isLoading={isLoading}
      />
    </>
  )
}

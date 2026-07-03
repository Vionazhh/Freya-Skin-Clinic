import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/shared/components/ui/dialog"
import { Button } from "@/shared/components/ui/button"
import { Input } from "@/shared/components/ui/input"
import { Label } from "@/shared/components/ui/label"
import { ConfirmDialog } from "@/shared/components/dialog/ConfirmDialog"
import { useCreateKategori, useUpdateKategori } from "@/features/kategori/hooks/useKategori"
import type { Kategori } from "@/features/kategori/types/kategori.types"
import { useState } from "react"

const schema = z.object({
  nama_kategori: z.string().min(1, "Nama kategori wajib diisi"),
})

type FormValues = z.infer<typeof schema>

interface KategoriFormModalProps {
  mode: "create" | "edit"
  data?: Kategori
  open: boolean
  onClose: () => void
}

export function KategoriFormModal({ mode, data, open, onClose }: KategoriFormModalProps) {
  const [showConfirm, setShowConfirm] = useState(false)
  const [pendingValues, setPendingValues] = useState<FormValues | null>(null)

  const createMutation = useCreateKategori()
  const updateMutation = useUpdateKategori()

  const isLoading = createMutation.isPending || updateMutation.isPending

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { nama_kategori: data?.nama_kategori ?? "" },
  })

  useEffect(() => {
    if (open) {
      reset({ nama_kategori: data?.nama_kategori ?? "" })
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
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{mode === "create" ? "Tambah Kategori" : "Ubah Kategori"}</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-2">
            {/* Kode Kategori — read-only, hanya tampil saat mode edit */}
            {mode === "edit" && data?.kode_kategori && (
              <div className="space-y-1.5">
                <Label>Kode Kategori</Label>
                <Input
                  value={data.kode_kategori}
                  readOnly
                  disabled
                  className="bg-muted text-muted-foreground cursor-not-allowed"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="nama_kategori">Nama Kategori</Label>
              <Input
                id="nama_kategori"
                placeholder="Contoh: Skincare"
                {...register("nama_kategori")}
              />
              {errors.nama_kategori && (
                <p className="text-xs text-destructive">{errors.nama_kategori.message}</p>
              )}
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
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
        title={mode === "create" ? "Tambah Kategori" : "Ubah Kategori"}
        description={
          mode === "create"
            ? "Apakah Anda yakin ingin menambahkan kategori ini?"
            : "Apakah Anda yakin ingin menyimpan perubahan kategori ini?"
        }
        onConfirm={handleConfirm}
        onCancel={() => setShowConfirm(false)}
        isLoading={isLoading}
      />
    </>
  )
}

import { cn } from "@/shared/lib/utils"
import { Badge } from "@/shared/components/ui/badge"

type StatusBud = 'AKTIF' | 'KADALUWARSA'

const statusConfig: Record<StatusBud, { label: string; className: string }> = {
  AKTIF:       { label: 'AKTIF',       className: 'bg-brand-secondary text-white border-brand-secondary' },
  KADALUWARSA: { label: 'EXPIRED BUD', className: 'bg-red-100 text-red-700 border-red-200' },
}

interface StatusBudBadgeProps {
  status: StatusBud
  bud?: string // tanggal BUD (YYYY-MM-DD) untuk override real-time
  className?: string
}

export function StatusBudBadge({ status, bud, className }: StatusBudBadgeProps) {
  // Override status secara real-time jika BUD sudah lewat hari ini
  const effectiveStatus: StatusBud =
    bud && new Date(bud) < new Date(new Date().toISOString().split("T")[0])
      ? 'KADALUWARSA'
      : status
  const config = statusConfig[effectiveStatus]
  return (
    <Badge className={cn('border font-medium', config.className, className)}>
      {config.label}
    </Badge>
  )
}

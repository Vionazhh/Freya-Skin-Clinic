import { cn } from "@/shared/lib/utils"
import { Badge } from "@/shared/components/ui/badge"

type StatusBatch = 'AKTIF' | 'HABIS' | 'KADALUWARSA'

const statusConfig: Record<StatusBatch, { label: string; className: string }> = {
  AKTIF:       { label: 'AKTIF',       className: 'bg-green-100 text-green-700 border-green-200' },
  HABIS:       { label: 'HABIS',       className: 'bg-gray-100 text-gray-600 border-gray-200' },
  KADALUWARSA: { label: 'KADALUWARSA', className: 'bg-red-100 text-red-700 border-red-200' },
}

interface StatusBatchBadgeProps {
  status: StatusBatch
  className?: string
}

export function StatusBatchBadge({ status, className }: StatusBatchBadgeProps) {
  const config = statusConfig[status]
  return (
    <Badge className={cn('border font-medium', config.className, className)}>
      {config.label}
    </Badge>
  )
}

import { cn } from "@/shared/lib/utils"
import { InboxIcon } from "lucide-react"
import { Button } from "@/shared/components/ui/button"

interface EmptyStateProps {
  title: string
  description?: string
  action?: {
    label: string
    onClick: () => void
  }
  className?: string
}

export function EmptyState({ title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center py-12 text-center', className)}>
      <div className="rounded-full bg-brand-bg-alt p-4 mb-4">
        <InboxIcon className="h-8 w-8 text-brand-primary" />
      </div>
      <h3 className="text-base font-semibold text-brand-primary mb-1">{title}</h3>
      {description && (
        <p className="text-sm text-muted-foreground mb-4 max-w-sm">{description}</p>
      )}
      {action && (
        <Button variant="primary" size="sm" onClick={action.onClick}>
          {action.label}
        </Button>
      )}
    </div>
  )
}

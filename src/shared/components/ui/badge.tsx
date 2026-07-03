import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/shared/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default: "border-transparent bg-brand-primary text-white hover:bg-brand-primary/80",
        secondary: "border-transparent bg-brand-secondary text-white hover:bg-brand-secondary/80",
        destructive: "border-transparent bg-destructive text-destructive-foreground hover:bg-destructive/80",
        outline: "text-foreground",
        alt: "border-transparent bg-brand-bg-alt text-brand-primary hover:bg-brand-bg-alt/80",
        pink: "border-transparent bg-brand-accent-pink text-white hover:bg-brand-accent-pink/80",
        success: "border-transparent bg-green-100 text-green-700",
        warning: "border-transparent bg-brand-accent-warm text-white",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }

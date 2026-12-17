import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"
import { cn } from "@/lib/utils"

/** Learnly button: at least 44px tall (DS-010), 12px radius, green only for the one primary (DS-001), focus ring from index.css (DS-011). */
const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-xl text-base font-semibold whitespace-nowrap outline-none disabled:pointer-events-none disabled:opacity-60 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:opacity-90 active:opacity-80",
        destructive: "border border-destructive bg-transparent text-destructive-foreground hover:bg-error-bg",
        outline: "border border-border bg-transparent text-foreground hover:bg-background active:bg-accent",
        secondary: "border border-border bg-secondary text-secondary-foreground hover:bg-background active:bg-accent",
        ghost: "bg-transparent text-muted-foreground hover:text-heading",
        link: "text-primary-text underline-offset-4 hover:underline",
      },
      size: {
        default: "min-h-11 px-6 py-2",
        sm: "min-h-11 px-4 py-2",
        lg: "min-h-12 px-8 py-2",
        xs: "min-h-11 px-3 py-2",
        icon: "size-11",
        "icon-xs": "size-11",
        "icon-sm": "size-11",
        "icon-lg": "size-12",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }

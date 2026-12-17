import { cn } from "@/lib/utils"

/** Pulsing placeholder that keeps the final layout while data loads. */
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="skeleton" aria-hidden="true" className={cn("animate-pulse rounded-xl bg-border", className)} {...props} />
}

export { Skeleton }

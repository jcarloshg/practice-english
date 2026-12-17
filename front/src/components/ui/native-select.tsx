import * as React from "react"
import { ChevronDownIcon } from "lucide-react"
import { cn } from "@/lib/utils"

function NativeSelect({ className, ...props }: React.ComponentProps<"select">) {
  return (
    <div className="relative w-full has-[select:disabled]:opacity-60" data-slot="native-select-wrapper">
      <select
        data-slot="native-select"
        className={cn(
          "min-h-11 w-full min-w-0 appearance-none rounded-xl border border-input bg-background px-4 py-2 pr-12 text-base text-foreground outline-none disabled:pointer-events-none disabled:cursor-not-allowed",
          "aria-invalid:border-destructive",
          className
        )}
        {...props}
      />
      <ChevronDownIcon
        className="pointer-events-none absolute top-1/2 right-4 size-5 -translate-y-1/2 text-muted-foreground select-none"
        aria-hidden="true"
        data-slot="native-select-icon"
      />
    </div>
  )
}

function NativeSelectOption({ className, ...props }: React.ComponentProps<"option">) {
  return <option data-slot="native-select-option" className={cn("bg-surface text-foreground", className)} {...props} />
}

function NativeSelectOptGroup({ className, ...props }: React.ComponentProps<"optgroup">) {
  return <optgroup data-slot="native-select-optgroup" className={cn("bg-surface text-foreground", className)} {...props} />
}

export { NativeSelect, NativeSelectOptGroup, NativeSelectOption }

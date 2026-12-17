// Generated from shadcn/ui (MIT, Base UI "nova") by scripts/ui/import-shadcn.mjs.
import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox"
import { cn } from "@/lib/utils"
import { CheckIcon } from "lucide-react"

function Checkbox({ className, ...props }: CheckboxPrimitive.Root.Props) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "peer relative flex size-4 shrink-0 items-center justify-center rounded-[4px] border border-ui-input transition-colors outline-none group-has-disabled/field:opacity-50 group-has-[:focus-visible]/field-label:ring-0 group-has-[:focus-visible]/field-label:not-data-checked:border-ui-input after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:border-ui-ring focus-visible:ring-3 focus-visible:ring-ui-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-ui-destructive aria-invalid:ring-3 aria-invalid:ring-ui-destructive/20 aria-invalid:aria-checked:border-ui-primary  dark:aria-invalid:border-ui-destructive/50 dark:aria-invalid:ring-ui-destructive/40 data-checked:border-ui-primary data-checked:bg-ui-primary data-checked:text-ui-primary-foreground group-has-[:focus-visible]/field-label:data-checked:border-ui-primary dark:data-checked:bg-ui-primary",
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="grid place-content-center text-current transition-none [&>svg]:size-3.5"
      >
        <CheckIcon data-slot="checkbox-check"
        />
        {/* Nexora Ink: the indeterminate bar (shown by styles/ink-kit.css) */}
        <span data-slot="checkbox-bar" className="hidden" aria-hidden="true" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox }

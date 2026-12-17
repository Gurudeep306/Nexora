// Generated from shadcn/ui (MIT, Base UI "nova") by scripts/ui/import-shadcn.mjs.
import * as React from "react"
import { Switch as SwitchPrimitive } from "@base-ui/react/switch"
import { cn } from "@/lib/utils"

function Switch({
  className,
  size = "default",
  ...props
}: SwitchPrimitive.Root.Props & {
  size?: "sm" | "default"
}) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-size={size}
      className={cn(
        "peer group/switch relative inline-flex shrink-0 items-center rounded-full border border-transparent transition-all outline-none group-has-[:focus-visible]/field-label:border-transparent group-has-[:focus-visible]/field-label:ring-0 after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:border-ui-ring focus-visible:ring-3 focus-visible:ring-ui-ring/50 aria-invalid:border-ui-destructive aria-invalid:ring-3 aria-invalid:ring-ui-destructive/20 data-[size=default]:h-[18.4px] data-[size=default]:w-[32px] data-[size=sm]:h-[14px] data-[size=sm]:w-[24px] dark:aria-invalid:border-ui-destructive/50 dark:aria-invalid:ring-ui-destructive/40 data-checked:bg-ui-primary data-unchecked:bg-ui-input dark:data-unchecked:bg-ui-input/80 data-disabled:cursor-not-allowed data-disabled:opacity-50",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="pointer-events-none block rounded-full bg-ui-background ring-0 transition-transform group-data-[size=default]/switch:size-4 group-data-[size=sm]/switch:size-3 group-data-[size=default]/switch:data-checked:translate-x-[calc(100%-2px)] group-data-[size=sm]/switch:data-checked:translate-x-[calc(100%-2px)] dark:data-checked:bg-ui-primary-foreground group-data-[size=default]/switch:data-unchecked:translate-x-0 group-data-[size=sm]/switch:data-unchecked:translate-x-0 dark:data-unchecked:bg-ui-foreground"
      />
    </SwitchPrimitive.Root>
  )
}

/**
 * A settings row (01 §11.8): the label on the left with its description under
 * it, the switch on the right. The visible label is the switch's name. A
 * failed save shows its error under the row (the page flips the switch back).
 */
function SwitchField({
  label,
  description,
  error,
  className,
  id,
  ...props
}: Omit<SwitchPrimitive.Root.Props, "className"> & {
  label: React.ReactNode
  description?: React.ReactNode
  error?: string | null
  className?: string
  id?: string
}) {
  const auto = React.useId()
  const base = id ?? auto
  return (
    <div data-slot="switch-field" className={cn("flex items-start justify-between gap-4", className)}>
      <div data-slot="switch-field-text" className="flex min-w-0 flex-col">
        <label data-slot="switch-field-label" id={`${base}-l`} htmlFor={base}>{label}</label>
        {description && <span data-slot="switch-field-description" id={`${base}-d`}>{description}</span>}
        {error && <span data-slot="switch-field-error" role="alert">{error}</span>}
      </div>
      <Switch id={base} aria-labelledby={`${base}-l`} aria-describedby={description ? `${base}-d` : undefined} {...props} />
    </div>
  )
}

export { Switch, SwitchField }

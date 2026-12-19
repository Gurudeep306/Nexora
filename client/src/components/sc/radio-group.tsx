// Generated from shadcn/ui (MIT, Base UI "nova") by scripts/ui/import-shadcn.mjs.
import type * as React from "react"
import { Radio as RadioPrimitive } from "@base-ui/react/radio"
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group"
import { cn } from "@/lib/utils"

function RadioGroup({ className, ...props }: RadioGroupPrimitive.Props) {
  return (
    <RadioGroupPrimitive
      data-slot="radio-group"
      className={cn("grid w-full gap-2", className)}
      {...props}
    />
  )
}

function RadioGroupItem({ className, ...props }: RadioPrimitive.Root.Props) {
  return (
    <RadioPrimitive.Root
      data-slot="radio-group-item"
      className={cn(
        "group/radio-group-item peer relative flex aspect-square size-4 shrink-0 rounded-full border border-ui-input outline-none group-has-[:focus-visible]/field-label:ring-0 group-has-[:focus-visible]/field-label:not-data-checked:border-ui-input after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:border-ui-ring focus-visible:ring-3 focus-visible:ring-ui-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-ui-destructive aria-invalid:ring-3 aria-invalid:ring-ui-destructive/20 aria-invalid:aria-checked:border-ui-primary  dark:aria-invalid:border-ui-destructive/50 dark:aria-invalid:ring-ui-destructive/40 data-checked:border-ui-primary data-checked:bg-ui-primary data-checked:text-ui-primary-foreground group-has-[:focus-visible]/field-label:data-checked:border-ui-primary dark:data-checked:bg-ui-primary",
        className
      )}
      {...props}
    >
      <RadioPrimitive.Indicator
        data-slot="radio-group-indicator"
        className="flex size-4 items-center justify-center"
      >
        <span className="absolute top-1/2 left-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ui-primary-foreground" />
      </RadioPrimitive.Indicator>
    </RadioPrimitive.Root>
  )
}

/**
 * A choice row (01 §11.7): label and description, the whole row is the target,
 * the chosen row is filled with --selection. Use inside a RadioGroup.
 */
function RadioChoice({
  value,
  label,
  description,
  disabled,
  className,
}: {
  value: string
  label: React.ReactNode
  description?: React.ReactNode
  disabled?: boolean
  className?: string
}) {
  return (
    <label data-slot="radio-choice" data-disabled={disabled || undefined} className={cn("flex items-start gap-2", className)}>
      <RadioGroupItem value={value} disabled={disabled} />
      <span data-slot="radio-choice-text" className="flex flex-col">
        <span data-slot="radio-choice-label">{label}</span>
        {description && <span data-slot="radio-choice-description">{description}</span>}
      </span>
    </label>
  )
}

export { RadioGroup, RadioGroupItem, RadioChoice }

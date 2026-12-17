// Generated from shadcn/ui (MIT, Base UI "nova") by scripts/ui/import-shadcn.mjs.
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import type { ReactNode } from "react"
import { cn } from "@/lib/utils"
import { useDelayedFlag } from "@/lib/useDelayedFlag"
import { useInk } from "@/lib/ink"
import { inkButtonSize, inkButtonVariant } from "@/components/sc/ink-variants"
import { KbdShortcut } from "@/components/sc/kbd"
import { Spinner } from "@/components/sc/spinner"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ui-ring focus-visible:ring-3 focus-visible:ring-ui-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-ui-destructive aria-invalid:ring-3 aria-invalid:ring-ui-destructive/20 dark:aria-invalid:border-ui-destructive/50 dark:aria-invalid:ring-ui-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-ui-primary text-ui-primary-foreground shadow-(--ui-elev-btn) hover:bg-ui-primary/90",
        outline:
          "border-ui-border bg-ui-background hover:bg-ui-muted hover:text-ui-foreground aria-expanded:bg-ui-muted aria-expanded:text-ui-foreground dark:border-ui-input  dark:hover:bg-ui-input/50",
        secondary:
          "bg-ui-secondary text-ui-secondary-foreground hover:bg-[color-mix(in_oklch,var(--ui-secondary),var(--ui-foreground)_5%)] aria-expanded:bg-ui-secondary aria-expanded:text-ui-secondary-foreground",
        ghost:
          "hover:bg-ui-muted hover:text-ui-foreground aria-expanded:bg-ui-muted aria-expanded:text-ui-foreground dark:hover:bg-ui-muted/50",
        primary: "bg-ui-primary text-ui-primary-foreground shadow-(--ui-elev-btn) hover:bg-ui-primary/90",
        danger:
          "bg-ui-destructive/10 text-ui-destructive hover:bg-ui-destructive/20 focus-visible:border-ui-destructive/40 focus-visible:ring-ui-destructive/20 dark:bg-ui-destructive/20 dark:hover:bg-ui-destructive/30 dark:focus-visible:ring-ui-destructive/40",
        "danger-solid": "bg-ui-destructive text-ui-primary-foreground hover:bg-ui-destructive/90",
        destructive:
          "bg-ui-destructive/10 text-ui-destructive hover:bg-ui-destructive/20 focus-visible:border-ui-destructive/40 focus-visible:ring-ui-destructive/20 dark:bg-ui-destructive/20 dark:hover:bg-ui-destructive/30 dark:focus-visible:ring-ui-destructive/40",
        link: "text-ui-primary underline-offset-4 hover:underline",
      },
      size: {
        default:
          "h-9 px-3.5 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        xs: "h-6 gap-1 rounded-[min(var(--radius-md),10px)] px-2 text-xs in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        md: "h-9 px-3.5 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        lg: "h-10 px-4 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        icon: "size-9",
        "icon-xs":
          "size-6 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3",
        "icon-sm":
          "size-7 rounded-[min(var(--radius-md),12px)] in-data-[slot=button-group]:rounded-lg",
        "icon-lg": "size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

type ButtonProps = Omit<ButtonPrimitive.Props, "children"> &
  VariantProps<typeof buttonVariants> & {
    children?: ReactNode
    /** Keeps the label, shows a spinner after 150ms (at least 400ms), sets aria-busy; stays focusable. */
    loading?: boolean
    /** A shortcut hint shown on the right, e.g. "$mod+enter". It registers nothing (the action registry owns keys). */
    shortcut?: string
  }
/* Icon-only buttons need a name (aria-label, or sr-only text when the button is
   another part's render prop, as in Dialog's close). Not a TypeScript rule:
   shadcn's own parts pass labels in at run time. axe's button-name check in the
   /kit crawl enforces it (01 §11.1). */

function Button({
  className,
  variant = "default",
  size = "default",
  loading = false,
  shortcut,
  children,
  disabled,
  ...props
}: ButtonProps) {
  const spinning = useDelayedFlag(loading)
  // Under Ink a disabled button stays focusable (aria-disabled) so a tooltip can say why (01 §11.0).
  const ink = useInk()
  return (
    <ButtonPrimitive
      data-slot="button"
      data-variant={inkButtonVariant(variant)}
      data-size={inkButtonSize(size)}
      data-loading={loading || undefined}
      aria-busy={loading || undefined}
      disabled={disabled}
      focusableWhenDisabled={ink && disabled ? true : undefined}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    >
      {children}
      {spinning && <Spinner data-icon="inline-end" className="ink-btn-spinner" />}
      {shortcut && <KbdShortcut keys={shortcut} className="ink-btn-kbd" />}
    </ButtonPrimitive>
  )
}

export { Button, buttonVariants }
export type { ButtonProps }

// Generated from shadcn/ui (MIT, Base UI "nova") by scripts/ui/import-shadcn.mjs.
import { cn } from "@/lib/utils"
import { formatKey } from "@/lib/keys"

/* Under Nexora Ink (01 §11.14) the look is in styles/ink-kit.css; screen readers
   get the words through aria-label (formatKey in lib/keys.ts gives both). */
function Kbd({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        "pointer-events-none inline-flex h-5 w-fit min-w-5 items-center justify-center gap-1 rounded-sm bg-ui-muted px-1 font-sans text-xs font-medium text-ui-muted-foreground select-none in-data-[slot=tooltip-content]:bg-ui-background/20 in-data-[slot=tooltip-content]:text-ui-background dark:in-data-[slot=tooltip-content]:bg-ui-background/10 [&_svg:not([class*='size-'])]:size-3",
        className
      )}
      {...props}
    />
  )
}

function KbdGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <kbd
      data-slot="kbd-group"
      className={cn("inline-flex items-center gap-1", className)}
      {...props}
    />
  )
}

/** A shortcut such as "$mod+k": one <Kbd> per key, 2px apart, read as words by screen readers ("Command K"). */
function KbdShortcut({ keys, className }: { keys: string; className?: string }) {
  const f = formatKey(keys)
  return (
    <KbdGroup data-slot="kbd-shortcut" className={className}>
      {f.keys.map((k, i) => (
        <Kbd key={i} aria-hidden>{k}</Kbd>
      ))}
      <span className="sr-only">{f.label}</span>
    </KbdGroup>
  )
}

export { Kbd, KbdGroup, KbdShortcut }

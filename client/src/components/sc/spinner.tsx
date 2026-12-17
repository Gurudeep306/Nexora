// Generated from shadcn/ui (MIT, Base UI "nova") by scripts/ui/import-shadcn.mjs.
import { cn } from "@/lib/utils"
import { useInk } from "@/lib/ink"
import { Loader2Icon } from "lucide-react"

/*
  Under Nexora Ink (01 §11.13): a 270° arc at 1.5px in currentColor turning
  every 700ms; with reduced motion the arc stays still and the word
  "Working…" appears after 1s.
*/
function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
  const ink = useInk()
  if (ink) {
    return (
      <>
        <svg
          data-slot="spinner"
          viewBox="0 0 16 16"
          fill="none"
          role="status"
          aria-label="Loading"
          className={cn("ink-spinner size-4", className)}
          {...props}
        >
          <path d="M8 1.5A6.5 6.5 0 1 1 1.5 8" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>
        <span className="ink-spinner-text" aria-hidden>Working…</span>
      </>
    )
  }
  return (
    <Loader2Icon data-slot="spinner" role="status" aria-label="Loading" className={cn("size-4 animate-spin", className)} {...props} />
  )
}

export { Spinner }

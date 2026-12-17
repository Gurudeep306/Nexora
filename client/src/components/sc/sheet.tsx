// Generated from shadcn/ui (MIT, Base UI "nova") by scripts/ui/import-shadcn.mjs.
import * as React from "react"
import { Dialog as SheetPrimitive } from "@base-ui/react/dialog"
import { cn } from "@/lib/utils"

import { Button } from "@/components/sc/button"
import { XIcon, PanelRightCloseIcon } from "@/components/icon/lucide"
import { useInk } from "@/lib/ink"
import {
  SHEET_STEP,
  SHEET_WIDTHS,
  clampSheetWidth,
  readSheetWidth,
  sheetWidthKey,
  type SheetSize,
} from "@/components/sc/overlay-rules"

/*
  Nexora Ink (01 §11.24). A sheet is modal by default. `modal={false}` keeps the
  page usable beside it (quick chat, Ask): no scrim, clicks outside do not close
  it, and F6 moves focus between the page and the sheet. It stays a labelled
  non-modal dialog (Base UI's role): a complementary role would leave Base UI's
  focus guards as focusable aria-hidden elements outside any dialog (axe
  aria-hidden-focus).
*/
const SheetModalContext = React.createContext<boolean>(true)

function Sheet({
  modal = true,
  disablePointerDismissal,
  ...props
}: SheetPrimitive.Root.Props) {
  const isModal = modal !== false
  return (
    <SheetModalContext.Provider value={isModal}>
      <SheetPrimitive.Root
        data-slot="sheet"
        modal={modal}
        disablePointerDismissal={disablePointerDismissal ?? (isModal ? undefined : true)}
        {...props}
      />
    </SheetModalContext.Provider>
  )
}

function SheetTrigger({ ...props }: SheetPrimitive.Trigger.Props) {
  return <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />
}

function SheetClose({ ...props }: SheetPrimitive.Close.Props) {
  return <SheetPrimitive.Close data-slot="sheet-close" {...props} />
}

function SheetPortal({ ...props }: SheetPrimitive.Portal.Props) {
  return <SheetPrimitive.Portal data-slot="sheet-portal" {...props} />
}

function SheetOverlay({ className, ...props }: SheetPrimitive.Backdrop.Props) {
  return (
    <SheetPrimitive.Backdrop
      data-slot="sheet-overlay"
      className={cn(
        "ink-scrim fixed inset-0 z-50 bg-black/10 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0 supports-backdrop-filter:backdrop-blur-xs",
        className
      )}
      {...props}
    />
  )
}

/**
  The left-edge grip of a resizable sheet: drag it, or focus it and use ← / →
  (16px steps), Home / End. Widths 320–720, remembered per device under
  localStorage['nexora:sheet-w:<id>'].
*/
function SheetResizable({
  id,
  width,
  onWidthChange,
  label = "Resize panel",
}: {
  id: string
  width: number
  onWidthChange: (w: number) => void
  label?: string
}) {
  const save = React.useCallback(
    (w: number) => {
      const next = clampSheetWidth(w, window.innerWidth)
      onWidthChange(next)
      try {
        localStorage.setItem(sheetWidthKey(id), String(next))
      } catch {
        /* storage may be off; the width still applies for this visit */
      }
    },
    [id, onWidthChange]
  )
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return
    e.preventDefault()
    const el = e.currentTarget
    el.setPointerCapture(e.pointerId)
    const startX = e.clientX
    const startW = width
    const move = (ev: PointerEvent) => save(startW + (startX - ev.clientX))
    const up = () => {
      el.removeEventListener("pointermove", move)
      el.removeEventListener("pointerup", up)
      el.removeEventListener("pointercancel", up)
    }
    el.addEventListener("pointermove", move)
    el.addEventListener("pointerup", up)
    el.addEventListener("pointercancel", up)
  }
  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? SHEET_STEP * 4 : SHEET_STEP
    // The grip sits on the left edge: ← widens, → narrows.
    if (e.key === "ArrowLeft") save(width + step)
    else if (e.key === "ArrowRight") save(width - step)
    else if (e.key === "Home") save(0)
    else if (e.key === "End") save(Infinity)
    else return
    e.preventDefault()
  }
  return (
    <div
      data-slot="sheet-resize"
      role="separator"
      aria-orientation="vertical"
      aria-label={label}
      aria-valuenow={width}
      aria-valuemin={320}
      aria-valuemax={720}
      tabIndex={0}
      onPointerDown={onPointerDown}
      onKeyDown={onKeyDown}
    />
  )
}

function useStoredWidth(id: string | undefined, fallback: number) {
  return React.useState(() => {
    if (!id || typeof window === "undefined") return fallback
    let stored: number | null = null
    try {
      stored = readSheetWidth(localStorage.getItem(sheetWidthKey(id)))
    } catch {
      stored = null
    }
    return stored != null ? clampSheetWidth(stored, window.innerWidth) : fallback
  })
}

function SheetContent({
  className,
  children,
  side = "right",
  showCloseButton = true,
  size = "sm",
  resizeId,
  minimise,
  style,
  ...props
}: SheetPrimitive.Popup.Props & {
  side?: "top" | "right" | "bottom" | "left"
  showCloseButton?: boolean
  /** Nexora Ink width of a side sheet: sm 400, md 480, lg 640. */
  size?: SheetSize
  /** Makes the sheet resizable from its left edge and remembers the width under this id. */
  resizeId?: string
  /** Non-modal sheets only: a "Minimise" button folds the sheet to a 40px strip. */
  minimise?: { label: string; icon?: React.ReactNode }
}) {
  const ink = useInk()
  const modal = React.useContext(SheetModalContext)
  const [width, setWidth] = useStoredWidth(resizeId, SHEET_WIDTHS[size])
  const [folded, setFolded] = React.useState(false)
  const popupRef = React.useRef<HTMLDivElement>(null)
  const lastOutside = React.useRef<HTMLElement | null>(null)

  // F6 moves focus between the page and a non-modal sheet (01 §11.24).
  React.useEffect(() => {
    if (!ink || modal) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "F6" || e.altKey || e.metaKey || e.ctrlKey) return
      const popup = popupRef.current
      if (!popup) return
      const active = document.activeElement as HTMLElement | null
      e.preventDefault()
      if (active && popup.contains(active)) {
        const back =
          lastOutside.current && document.contains(lastOutside.current)
            ? lastOutside.current
            : document.querySelector<HTMLElement>("main, [role=main]")
        if (back && !back.hasAttribute("tabindex") && back.tabIndex < 0) back.setAttribute("tabindex", "-1")
        back?.focus()
      } else {
        lastOutside.current = active
        let target = folded
          ? popup.querySelector<HTMLElement>("[data-slot=sheet-strip]")
          : popup.querySelector<HTMLElement>(
              "[data-slot=sheet-body] :is(input, textarea, select, button, a[href], [tabindex='0'])"
            )
        if (!target) {
          target = popup.querySelector<HTMLElement>("[data-slot=sheet-title]")
          target?.setAttribute("tabindex", "-1")
        }
        ;(target ?? popup).focus()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [ink, modal, folded])

  const sideSheet = side === "right" || side === "left"
  const motion = side === "right" ? "ink-sheet-right" : side === "bottom" ? "ink-sheet-bottom" : undefined
  const canFold = ink && !modal && Boolean(minimise)
  return (
    <SheetPortal>
      {modal && <SheetOverlay />}
      <SheetPrimitive.Popup
        ref={popupRef}
        data-slot="sheet-content"
        data-side={side}
        data-size={size}
        data-modal={modal ? undefined : "false"}
        data-folded={folded ? "" : undefined}
        style={
          ink && sideSheet
            ? ({ ...style, "--sheet-w": `${width}px` } as React.CSSProperties)
            : style
        }
        className={cn(
          motion,
          "fixed z-50 flex flex-col gap-4 bg-ui-popover bg-clip-padding text-sm text-ui-popover-foreground shadow-lg transition duration-200 ease-in-out data-ending-style:opacity-0 data-starting-style:opacity-0 data-[side=bottom]:inset-x-0 data-[side=bottom]:bottom-0 data-[side=bottom]:h-auto data-[side=bottom]:border-t data-[side=bottom]:data-ending-style:translate-y-[2.5rem] data-[side=bottom]:data-starting-style:translate-y-[2.5rem] data-[side=left]:inset-y-0 data-[side=left]:left-0 data-[side=left]:h-full data-[side=left]:w-3/4 data-[side=left]:border-r data-[side=left]:data-ending-style:translate-x-[-2.5rem] data-[side=left]:data-starting-style:translate-x-[-2.5rem] data-[side=right]:inset-y-0 data-[side=right]:right-0 data-[side=right]:h-full data-[side=right]:w-3/4 data-[side=right]:border-l data-[side=right]:data-ending-style:translate-x-[2.5rem] data-[side=right]:data-starting-style:translate-x-[2.5rem] data-[side=top]:inset-x-0 data-[side=top]:top-0 data-[side=top]:h-auto data-[side=top]:border-b data-[side=top]:data-ending-style:translate-y-[-2.5rem] data-[side=top]:data-starting-style:translate-y-[-2.5rem] data-[side=left]:sm:max-w-sm data-[side=right]:sm:max-w-sm",
          className
        )}
        {...props}
      >
        {canFold && folded && minimise && (
          <button
            type="button"
            data-slot="sheet-strip"
            aria-label={`Open ${minimise.label}`}
            onClick={() => setFolded(false)}
          >
            {minimise.icon}
            <span data-slot="sheet-strip-label">{minimise.label}</span>
          </button>
        )}
        <div data-slot="sheet-inner" hidden={folded || undefined} className="contents">
          {children}
          {canFold && minimise && (
            <Button
              variant="ghost"
              size="icon-sm"
              data-slot="sheet-minimise"
              aria-label={`Minimise ${minimise.label}`}
              onClick={() => setFolded(true)}
            >
              <PanelRightCloseIcon />
            </Button>
          )}
          {showCloseButton && (
            <SheetPrimitive.Close
              data-slot="sheet-close"
              render={
                <Button
                  variant="ghost"
                  className="absolute top-3 right-3"
                  size="icon-sm"
                />
              }
            >
              <XIcon
              />
              <span className="sr-only">Close</span>
            </SheetPrimitive.Close>
          )}
        </div>
        {/* last in the DOM so opening focuses the content, not the grip */}
        {ink && resizeId && side === "right" && !folded && (
          <SheetResizable id={resizeId} width={width} onWidthChange={setWidth} />
        )}
      </SheetPrimitive.Popup>
    </SheetPortal>
  )
}

/** Nexora Ink: the sheet's scrolling body (padding 24). */
function SheetBody({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-body"
      data-scroll="panel"
      className={cn("min-h-0 flex-1 overflow-y-auto px-4", className)}
      {...props}
    />
  )
}

function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-header"
      className={cn("flex flex-col gap-0.5 p-4", className)}
      {...props}
    />
  )
}

function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-footer"
      className={cn("mt-auto flex flex-col gap-2 p-4", className)}
      {...props}
    />
  )
}

function SheetTitle({ className, ...props }: SheetPrimitive.Title.Props) {
  return (
    <SheetPrimitive.Title
      data-slot="sheet-title"
      className={cn(
        "font-heading text-base font-medium text-ui-foreground",
        className
      )}
      {...props}
    />
  )
}

function SheetDescription({
  className,
  ...props
}: SheetPrimitive.Description.Props) {
  return (
    <SheetPrimitive.Description
      data-slot="sheet-description"
      className={cn("text-sm text-ui-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Sheet,
  SheetBody,
  SheetResizable,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
}

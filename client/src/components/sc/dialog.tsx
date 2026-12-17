// Generated from shadcn/ui (MIT, Base UI "nova") by scripts/ui/import-shadcn.mjs.
import * as React from "react"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import { cn } from "@/lib/utils"

import { Button } from "@/components/sc/button"
import { XIcon } from "lucide-react"
import { useInk } from "@/lib/ink"
import { isSubmitChord, phoneSheetNow, type DialogSize } from "@/components/sc/overlay-rules"

/*
  Nexora Ink (01 §11.22): a click on the scrim or Esc closes only while nothing
  was typed; after typing, the dialog asks "Discard changes?" in its footer.
*/
type DialogGuard = {
  markDirty: () => void
  asking: boolean
  setAsking: (v: boolean) => void
  discard: () => void
}
const DialogGuardContext = React.createContext<DialogGuard | null>(null)

function Dialog({
  onOpenChange,
  actionsRef,
  guard: guarded = true,
  ...props
}: DialogPrimitive.Root.Props & {
  /** Ask "Discard changes?" before Escape or an outside click closes a dialog the person typed in
   *  (01 §11.22). Turn off for dialogs with nothing to lose (a search field, instant settings). */
  guard?: boolean
}) {
  const ink = useInk()
  const dirty = React.useRef(false)
  const [asking, setAsking] = React.useState(false)
  const ownActions = React.useRef<DialogPrimitive.Root.Actions | null>(null)
  const actions = actionsRef ?? ownActions
  const guard = React.useMemo<DialogGuard>(
    () => ({
      markDirty: () => {
        dirty.current = true
      },
      asking,
      setAsking,
      discard: () => {
        dirty.current = false
        setAsking(false)
        actions.current?.close()
      },
    }),
    [asking, actions]
  )
  const handleOpenChange: DialogPrimitive.Root.Props["onOpenChange"] = (
    open,
    details
  ) => {
    if (
      ink &&
      guarded &&
      !open &&
      dirty.current &&
      (details.reason === "outside-press" || details.reason === "escape-key")
    ) {
      details.cancel()
      setAsking(true)
      return
    }
    if (open) {
      dirty.current = false
      setAsking(false)
    }
    onOpenChange?.(open, details)
  }
  return (
    <DialogGuardContext.Provider value={guard}>
      <DialogPrimitive.Root
        data-slot="dialog"
        actionsRef={actions}
        onOpenChange={handleOpenChange}
        {...props}
      />
    </DialogGuardContext.Provider>
  )
}

function DialogTrigger({ ...props }: DialogPrimitive.Trigger.Props) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />
}

function DialogPortal({ ...props }: DialogPrimitive.Portal.Props) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />
}

function DialogClose({ ...props }: DialogPrimitive.Close.Props) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />
}

function DialogOverlay({
  className,
  ...props
}: DialogPrimitive.Backdrop.Props) {
  return (
    <DialogPrimitive.Backdrop
      data-slot="dialog-overlay"
      className={cn(
        "ink-scrim fixed inset-0 isolate z-50 bg-black/10 duration-100 supports-backdrop-filter:backdrop-blur-xs data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0",
        className
      )}
      {...props}
    />
  )
}

function DialogContent({
  className,
  children,
  showCloseButton = true,
  size = "sm",
  initialFocus,
  onKeyDown,
  onInput,
  ...props
}: DialogPrimitive.Popup.Props & {
  showCloseButton?: boolean
  /** Nexora Ink width: sm 440, md 560, lg 720 (01 §11.22). */
  size?: DialogSize
}) {
  const ink = useInk()
  const guard = React.useContext(DialogGuardContext)
  const popupRef = React.useRef<HTMLDivElement>(null)
  // Phones: focus the title so the keyboard does not pop up. Desktop keeps
  // Base UI's default (the first field), so the trap's wrap stays untouched.
  const phoneFocus = React.useCallback(() => {
    const title = popupRef.current?.querySelector<HTMLElement>("[data-slot=dialog-title]")
    title?.setAttribute("tabindex", "-1")
    return title ?? popupRef.current
  }, [])
  return (
    <DialogPortal>
      <DialogOverlay />
      <DialogPrimitive.Popup
        ref={popupRef}
        data-slot="dialog-content"
        data-size={size}
        initialFocus={initialFocus ?? (ink && phoneSheetNow() ? phoneFocus : undefined)}
        onInput={(e) => {
          if (guard && !guard.asking) guard.markDirty()
          onInput?.(e)
        }}
        onKeyDown={(e) => {
          onKeyDown?.(e)
          if (!ink || e.defaultPrevented || !isSubmitChord(e)) return
          const form = (e.target as HTMLElement).closest?.("form") ??
            popupRef.current?.querySelector("form")
          if (form) {
            e.preventDefault()
            form.requestSubmit()
          }
        }}
        className={cn(
          "ink-dialog fixed top-1/2 left-1/2 z-50 grid w-full max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 gap-4 rounded-xl bg-ui-popover p-4 text-sm text-ui-popover-foreground shadow-(--ui-elev-2) duration-100 outline-none sm:max-w-sm data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95",
          className
        )}
        {...props}
      >
        {children}
        {ink && guard?.asking && (
          <div data-slot="dialog-discard" role="alert">
            <span>Discard changes?</span>
            <Button variant="outline" size="sm" onClick={() => guard.setAsking(false)}>
              Keep editing
            </Button>
            <Button variant="danger" size="sm" onClick={guard.discard}>
              Discard
            </Button>
          </div>
        )}
        {showCloseButton && (
          <DialogPrimitive.Close
            data-slot="dialog-close"
            render={
              <Button
                variant="ghost"
                className="absolute top-2 right-2"
                size="icon-sm"
              />
            }
          >
            <XIcon
            />
            <span className="sr-only">Close</span>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Popup>
    </DialogPortal>
  )
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn("flex flex-col gap-2", className)}
      {...props}
    />
  )
}

/** Nexora Ink: the dialog's scrolling body, at most min(70dvh, 640px) tall. */
function DialogBody({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-body"
      data-scroll="panel"
      className={cn("min-h-0 overflow-y-auto", className)}
      {...props}
    />
  )
}

function DialogFooter({
  className,
  showCloseButton = false,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  showCloseButton?: boolean
}) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "-mx-4 -mb-4 flex flex-col-reverse gap-2 rounded-b-xl border-t bg-ui-muted/50 p-4 sm:flex-row sm:justify-end",
        className
      )}
      {...props}
    >
      {children}
      {showCloseButton && (
        <DialogPrimitive.Close render={<Button variant="outline" />}>
          Close
        </DialogPrimitive.Close>
      )}
    </div>
  )
}

function DialogTitle({ className, ...props }: DialogPrimitive.Title.Props) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn(
        "font-heading text-base leading-none font-medium",
        className
      )}
      {...props}
    />
  )
}

function DialogDescription({
  className,
  ...props
}: DialogPrimitive.Description.Props) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn(
        "text-sm text-ui-muted-foreground *:[a]:underline *:[a]:underline-offset-3 *:[a]:hover:text-ui-foreground",
        className
      )}
      {...props}
    />
  )
}

export {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
}

// Generated from shadcn/ui (MIT, Base UI "nova") by scripts/ui/import-shadcn.mjs.
import { useEffect, useSyncExternalStore } from "react"
import { useInk } from "@/lib/ink"
import { onUndoKey } from "@/lib/undo"
import { TOAST_MS } from "@/components/sc/overlay-rules"
import { Toaster as Sonner, type ToasterProps } from "sonner"
import { CircleCheckIcon, InfoIcon, TriangleAlertIcon, OctagonXIcon, Loader2Icon } from "lucide-react"

function readMode(): "light" | "dark" {
  return document.documentElement.getAttribute("data-mode") === "dark" ? "dark" : "light"
}
function subscribeMode(cb: () => void) {
  const mo = new MutationObserver(cb)
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-mode"] })
  return () => mo.disconnect()
}

const NARROW_QUERY = "(max-width: 639px)"
function readNarrow(): boolean {
  return window.matchMedia?.(NARROW_QUERY).matches ?? false
}
function subscribeNarrow(cb: () => void) {
  const mq = window.matchMedia?.(NARROW_QUERY)
  mq?.addEventListener("change", cb)
  return () => mq?.removeEventListener("change", cb)
}

/*
  Nexora Ink toasts (01 §11.25): Sonner in unstyled mode with the kit's classes
  (styles/ink-kit.css). Bottom right on wide screens, top centre on phones
  (the bottom holds the tab bar); at most 3; F8 reaches them; ⌘Z runs the
  newest Undo (lib/undo.ts). Errors belong inline, so they are rare here and stay.
*/
function InkToaster(props: ToasterProps) {
  const theme = useSyncExternalStore(subscribeMode, readMode, () => "light")
  const narrow = useSyncExternalStore(subscribeNarrow, readNarrow, () => false)
  // Only the default toaster listens for ⌘Z (a second, named one must not undo twice).
  const named = Boolean(props.id)
  useEffect(() => {
    if (named) return
    window.addEventListener("keydown", onUndoKey)
    return () => window.removeEventListener("keydown", onUndoKey)
  }, [named])
  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="ink-toaster"
      position={narrow ? "top-center" : "bottom-right"}
      offset={{ bottom: "calc(var(--dock-bottom, 0px) + 24px)", right: 24, top: 16, left: 16 }}
      mobileOffset={{ top: "calc(env(safe-area-inset-top) + 16px)", left: 16, right: 16 }}
      visibleToasts={3}
      gap={8}
      hotkey={["F8"]}
      duration={TOAST_MS.info}
      closeButton
      containerAriaLabel="Notifications (F8)"
      icons={{
        success: <CircleCheckIcon className="ink-toast-state" data-state="ok" />,
        error: <OctagonXIcon className="ink-toast-state" data-state="err" />,
        info: null,
        warning: null,
        loading: null,
      }}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast: "ink-toast",
          content: "ink-toast-content",
          title: "ink-toast-title",
          description: "ink-toast-description",
          icon: "ink-toast-icon",
          actionButton: "ink-toast-action",
          cancelButton: "ink-toast-cancel",
          closeButton: "ink-toast-close",
          error: "ink-toast-error",
        },
      }}
      {...props}
    />
  )
}

const Toaster = ({ ...props }: ToasterProps) => {
  const ink = useInk()
  return ink ? <InkToaster {...props} /> : <OldToaster {...props} />
}

const OldToaster = ({ ...props }: ToasterProps) => {
  const theme = useSyncExternalStore(subscribeMode, readMode, () => "light")

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      icons={{
        success: (
          <CircleCheckIcon className="size-4" />
        ),
        info: (
          <InfoIcon className="size-4" />
        ),
        warning: (
          <TriangleAlertIcon className="size-4" />
        ),
        error: (
          <OctagonXIcon className="size-4" />
        ),
        loading: (
          <Loader2Icon className="size-4 animate-spin" />
        ),
      }}
      style={
        {
          "--normal-bg": "var(--ui-popover)",
          "--normal-text": "var(--ui-popover-foreground)",
          "--normal-border": "var(--ui-border)",
          "--border-radius": "var(--radius)",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: "cn-toast",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }

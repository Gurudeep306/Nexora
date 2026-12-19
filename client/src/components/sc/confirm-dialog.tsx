/*
  Nexora Ink confirmation (docs/redesign/01-foundations.md §11.23), built from the
  kit's AlertDialog (shadcn/ui on Base UI, MIT) and TextField.

  The title states the outcome ("Delete this note?"), the description is one
  sentence of consequence, Cancel is focused first and the action carries a verb.
  `confirmWord` turns it into the typed confirmation for the irreversible few
  (sign everyone out, delete an account, end a lecture for everyone): the action
  stays aria-disabled, with the reason read out, until the exact word is typed.
  Prefer Undo (lib/undo.ts) for anything reversible.
*/
import * as React from "react"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/sc/alert-dialog"
import { Button } from "@/components/sc/button"
import { TextField } from "@/components/sc/text-field"
import { typedMatches } from "@/components/sc/overlay-rules"

type ConfirmDialogProps = {
  /** The element that opens it (a Button). Leave out when controlled. */
  trigger?: React.ReactElement
  open?: boolean
  onOpenChange?: (open: boolean) => void
  title: React.ReactNode
  description: React.ReactNode
  /** A verb: "Delete", "Sign everyone out". */
  actionLabel: string
  cancelLabel?: string
  /** "danger" (default) for destructive actions, "primary" otherwise. */
  tone?: "danger" | "primary"
  /** When set, the exact word to type before the action works. */
  confirmWord?: string
  /** Runs the action. A promise keeps the dialog open with the button busy until it settles. */
  onConfirm: () => void | Promise<unknown>
}

function ConfirmDialog({
  trigger,
  open: openProp,
  onOpenChange,
  title,
  description,
  actionLabel,
  cancelLabel = "Cancel",
  tone = "danger",
  confirmWord,
  onConfirm,
}: ConfirmDialogProps) {
  const [openState, setOpenState] = React.useState(false)
  const open = openProp ?? openState
  const [typed, setTyped] = React.useState("")
  const [busy, setBusy] = React.useState(false)
  const setOpen = React.useCallback(
    (v: boolean) => {
      if (!v) {
        setTyped("")
        setBusy(false)
      }
      if (openProp === undefined) setOpenState(v)
      onOpenChange?.(v)
    },
    [openProp, onOpenChange]
  )
  // A controlled dialog closed from outside starts empty next time.
  const [wasOpen, setWasOpen] = React.useState(open)
  if (wasOpen !== open) {
    setWasOpen(open)
    if (!open) {
      setTyped("")
      setBusy(false)
    }
  }
  const reasonId = React.useId()
  const ready = !confirmWord || typedMatches(typed, confirmWord)

  const run = async () => {
    if (!ready || busy) return
    const out = onConfirm()
    if (out && typeof (out as Promise<unknown>).then === "function") {
      setBusy(true)
      try {
        await out
        setOpen(false)
      } finally {
        setBusy(false)
      }
    } else {
      setOpen(false)
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={(v) => setOpen(v)}>
      {trigger && <AlertDialogTrigger render={trigger}>{(trigger.props as { children?: React.ReactNode }).children}</AlertDialogTrigger>}
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        {confirmWord && (
          <form
            data-slot="typed-confirm"
            onSubmit={(e) => {
              e.preventDefault()
              void run()
            }}
          >
            <TextField
              label={
                <>
                  Type <strong data-slot="typed-confirm-word">{confirmWord}</strong> to confirm
                </>
              }
              value={typed}
              onValueChange={setTyped}
              autoComplete="off"
              trimPaste
            />
          </form>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel variant="outline">{cancelLabel}</AlertDialogCancel>
          <Button
            data-slot="alert-dialog-action"
            variant={tone === "danger" ? "danger-solid" : "default"}
            disabled={!ready}
            loading={busy}
            aria-describedby={!ready ? reasonId : undefined}
            onClick={() => void run()}
          >
            {actionLabel}
          </Button>
          {!ready && (
            <span id={reasonId} className="sr-only">
              Type {confirmWord} first.
            </span>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

export { ConfirmDialog }
export type { ConfirmDialogProps }

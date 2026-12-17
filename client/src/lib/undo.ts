/*
  Undo after a reversible action (docs/redesign/01-foundations.md §11.25, D36;
  research/10 §3.4): do the thing at once, then offer "Undo" in a toast for 6 s
  instead of asking first.

    toastUndo('Note deleted', () => restoreNote(id))

  While a toast shows, its undo is also: ⌘Z / Ctrl+Z (newest first, unless a
  field or editor has focus and owns ⌘Z itself), F8 then Enter (Sonner's
  hotkey moves focus to the toasts), and "Undo …" in the ⌘K palette.
*/
import { toast } from 'sonner'
import { registerAction } from '@/voice/actions/registry'
import { TOAST_MS, isUndoChord, ownsUndo } from '@/components/sc/overlay-rules'

type Entry = { id: string | number; label: string; run: () => void; off: () => void }

const live: Entry[] = []

function drop(id: string | number) {
  const i = live.findIndex((e) => e.id === id)
  if (i >= 0) {
    live[i].off()
    live.splice(i, 1)
  }
}

let seq = 0

/** Shows "<label> · Undo" for 6 s. Returns the toast id. */
export function toastUndo(label: string, undo: () => unknown, opts: { actionLabel?: string } = {}): string | number {
  const id = `undo-${++seq}`
  const run = () => {
    if (!live.some((e) => e.id === id)) return
    drop(id)
    toast.dismiss(id)
    void undo()
  }
  const off = registerAction({
    id: `undo.${id}`,
    title: `Undo: ${label}`,
    group: 'Undo',
    icon: 'undo',
    say: { en: [] },
    risk: 'reversible',
    keys: ['Mod+Z'],
    run,
  })
  live.push({ id, label, run, off })
  toast(label, {
    id,
    duration: TOAST_MS.undo,
    action: { label: opts.actionLabel ?? 'Undo', onClick: run },
    onDismiss: () => drop(id),
    onAutoClose: () => drop(id),
  })
  return id
}

/** Runs the newest visible undo. False when there is none. */
export function undoNewest(): boolean {
  const last = live[live.length - 1]
  if (!last) return false
  last.run()
  return true
}

/** The ⌘Z listener the Ink toaster installs while mounted. */
export function onUndoKey(e: KeyboardEvent): void {
  if (!isUndoChord(e) || e.defaultPrevented || live.length === 0) return
  if (ownsUndo(document.activeElement as HTMLElement | null)) return
  e.preventDefault()
  undoNewest()
}

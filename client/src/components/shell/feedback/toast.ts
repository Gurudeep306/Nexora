/*
  The shell's toast API (docs/redesign/02-shell.md §14, D36): toasts only for
  undo and for background events that have no place on the page. Errors are
  shown inline where the control is (components/page/ErrorRow.tsx), never here.
  Built on Sonner (MIT, https://sonner.emilkowal.ski) through the kit's Ink
  toaster (components/sc/sonner.tsx).

    toast.undo('Deleted “Graph notes”', { undo: () => show(id), commit: () => api.delete(…) })
    toast.event('Upload finished', { action: { label: 'Open', onClick: () => navigate(url) } })
    toast.blocked('Guru is switched off for now.')
*/
import { toast as sonner } from 'sonner'
import { toastUndo, type UndoOptions } from '@/lib/undo'
import { TOAST_MS } from '@/components/sc/overlay-rules'

export const ALERTS_TOASTER = 'alerts'

export interface ToastAction {
  label: string
  onClick: () => void
}

export const toast = {
  /** "<label> · Undo" for 6 s; joins the ⌘Z stack. `commit` makes it a deferred action. */
  undo(label: string, opts: UndoOptions & { undo: () => unknown }): string {
    const { undo, ...rest } = opts
    return toastUndo(label, undo, rest)
  },
  /** A background event finished (an upload, a long job). One optional action. */
  event(label: string, opts: { action?: ToastAction; description?: string } = {}): string | number {
    return sonner(label, { duration: TOAST_MS.info, description: opts.description, action: opts.action })
  },
  /** Rare: a global action that cannot run (Guru switched off). */
  blocked(label: string): string | number {
    return sonner(label, { duration: TOAST_MS.info })
  },
  /** A message alert, in its own stack (built in phase 3.11). */
  alert(label: string, opts: { description?: string; action?: ToastAction } = {}): string | number {
    return sonner(label, { toasterId: ALERTS_TOASTER, duration: TOAST_MS.info, description: opts.description, action: opts.action })
  },
  dismiss(id?: string | number) {
    sonner.dismiss(id)
  },
}

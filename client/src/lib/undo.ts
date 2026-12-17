/*
  Undo after a reversible action (docs/redesign/01-foundations.md §11.25,
  02-shell.md §14, D36; research/10 §3.4): do the thing at once, then offer
  "Undo" in a toast for 6 s instead of asking first.

    toastUndo('Note deleted', () => restoreNote(id))
    toastUndo('Deleted “Graph notes”', () => showRow(id), { commit: () => api.delete(`/api/notes/${id}`), route: '/bookmarks' })

  Every undo also joins a stack of the last 20 (lib/undoStack.ts): ⌘Z / Ctrl+Z
  outside fields and editors takes back the newest, going back to the page it
  happened on first; ⇧⌘Z does it again where the action supports it. While its
  toast shows, an undo is also F8 then Enter (Sonner's hotkey) and "Undo …" in
  the ⌘K palette. A deferred action (`commit`) reaches the server only when its
  toast ends without Undo, or when the page is left.
*/
import { createElement } from 'react'
import { toast } from 'sonner'
import { registerAction } from '@/voice/actions/registry'
import { TOAST_MS, isUndoChord, ownsUndo } from '@/components/sc/overlay-rules'
import { createUndoStack, isRedoChord } from '@/lib/undoStack'

const stack = createUndoStack()
const unregister = new Map<string, () => void>()

/* The router tells the stack where we are and how to go somewhere
   (App.tsx binds it), so ⌘Z can return you to the page an action came from. */
let where: () => string = () => (typeof location === 'undefined' ? '' : location.pathname + location.search)
let go: ((to: string) => unknown) | null = null
export function bindUndoNavigation(here: () => string, navigate: (to: string) => unknown) {
  where = here
  go = navigate
}

if (typeof window !== 'undefined') window.addEventListener('pagehide', () => stack.flush())

function off(id: string) {
  unregister.get(id)?.()
  unregister.delete(id)
}

let seq = 0

export interface UndoOptions {
  /** The toast's button text (default "Undo"). */
  actionLabel?: string
  /** The page the action happened on (default: the page you are on). */
  route?: string
  /** Deferred action: the real server call, made when the toast ends without Undo. */
  commit?: () => unknown
  /** Does the action again (⇧⌘Z), where the action supports it. */
  redo?: () => unknown
}

/** Shows "<label> · Undo" for 6 s and adds the action to the undo stack. Returns the toast id. */
export function toastUndo(label: string, undo: () => unknown, opts: UndoOptions = {}): string {
  const id = `undo-${++seq}`
  const run = () => {
    if (!stack.has(id)) return
    off(id)
    toast.dismiss(id)
    stack.undo(id)
  }
  stack.push({ id, label, undo, redo: opts.redo, commit: opts.commit, route: opts.route ?? where() })
  unregister.set(
    id,
    registerAction({
      id: `undo.${id}`,
      title: `Undo: ${label}`,
      group: 'Undo',
      icon: 'undo',
      say: { en: [] },
      risk: 'reversible',
      keys: ['Mod+Z'],
      run,
    }),
  )
  const ended = () => {
    off(id)
    stack.settle(id)
  }
  toast(label, {
    id,
    duration: TOAST_MS.undo,
    // The button names its object for screen readers ("Undo: Deleted “Graph notes”").
    action: { label: createElement('span', { 'aria-label': `${opts.actionLabel ?? 'Undo'}: ${label}` }, opts.actionLabel ?? 'Undo'), onClick: run },
    onDismiss: ended,
    onAutoClose: ended,
  })
  return id
}

/** Takes back the newest action, returning to its page first. False when there is none. */
export function undoNewest(): boolean {
  const e = stack.peek()
  if (!e) return false
  off(e.id)
  toast.dismiss(e.id)
  if (e.route && go && e.route !== where()) go(e.route)
  stack.undo(e.id)
  return true
}

/** Does the newest undone action again. False when there is none. */
export function redoNewest(): boolean {
  const e = stack.redo()
  if (!e) return false
  if (e.route && go && e.route !== where()) go(e.route)
  return true
}

/** The ⌘Z / ⇧⌘Z listener the Ink toaster installs while mounted. */
export function onUndoKey(e: KeyboardEvent): void {
  if (e.defaultPrevented) return
  const redo = isRedoChord(e)
  if (!redo && !isUndoChord(e)) return
  if (ownsUndo(document.activeElement as HTMLElement | null)) return
  if (redo ? !stack.canRedo() : stack.size() === 0) return
  e.preventDefault()
  if (redo) redoNewest()
  else undoNewest()
}

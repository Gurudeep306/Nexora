/*
  The undo stack behind ⌘Z (docs/redesign/02-shell.md §14; Linear's undo,
  https://linear.app/changelog/undo-actions; deferred deletes, research/10
  §3.4). Pure and dependency free (tests/undo-stack.test.js); lib/undo.ts
  wires it to the toasts, the keyboard and the router.

  An entry is one action that can be taken back:
    - `undo` puts things back (shows the hidden row again, calls the restore API);
    - `commit`, for a deferred action, is the real server call: it runs when
      the toast ends without Undo (or the page is left), and never after Undo;
    - `redo`, where the action supports it, does it again (⇧⌘Z);
    - `route`, the address the action happened on: ⌘Z elsewhere goes back
      there first, so you see what came back.
*/

export interface UndoEntry {
  id: string
  label: string
  undo: () => unknown
  redo?: () => unknown
  commit?: () => unknown
  route?: string
}

export const UNDO_LIMIT = 20

export function createUndoStack(limit = UNDO_LIMIT) {
  const entries: UndoEntry[] = []
  const redoable: UndoEntry[] = []
  // Deferred entries whose commit has not run yet.
  const waiting = new Set<string>()

  function commit(e: UndoEntry) {
    if (!waiting.delete(e.id)) return
    void e.commit?.()
  }

  return {
    push(e: UndoEntry) {
      entries.push(e)
      if (e.commit) waiting.add(e.id)
      redoable.length = 0
      // The oldest falls off; a deferred one is saved for real first.
      while (entries.length > limit) {
        const old = entries.shift()!
        commit(old)
      }
    },
    /** The toast ended without Undo: a deferred action is now done for real and can no longer be undone here. */
    settle(id: string) {
      const i = entries.findIndex((e) => e.id === id)
      if (i < 0) return
      const e = entries[i]
      if (e.commit) {
        entries.splice(i, 1)
        commit(e)
      }
    },
    /** Takes back one entry (the newest when no id). Returns it, or null. */
    undo(id?: string): UndoEntry | null {
      const i = id === undefined ? entries.length - 1 : entries.findIndex((e) => e.id === id)
      if (i < 0) return null
      const [e] = entries.splice(i, 1)
      waiting.delete(e.id) // a deferred action never reaches the server
      void e.undo()
      if (e.redo) redoable.push(e)
      return e
    },
    /** Does the newest undone action again, where it supports it. */
    redo(): UndoEntry | null {
      const e = redoable.pop()
      if (!e) return null
      void e.redo?.()
      entries.push({ ...e, commit: undefined })
      return e
    },
    /** Saves every deferred action now (the page is being left). */
    flush() {
      for (const e of [...entries]) if (e.commit && waiting.has(e.id)) {
        entries.splice(entries.indexOf(e), 1)
        commit(e)
      }
    },
    peek(): UndoEntry | null {
      return entries[entries.length - 1] ?? null
    },
    has(id: string): boolean {
      return entries.some((e) => e.id === id)
    },
    size(): number {
      return entries.length
    },
    canRedo(): boolean {
      return redoable.length > 0
    },
  }
}

export type UndoStack = ReturnType<typeof createUndoStack>

/** ⇧⌘Z on a Mac, Ctrl+Shift+Z or Ctrl+Y elsewhere. */
export function isRedoChord(e: { key: string; metaKey: boolean; ctrlKey: boolean; altKey?: boolean; shiftKey?: boolean }): boolean {
  if (e.altKey) return false
  if ((e.key === 'z' || e.key === 'Z') && (e.metaKey || e.ctrlKey) && e.shiftKey) return true
  return (e.key === 'y' || e.key === 'Y') && e.ctrlKey && !e.metaKey && !e.shiftKey
}

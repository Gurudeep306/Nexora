/*
  Nexora Ink: shared rules for the kit's overlays (docs/redesign/01-foundations.md
  §11.22–11.25). Dependency free so tests/ink-kit.test.js can import it.
*/

/** Dialog widths (01 §11.22): sm 440, md 560, lg 720. */
export const DIALOG_WIDTHS = { sm: 440, md: 560, lg: 720 } as const
export type DialogSize = keyof typeof DIALOG_WIDTHS

/** Sheet widths (01 §11.24): sm 400, md 480, lg 640; resizable from 320 to 720. */
export const SHEET_WIDTHS = { sm: 400, md: 480, lg: 640 } as const
export type SheetSize = keyof typeof SHEET_WIDTHS
export const SHEET_MIN = 320
export const SHEET_MAX = 720
export const SHEET_STEP = 16

export function sheetWidthKey(id: string): string {
  return `nexora:sheet-w:${id}`
}

/** Clamp a sheet width to 320–720 and to the window, whole pixels. */
export function clampSheetWidth(w: number, viewport = Infinity): number {
  const max = Math.max(SHEET_MIN, Math.min(SHEET_MAX, viewport - 48))
  if (!Number.isFinite(w)) return SHEET_MIN
  return Math.round(Math.min(max, Math.max(SHEET_MIN, w)))
}

/** A stored width, or null when missing or not a number. */
export function readSheetWidth(raw: string | null | undefined): number | null {
  if (raw == null || raw.trim() === '') return null
  const n = Number(raw)
  return Number.isFinite(n) ? clampSheetWidth(n) : null
}

/** Typed confirmation (01 §11.23): the exact word, ignoring only spaces around it. */
export function typedMatches(input: string, word: string): boolean {
  return word.length > 0 && input.trim() === word
}

/** Toast durations (01 §11.25): undo 6 s, info 4 s, errors stay. */
export const TOAST_MS = { undo: 6000, info: 4000, error: Infinity } as const

/** The drawer's snap points on phones (01 §11.24). */
export const DRAWER_SNAPS = [0.5, 0.92] as const

/** True when a keydown is ⌘↵ on a Mac or Ctrl+↵ elsewhere. */
export function isSubmitChord(e: { key: string; metaKey: boolean; ctrlKey: boolean; altKey?: boolean; shiftKey?: boolean }): boolean {
  return e.key === 'Enter' && (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey
}

/** True when a keydown is ⌘Z / Ctrl+Z (not redo). */
export function isUndoChord(e: { key: string; metaKey: boolean; ctrlKey: boolean; altKey?: boolean; shiftKey?: boolean }): boolean {
  return (e.key === 'z' || e.key === 'Z') && (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey
}

/** True when the focus sits in a place that owns ⌘Z itself (a field or an editor). */
export function ownsUndo(el: { tagName?: string; isContentEditable?: boolean; closest?: (s: string) => unknown } | null): boolean {
  if (!el) return false
  const tag = (el.tagName || '').toUpperCase()
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true
  if (el.isContentEditable) return true
  return Boolean(el.closest?.('.cm-editor, .monaco-editor, [data-owns-undo]'))
}

/** The phone rule the kit uses for bottom sheets: a narrow window and a finger. */
export const PHONE_SHEET_QUERY = '(max-width: 639px) and (pointer: coarse)'
export function phoneSheetNow(): boolean {
  return typeof window !== 'undefined' && (window.matchMedia?.(PHONE_SHEET_QUERY).matches ?? false)
}

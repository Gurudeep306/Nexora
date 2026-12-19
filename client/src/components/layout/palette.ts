/*
  Opening the ⌘K palette (CommandPalette.tsx) from anywhere. Kept apart from
  the palette itself so the page frame can load the palette after the page is
  idle: a request made before then is remembered and honoured on mount.
*/
let mounted = false
let queued = false

export const openCommandPalette = () => {
  if (!mounted) queued = true
  window.dispatchEvent(new Event('nexora:palette'))
}

/** True when someone asked for the palette before it loaded (read while rendering; React may render twice). */
export const paletteQueued = () => queued

/** Called by the palette once it is on screen. */
export function paletteMounted() {
  mounted = true
  queued = false
}

/** A ⌘K (or Ctrl+K) or "/" before the palette has loaded. */
export function queuePalette() {
  if (!mounted) queued = true
}

let queuedQuery: string | null = null
/** Open the palette already searching (?k=<query>, 02-shell.md §21.6), even before it has loaded. */
export function openPaletteWithQuery(q: string) {
  queuedQuery = q
  if (!mounted) queued = true
  window.dispatchEvent(new CustomEvent('nexora:palette', { detail: { q } }))
}
/** The query waiting for the palette, read once when it mounts. */
export function takePaletteQuery(): string | null {
  const q = queuedQuery
  queuedQuery = null
  return q
}
export const paletteIsMounted = () => mounted

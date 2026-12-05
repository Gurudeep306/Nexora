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
export const paletteIsMounted = () => mounted

/**
 * The NexoraGuru mark — "One line".
 *
 * The N and G written by hand in one line of ink on a 32-unit grid, sharing
 * one stem, ending in a vermilion full stop (docs/redesign/00-decisions D3,
 * D4; 06 A1). Ink takes the text colour; the stop is the only colour.
 *
 * Single source of truth for the geometry: the React logo (Logo.tsx), the
 * QR cards and the exported files (scripts/brand/build-brand.mjs, which
 * imports this file directly). Keep it dependency-free.
 */

/** Corner radius of a tile (favicons, app icons). */
export const TILE_R = 7.5

/** The full stop: vermilion, dot only (00-decisions D3, D4). In the DOM use `var(--stop)`. */
export const MARK_STOP = { onLight: '#CE2C1D', onDark: '#F75F4C' } as const

/** App icon tiles: no gradient, glow or text. */
export const MARK_TILE = {
  dark: { tile: '#0D0E12', ink: '#E8E9EC' },
  light: { tile: '#F9FAFB', ink: '#151922' },
} as const

export interface MarkSvgOptions {
  /** Unique prefix for the mask id. */
  id: string
  size?: number
  /** Tile colour (default currentColor, so it follows the text colour). */
  ink?: string
  /** Draw the glyph in this colour instead of cutting it out (for flat exports on a known ground). */
  glyph?: string
  /** ≤ 18 px: the N alone. */
  tiny?: boolean
  /** ≤ 24 px: a heavier cut. */
  small?: boolean
  /** 'bleed' fills the whole square (app icons; the OS rounds it). */
  shape?: 'rounded' | 'bleed'
  /** Extra glyph scale (maskable icons keep it in the safe zone). */
  inset?: number
  title?: string
  /** The full stop's colour (default: vermilion for the ground the strokes sit on). */
  stop?: string
}

/* ═════════════════════════════════════════════════════════════════════
   The mark (2026-11): "One line" — the NG written by hand.

   N and G share one stem. Read as handwriting: the pen writes the N (up,
   then down the diagonal to the foot of the shared stem), lifts, and
   writes the G in one sweep (round the shoulder, down the stem, along the
   foot, up the side, in along the bar). Where the pen stops it leaves a
   vermilion full stop. Ink strokes take the text colour; the full stop is vermilion.
   The same paths drive the writing animation (Logo.tsx, LoadingMark) and
   every exported file (scripts/brand/build-brand.mjs).
   ═════════════════════════════════════════════════════════════════════ */

/** The N: up the left stem, down the diagonal to the foot of the shared stem. */
export const MARK_N = 'M6.6 25.4V6.9L16.1 25.4'
/** The G: from the top terminal round the shoulder, down the shared stem, along the foot, up the side, in along the bar. */
export const MARK_G = 'M26 11.2C25.2 8.4 22.9 6.9 20.2 6.9H16.1V25.4H21.2C24.2 25.4 26 23.5 26 20.7V17.4H21.4'
/** Where the pen stops: the vermilion full stop. */
export const MARK_DOT = [21.4, 17.4] as const
/** Stroke weight by rendered size: small renders get a heavier line. */
export const markWeight = (px?: number) => (px == null ? 3.2 : px <= 20 ? 3.8 : px <= 24 ? 3.5 : 3.2)

/**
 * The stop for strokes of this colour: light strokes sit on a dark ground, dark strokes on a light
 * one. Unknown colours (currentColor, CSS variables) get the light-ground red, which also reads on
 * dark; pass `stop` when the ground is known.
 */
export function stopFor(strokes: string): string {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(strokes.trim())
  if (!m) return MARK_STOP.onLight
  const h = m[1].length === 3 ? m[1].replace(/./g, (c) => c + c) : m[1]
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
  const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b
  return luma > 0.5 ? MARK_STOP.onDark : MARK_STOP.onLight
}

export function markSvg(o: MarkSvgOptions): string {
  const { size, ink = 'currentColor', glyph, tiny = false, small = false, shape = 'rounded', inset, title } = o
  // The stop sits on whatever is under the strokes: the tile when there is one, else the page.
  const stop = o.stop ?? stopFor(glyph ?? ink)
  const dims = size ? ` width="${size}" height="${size}"` : ''
  const sw = tiny ? 3.8 : small ? 3.5 : 3.2
  const head = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"${dims} aria-hidden="true" focusable="false">` + (title ? `<title>${title}</title>` : '')
  const strokes = (color: string) =>
    `<path d="${MARK_N}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="${MARK_G}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<circle cx="${MARK_DOT[0]}" cy="${MARK_DOT[1]}" r="${+(sw * 0.66).toFixed(2)}" fill="${stop}"/>`
  // On a tile (favicons, app icons): the tile in `ink`, the strokes in `glyph`.
  if (glyph) {
    const k = inset ?? (shape === 'bleed' ? 0.72 : 0.78)
    const tr = `translate(16 16) scale(${+k.toFixed(4)}) translate(-16 -16)`
    return `${head}<rect width="32" height="32" rx="${shape === 'bleed' ? 0 : TILE_R}" fill="${ink}"/><g transform="${tr}">${strokes(glyph)}</g></svg>`
  }
  const k = inset ?? 1
  const g = k === 1 ? strokes(ink) : `<g transform="translate(16 16) scale(${+k.toFixed(4)}) translate(-16 -16)">${strokes(ink)}</g>`
  return `${head}${g}</svg>`
}

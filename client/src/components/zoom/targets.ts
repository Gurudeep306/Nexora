/*
  What in a lesson can be enlarged, and how big it opens (docs/redesign/polish/research/reader-zoom.md).

  Every table, code block, display equation, picture and still diagram in the
  reading column opens large. Animations are left out: they have their own
  full-screen control and must stay live. The rules here have no DOM
  dependency beyond `Element.matches`/`closest`, so the tests run them on a
  plain list of cases.
*/

export type ZoomKind = 'table' | 'code' | 'equation' | 'picture' | 'diagram'

/** The blocks, by kind. The first selector that matches names the kind. */
export const ZOOM_KINDS: ReadonlyArray<readonly [ZoomKind, string]> = [
  ['table', '.notes-table, .md-table-wrap, .nr-table > .overflow-x-auto'],
  ['code', '.notes-pre, .md-pre'],
  ['equation', '.nm-display, .md-display'],
  ['picture', 'img'],
  ['diagram', '.nm-embed'],
]

export const ZOOM_SELECTOR = ZOOM_KINDS.map(([, s]) => s).join(', ')

/** Never offered inside these: live animations (their own full screen), controls, and anything opted out. */
export const ZOOM_SKIP = '.nr-figure, .nb-viz, .nxv-slot, .viz, a, button, [role="button"], [data-zoom-skip], .zm-stage'

/** Pictures smaller than this are icons or inline marks, not figures. */
export const MIN_PICTURE = 48

interface MatchLike {
  matches(selector: string): boolean
  closest(selector: string): unknown
  parentElement: MatchLike | null
}

/** The kind of a block, or null when it is not offered (nested in another target, in an animation, a control). */
export function zoomKind(el: MatchLike): ZoomKind | null {
  for (const [kind, sel] of ZOOM_KINDS) {
    if (!el.matches(sel)) continue
    if (el.closest(ZOOM_SKIP)) return null
    // A picture inside a table or a diagram opens with its parent.
    if (el.parentElement?.closest(ZOOM_SELECTOR)) return null
    return kind
  }
  return null
}

/** The name a block is announced by: its own label, a picture's alt text, else its kind. */
export function zoomLabel(kind: ZoomKind, ownLabel: string | null | undefined, alt?: string | null): string {
  const a = (alt ?? '').trim()
  if (kind === 'picture' && a) return a
  const own = (ownLabel ?? '').trim()
  // The tables' own label ("Table, scrolls sideways") describes scrolling, not the content.
  if (own && !/scrolls sideways/i.test(own)) return own
  return { table: 'Table', code: 'Code', equation: 'Equation', picture: 'Picture', diagram: 'Diagram' }[kind]
}

export interface Size {
  w: number
  h: number
}

/** Room kept free around the content when it is fitted to the screen (px). */
export const FIT_PAD = 24
/** The largest zoom the controls reach. */
export const MAX_SCALE = 8
/** One press of + or −. */
export const STEP = 1.25

/** Text (tables, code, equations) never opens smaller than this: below it, it opens readable and is moved by hand. */
export const READABLE = 0.75

/** Text kinds wrap or read at a size; pictures and diagrams are seen whole. */
export function isText(kind: ZoomKind): boolean {
  return kind === 'table' || kind === 'code' || kind === 'equation'
}

/**
 * The scale that fits the content in the stage. Drawn content (text, tables,
 * maths, vector diagrams) may grow up to 2.5× to fill a large screen; a photo
 * opens no larger than its own pixels, so it is never blurred by upscaling.
 */
export function fitScale(content: Size, stage: Size, kind: ZoomKind, natural?: Size): number {
  if (content.w <= 0 || content.h <= 0 || stage.w <= 0 || stage.h <= 0) return 1
  const room = Math.min((stage.w - 2 * FIT_PAD) / content.w, (stage.h - 2 * FIT_PAD) / content.h)
  let cap = 2.5
  if (kind === 'picture' && natural && natural.w > 0) cap = Math.max(1, natural.w / content.w)
  if (isText(kind)) {
    // Fit the whole block when that stays readable; else fit the width (still readable) and let the reader move down.
    const width = (stage.w - 2 * FIT_PAD) / content.w
    return clampScale(Math.min(cap, room >= READABLE ? room : Math.max(READABLE, Math.min(width, 1))))
  }
  return clampScale(Math.min(room, cap))
}

/**
 * The opening view: the content centred where it fits, else from its top
 * (and its start, for text wider than the screen), so reading begins at the
 * beginning.
 */
export function fitView(content: Size, stage: Size, kind: ZoomKind, natural?: Size): { k: number; x: number; y: number } {
  const k = fitScale(content, stage, kind, natural)
  const w = content.w * k
  const h = content.h * k
  const x = w <= stage.w - 2 * FIT_PAD ? (stage.w - w) / 2 : FIT_PAD
  const y = h <= stage.h - 2 * FIT_PAD ? (stage.h - h) / 2 : FIT_PAD
  return { k, x, y }
}

/**
 * The width a table is laid out at in the viewer: as wide as the screen allows
 * so its cells wrap less than in the column, never narrower than on the page,
 * never wider than its longest lines need.
 */
export function tableWidth(onPage: number, maxContent: number, stageWidth: number): number {
  return Math.round(Math.max(onPage, Math.min(maxContent, stageWidth - 2 * FIT_PAD)))
}

export function clampScale(k: number): number {
  if (!Number.isFinite(k) || k <= 0) return 1
  return Math.min(MAX_SCALE, Math.max(0.1, k))
}

/** The smallest scale: well under the opening view, so even a long block can be seen whole. */
export function minScale(fit: number): number {
  return Math.min(fit, 1) / 4
}

/** "125%" for the toolbar. */
export function percent(k: number): string {
  return `${Math.round(k * 100)}%`
}

/** What a key does in the viewer (the buttons do the same, for one pointer and no keyboard). */
export type ZoomKey = { zoom: number } | { pan: [number, number] } | 'fit' | null

/** + and = zoom in, − zooms out, 0 fits, the arrows pan by a step (Shift: further). */
export function zoomKey(key: string, shift = false): ZoomKey {
  const d = shift ? 240 : 80
  switch (key) {
    case '+':
    case '=':
      return { zoom: STEP }
    case '-':
    case '_':
      return { zoom: 1 / STEP }
    case '0':
      return 'fit'
    case 'ArrowLeft':
      return { pan: [d, 0] }
    case 'ArrowRight':
      return { pan: [-d, 0] }
    case 'ArrowUp':
      return { pan: [0, d] }
    case 'ArrowDown':
      return { pan: [0, -d] }
  }
  return null
}

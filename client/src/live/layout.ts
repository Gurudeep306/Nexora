/*
  The room stage's layout maths (docs/redesign/05-social-live-ai.md §16),
  pure so it is tested (tests/live-layout.test.js): where the shared screens,
  the people's tiles, the floating self view and the pager go, for any count
  and stage size.

  The grid table and `selectGridLayout` are ported from LiveKit's
  components-js (packages/core/src/helper/grid-layouts.ts,
  https://github.com/livekit/components-js), Copyright 2023 LiveKit, Inc.,
  licensed under the Apache License, Version 2.0
  (http://www.apache.org/licenses/LICENSE-2.0). Changes: the logger call is
  dropped, and the rest of this file (pages, filmstrip, rectangles) is ours.
  The notice is also in client/THIRD_PARTY.md.
*/

/* ── LiveKit's grid table (Apache-2.0, see above) ── */

export type GridLayoutDefinition = {
  /** Column count of the grid layout. */
  columns: number
  /** Row count of the grid layout. */
  rows: number
  /** Minimum grid container width required to use this layout; below it a layout with fewer tiles is chosen. */
  minWidth?: number
  /** Minimum grid container height required to use this layout. */
  minHeight?: number
  /** For which orientation the layout definition applies (both when unset). */
  orientation?: 'landscape' | 'portrait'
}

export type GridLayoutInfo = {
  /** `<columns>x<rows>`. */
  name: string
  columns: number
  rows: number
  /** Maximum tiles that fit into this layout. */
  maxTiles: number
  minWidth: number
  minHeight: number
  orientation?: 'landscape' | 'portrait'
}

export const GRID_LAYOUTS: GridLayoutDefinition[] = [
  { columns: 1, rows: 1 },
  { columns: 1, rows: 2, orientation: 'portrait' },
  { columns: 2, rows: 1, orientation: 'landscape' },
  { columns: 2, rows: 2, minWidth: 560 },
  { columns: 3, rows: 3, minWidth: 700 },
  { columns: 4, rows: 4, minWidth: 960 },
  { columns: 5, rows: 5, minWidth: 1100 },
]

export function selectGridLayout(layoutDefinitions: GridLayoutDefinition[], participantCount: number, width: number, height: number): GridLayoutInfo {
  if (layoutDefinitions.length < 1) throw new Error('At least one grid layout definition must be provided.')
  const layouts = expandAndSortLayoutDefinitions(layoutDefinitions)
  if (width <= 0 || height <= 0) return layouts[0]
  // Find the best layout to fit all participants.
  let currentLayoutIndex = 0
  const containerOrientation = width / height > 1 ? 'landscape' : 'portrait'
  let layout = layouts.find((layout_, index, allLayouts) => {
    currentLayoutIndex = index
    const isBiggerLayoutAvailable =
      allLayouts.findIndex((l, i) => {
        const fitsOrientation = !l.orientation || l.orientation === containerOrientation
        const layoutIsBiggerThanCurrent = i > index
        const layoutFitsSameAmountOfParticipants = l.maxTiles === layout_.maxTiles
        return layoutIsBiggerThanCurrent && layoutFitsSameAmountOfParticipants && fitsOrientation
      }) !== -1
    return layout_.maxTiles >= participantCount && !isBiggerLayoutAvailable
  })
  if (layout === undefined) {
    layout = layouts[layouts.length - 1]
    if (!layout) throw new Error('No layout or fallback layout found.')
  }
  // If the layout does not fit the screen, try the next smaller one.
  if (width < layout.minWidth || height < layout.minHeight) {
    if (currentLayoutIndex > 0) {
      const smallerLayout = layouts[currentLayoutIndex - 1]
      layout = selectGridLayout(layouts.slice(0, currentLayoutIndex), smallerLayout.maxTiles, width, height)
    }
  }
  return layout
}

export function expandAndSortLayoutDefinitions(layouts: GridLayoutDefinition[]): GridLayoutInfo[] {
  return [...layouts]
    .map((layout) => ({
      name: `${layout.columns}x${layout.rows}`,
      columns: layout.columns,
      rows: layout.rows,
      maxTiles: layout.columns * layout.rows,
      minWidth: layout.minWidth ?? 0,
      minHeight: layout.minHeight ?? 0,
      orientation: layout.orientation,
    }))
    .sort((a, b) => {
      if (a.maxTiles !== b.maxTiles) return a.maxTiles - b.maxTiles
      if (a.minWidth !== 0 || b.minWidth !== 0) return a.minWidth - b.minWidth
      if (a.minHeight !== 0 || b.minHeight !== 0) return a.minHeight - b.minHeight
      return 0
    })
}

/* ── The stage (ours) ── */

export type Rect = { x: number; y: number; w: number; h: number }

/** A phone-sized stage: smaller padding, at most 4 tiles a page (2×2), a small self view. */
export const PHONE_MAX_WIDTH = 640
export const STAGE_PADDING = 12
export const STAGE_PADDING_PHONE = 8
export const TILE_GAP = 8
/** Room under the grid for ‹ › and the page dots when there is more than one page. */
export const PAGER_HEIGHT = 32
export const SELF_VIEW_WIDTH = 200
export const SELF_VIEW_WIDTH_ALONE = 240
export const SELF_VIEW_WIDTH_PHONE = 112
export const FILMSTRIP_MIN = 160
export const FILMSTRIP_MAX = 220
const PHONE_LAYOUTS = GRID_LAYOUTS.filter((l) => l.columns * l.rows <= 4)

export interface StageInput {
  /** Other people's tiles (your own is the floating self view). */
  count: number
  width: number
  height: number
  /** Shares on the stage (screens, the board, a pinned tile): 0, 1 or 2. */
  presenting?: number
  /** Which page of tiles (0-based); clamped. */
  page?: number
  /** Self view shape (width / height). */
  selfAspect?: number
}

export interface StageLayout {
  mode: 'alone' | 'grid' | 'presenting'
  padding: number
  gap: number
  /** The people grid (mode grid). */
  grid: { name: string; columns: number; rows: number; pageSize: number; pages: number; page: number } | null
  /** Tiles on this page (grid) or the visible filmstrip tiles (presenting), in order. */
  tiles: Rect[]
  /** Index of the first person on this page. */
  first: number
  /** One area per share (presenting). Each share then fits its own aspect inside (see `fit`). */
  presentation: Rect[]
  filmstrip: { side: 'right' | 'below'; rect: Rect; visible: number; scrolls: boolean } | null
  /** Floating self view (draggable in the page; this is its starting corner, bottom right). */
  self: Rect
  /** The invite card in the middle when you are alone. */
  invite: Rect | null
  /** Under the grid when there is more than one page. */
  pager: Rect | null
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))

/** Rows of cells filling `area`: `n` tiles in up to `columns` columns; a short last row is centred. */
function cells(n: number, columns: number, area: Rect, gap: number): Rect[] {
  if (n <= 0) return []
  const cols = Math.min(columns, n)
  const rows = Math.ceil(n / cols)
  const w = (area.w - gap * (cols - 1)) / cols
  const h = (area.h - gap * (rows - 1)) / rows
  const out: Rect[] = []
  for (let r = 0; r < rows; r++) {
    const inRow = r === rows - 1 ? n - cols * (rows - 1) : cols
    const offset = ((cols - inRow) * (w + gap)) / 2
    for (let c = 0; c < inRow; c++) out.push({ x: area.x + offset + c * (w + gap), y: area.y + r * (h + gap), w, h })
  }
  return out
}

/** Where everything goes on the stage. */
export function selectLayout({ count, width, height, presenting = 0, page = 0, selfAspect = 16 / 9 }: StageInput): StageLayout {
  const phone = width < PHONE_MAX_WIDTH
  const padding = phone ? STAGE_PADDING_PHONE : STAGE_PADDING
  const gap = TILE_GAP
  const inner: Rect = { x: padding, y: padding, w: Math.max(0, width - 2 * padding), h: Math.max(0, height - 2 * padding) }
  const n = Math.max(0, Math.floor(count))
  const shares = clamp(Math.floor(presenting), 0, 2)
  const alone = n === 0 && shares === 0
  const selfW = Math.min(inner.w / 2, phone ? SELF_VIEW_WIDTH_PHONE : alone ? SELF_VIEW_WIDTH_ALONE : SELF_VIEW_WIDTH)
  const selfH = selfW / selfAspect
  const self: Rect = { x: inner.x + inner.w - selfW, y: inner.y + inner.h - selfH, w: selfW, h: selfH }
  const base = { padding, gap, self, first: 0 }

  if (alone) {
    const w = Math.min(inner.w, 420)
    const h = Math.min(inner.h, 220)
    return { ...base, mode: 'alone', grid: null, tiles: [], presentation: [], filmstrip: null, invite: { x: inner.x + (inner.w - w) / 2, y: inner.y + (inner.h - h) / 2, w, h }, pager: null }
  }

  if (shares > 0) {
    const landscape = width >= height
    let area = inner
    let filmstrip: StageLayout['filmstrip'] = null
    let tiles: Rect[] = []
    if (n > 0) {
      if (landscape) {
        const fw = clamp(Math.round(inner.w * 0.16), FILMSTRIP_MIN, FILMSTRIP_MAX)
        const rect: Rect = { x: inner.x + inner.w - fw, y: inner.y, w: fw, h: inner.h }
        const th = fw * (9 / 16)
        const visible = Math.max(1, Math.min(n, Math.floor((rect.h + gap) / (th + gap))))
        tiles = Array.from({ length: visible }, (_, i) => ({ x: rect.x, y: rect.y + i * (th + gap), w: fw, h: th }))
        filmstrip = { side: 'right', rect, visible, scrolls: visible < n }
        area = { ...inner, w: inner.w - fw - gap }
      } else {
        const fh = clamp(Math.round(inner.h * 0.2), 90, 160)
        const rect: Rect = { x: inner.x, y: inner.y + inner.h - fh, w: inner.w, h: fh }
        const tw = fh * (16 / 9)
        const visible = Math.max(1, Math.min(n, Math.floor((rect.w + gap) / (tw + gap))))
        const w = Math.min(tw, rect.w)
        tiles = Array.from({ length: visible }, (_, i) => ({ x: rect.x + i * (w + gap), y: rect.y, w, h: fh }))
        filmstrip = { side: 'below', rect, visible, scrolls: visible < n }
        area = { ...inner, h: inner.h - fh - gap }
      }
    }
    // Two shares: side by side on a wide stage, one above the other on a tall one.
    const wide = area.w >= area.h
    const presentation =
      shares === 1
        ? [area]
        : wide
          ? [{ ...area, w: (area.w - gap) / 2 }, { ...area, x: area.x + (area.w + gap) / 2, w: (area.w - gap) / 2 }]
          : [{ ...area, h: (area.h - gap) / 2 }, { ...area, y: area.y + (area.h + gap) / 2, h: (area.h - gap) / 2 }]
    return { ...base, mode: 'presenting', grid: null, tiles, presentation, filmstrip, invite: null, pager: null }
  }

  // The grid: LiveKit's table picks the size; too narrow for the count → fewer tiles a page.
  const table = phone ? PHONE_LAYOUTS : GRID_LAYOUTS
  let layout = selectGridLayout(table, n, inner.w, inner.h)
  let pages = Math.ceil(n / layout.maxTiles)
  if (pages > 1) layout = selectGridLayout(table, n, inner.w, inner.h - PAGER_HEIGHT)
  pages = Math.ceil(n / layout.maxTiles)
  const p = clamp(Math.floor(page), 0, pages - 1)
  const onPage = Math.min(layout.maxTiles, n - p * layout.maxTiles)
  const area: Rect = pages > 1 ? { ...inner, h: inner.h - PAGER_HEIGHT } : inner
  const tiles = cells(onPage, layout.columns, area, gap)
  return {
    ...base,
    mode: 'grid',
    first: p * layout.maxTiles,
    grid: { name: layout.name, columns: layout.columns, rows: layout.rows, pageSize: layout.maxTiles, pages, page: p },
    tiles,
    presentation: [],
    filmstrip: null,
    invite: null,
    pager: pages > 1 ? { x: inner.x, y: inner.y + inner.h - PAGER_HEIGHT, w: inner.w, h: PAGER_HEIGHT } : null,
  }
}

/**
 * The biggest tiles of one shape for `n` items in a box (the stage's older
 * `fit`, moved here): columns, and each tile's width and height.
 */
export function fit(n: number, w: number, h: number, aspect: number, gap = 10) {
  let best = { cols: 1, tw: 0, th: 0 }
  for (let cols = 1; cols <= n; cols++) {
    const rows = Math.ceil(n / cols)
    let tw = (w - gap * (cols - 1)) / cols
    let th = tw / aspect
    if (th * rows + gap * (rows - 1) > h) {
      th = (h - gap * (rows - 1)) / rows
      tw = th * aspect
    }
    if (tw > best.tw) best = { cols, tw: Math.floor(tw), th: Math.floor(th) }
  }
  return best
}

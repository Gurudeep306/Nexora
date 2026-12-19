import { useSyncExternalStore } from 'react'

export interface DockItem {
  id: string
  label: string
  /** OKLCH hue of the icon tile. */
  hue: number
  /** Chroma of the tile; low for utility items such as Settings. */
  chroma?: number
  to?: string
  /** Served by Express, not a client route. */
  external?: boolean
  action?: 'search'
  /** Only staff and admins see it. */
  staffOnly?: boolean
}

// GATE (past papers, mocks, review) has its own icon; lessons are in Courses.
// Retired (v9, owner's ask "no repeated icons", 2026-12): Search (the top bar's
// search and ⌘K), Messages (a section of Community, and the top bar's quick chat)
// and GATE PYQs (the first section of GATE). They stay known only so old Docks
// can be read; they are never shown or offered.
export const RETIRED_DOCK_IDS = new Set(['search', 'messages', 'pyqs'])
const ALL_DOCK_ITEMS: DockItem[] = [
  { id: 'hub', label: 'Home', hue: 255, to: '/hub' },
  { id: 'problems', label: 'Problems', hue: 25, to: '/problems' },
  { id: 'contests', label: 'Contests', hue: 78, to: '/contests' },
  { id: 'nexus', label: 'Ranks', hue: 295, to: '/courses?view=ranks' },
  { id: 'learn', label: 'Courses', hue: 150, to: '/courses' },
  { id: 'gate', label: 'GATE', hue: 340, to: '/gate' },
  { id: 'engineering', label: 'How Software Works', hue: 195, to: '/engineering' },
  { id: 'pyqs', label: 'GATE PYQs', hue: 355, to: '/gate/pyqs' },
  { id: 'analytics', label: 'Analytics', hue: 210, to: '/analytics' },
  { id: 'social', label: 'Social', hue: 185, to: '/social' },
  { id: 'live', label: 'Live', hue: 20, to: '/live' },
  { id: 'messages', label: 'Messages', hue: 200, to: '/social?tab=messages' },
  { id: 'explore', label: 'Explore', hue: 160, to: '/explore' },
  { id: 'workshop', label: 'Workshop', hue: 50, to: '/workshop' },
  { id: 'achievements', label: 'Achievements', hue: 95, to: '/achievements' },
  { id: 'submissions', label: 'Submissions', hue: 270, to: '/submissions' },
  { id: 'bookmarks', label: 'Bookmarks', hue: 12, to: '/bookmarks' },
  { id: 'profile', label: 'Profile', hue: 235, to: '/profile' },
  { id: 'look', label: 'Appearance', hue: 310, to: '/theme' },
  { id: 'settings', label: 'Settings', hue: 260, chroma: 0.02, to: '/settings' },
  { id: 'search', label: 'Search', hue: 260, chroma: 0.02, action: 'search' },
]

export const DOCK_ITEMS: DockItem[] = ALL_DOCK_ITEMS.filter((i) => !RETIRED_DOCK_IDS.has(i.id))

export const DOCK_BY_ID = new Map(DOCK_ITEMS.map((i) => [i.id, i]))
/** Every id an old Dock may hold, retired ones included (for reading saved settings only). */
const KNOWN_IDS = new Set(ALL_DOCK_ITEMS.map((i) => i.id))

export const MAX_PINNED = 14

export interface DockPrefs {
  /**
   * 2 = mono default; 3 = Messages folded into Social; 4 = GATE folded into Lessons;
   * 5 = the shorter default pin list (an untouched old default moves to it);
   * 6 = magnification on and Recents (the premium Dock, 2026-12);
   * 7 = GATE back in the default; 8 = GATE PYQs beside GATE.
   */
  v?: 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9
  pinned: string[]
  magnify: boolean
  /** Show the last places you visited that aren't pinned, after the divider. */
  recents: boolean
  iconStyle: 'colour' | 'mono'
  autoHide: boolean
  position: DockPosition
  size: DockSize
  labels: 'hover' | 'always'
  surface: DockSurface
}

export type DockPosition = 'bottom' | 'left' | 'right'
export type DockSize = 'small' | 'medium' | 'large'
export type DockSurface = 'paper' | 'tinted' | 'ink'
export const DOCK_POSITIONS: { id: DockPosition; label: string }[] = [
  { id: 'bottom', label: 'Bottom' },
  { id: 'left', label: 'Left' },
  { id: 'right', label: 'Right' },
]
export const DOCK_SIZES: { id: DockSize; label: string; base: number; peak: number }[] = [
  { id: 'small', label: 'Small', base: 38, peak: 58 },
  { id: 'medium', label: 'Medium', base: 46, peak: 72 },
  { id: 'large', label: 'Large', base: 54, peak: 82 },
]
export const DOCK_SURFACES: { id: DockSurface; label: string }[] = [
  { id: 'paper', label: 'Paper' },
  { id: 'tinted', label: 'Tinted' },
  { id: 'ink', label: 'Ink' },
]

export const DEFAULT_DOCK: DockPrefs = {
  // A short, calm default; everything else is one click away in the Dock's "…" menu.
  // Nexora Engineering is pinned for new members (docs/engineering/BLUEPRINT.md §6,
  // decision 8); a Dock someone already has keeps its pins and finds it in "…".
  pinned: ['hub', 'learn', 'engineering', 'gate', 'problems', 'contests', 'social'],
  // Magnification as in Magic UI / Motion Primitives docks (owner's pick, 2026-12).
  magnify: true,
  recents: true,
  iconStyle: 'mono',
  autoHide: false,
  position: 'bottom',
  size: 'small',
  labels: 'hover',
  surface: 'paper',
}

export const DOCK_FOCUS_PREFIXES = ['/solve', '/courses/dsa', '/gate/cbt']

export function isDockFocusRoute(pathname: string): boolean {
  // A written lesson (/courses/<subject>/<lesson>, not a skill) reads without the Dock.
  if (/^\/courses\/(?!dsa\/)[^/]+\/(?!skill(\/|$))[^/_][^/]*\/?$/.test(pathname)) return true
  // An Engineering lesson and its staff preview read without the Dock too.
  if (/^\/engineering\/[0-9]{2}-[0-9]{2}-[a-z0-9-]+\/?$/.test(pathname) || /^\/engineering-preview\/?$/.test(pathname) || /^\/engineering-studio\/(course|fixture|broken)\/[^/]+\/?$/.test(pathname)) return true
  return DOCK_FOCUS_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`))
}

const KEY = 'nexora:dock'

/** The default pins before v5. A Dock still holding exactly these was never customised. */
const OLD_DEFAULT_PINS = ['hub', 'problems', 'contests', 'nexus', 'learn', 'analytics', 'social', 'live', 'submissions', 'bookmarks', 'explore', 'search']
/** The default pins of v5 and v6 (before GATE came back to the Dock). */
const V6_DEFAULT_PINS = ['hub', 'learn', 'problems', 'nexus', 'contests', 'social', 'search']
const sameSet = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x))

export function sanitizeDock(raw: unknown): DockPrefs {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Partial<DockPrefs>
  const v = typeof r.v === 'number' ? r.v : 1
  let pinned = Array.isArray(r.pinned)
    ? [...new Set(r.pinned.filter((id): id is string => typeof id === 'string' && KNOWN_IDS.has(id)))].slice(0, MAX_PINNED)
    : DEFAULT_DOCK.pinned
  if (v < 3) pinned = pinned.filter((id) => id !== 'messages')
  if (v < 4) pinned = pinned.filter((id) => id !== 'gate')
  if (v < 5 && sameSet(pinned, OLD_DEFAULT_PINS)) pinned = DEFAULT_DOCK.pinned
  // v7: the Nexus tree became the Courses map; an untouched Dock gets the new
  // default, with GATE (past papers, mocks) pinned. A customised Dock keeps its pins.
  if (v < 7 && sameSet(pinned, V6_DEFAULT_PINS)) pinned = DEFAULT_DOCK.pinned
  // v8: GATE past questions got their own place (owner's ask, 2026-12). A Dock
  // that pins GATE gets it beside GATE once; a removal after that is kept.
  if (v < 8 && pinned.includes('gate') && !pinned.includes('pyqs') && pinned.length < MAX_PINNED) {
    const i = pinned.indexOf('gate')
    pinned = [...pinned.slice(0, i + 1), 'pyqs', ...pinned.slice(i + 1)]
  }
  // v9: no repeated icons (owner's ask, 2026-12). GATE PYQs fold into GATE (its
  // first section), and Search and Messages leave the Dock (the top bar has both).
  if (pinned.includes('pyqs')) pinned = pinned.includes('gate') ? pinned.filter((id) => id !== 'pyqs') : pinned.map((id) => (id === 'pyqs' ? 'gate' : id))
  pinned = pinned.filter((id) => !RETIRED_DOCK_IDS.has(id))
  return {
    v: 9,
    pinned: pinned.length ? pinned : DEFAULT_DOCK.pinned,
    // Before v6 magnification was off by default; the premium Dock turns it on once.
    magnify: v < 6 ? true : typeof r.magnify === 'boolean' ? r.magnify : DEFAULT_DOCK.magnify,
    recents: typeof r.recents === 'boolean' ? r.recents : DEFAULT_DOCK.recents,
    iconStyle: v >= 2 && r.iconStyle === 'colour' ? 'colour' : 'mono',
    autoHide: typeof r.autoHide === 'boolean' ? r.autoHide : DEFAULT_DOCK.autoHide,
    position: DOCK_POSITIONS.some((x) => x.id === r.position) ? (r.position as DockPosition) : DEFAULT_DOCK.position,
    size: DOCK_SIZES.some((x) => x.id === r.size) ? (r.size as DockSize) : DEFAULT_DOCK.size,
    labels: r.labels === 'always' ? 'always' : 'hover',
    surface: DOCK_SURFACES.some((x) => x.id === r.surface) ? (r.surface as DockSurface) : DEFAULT_DOCK.surface,
  }
}

function read(): DockPrefs {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? sanitizeDock(JSON.parse(raw)) : DEFAULT_DOCK
  } catch {
    return DEFAULT_DOCK
  }
}

let state: DockPrefs = typeof window === 'undefined' ? DEFAULT_DOCK : read()
const listeners = new Set<() => void>()

export function setDock(patch: Partial<DockPrefs>) {
  state = sanitizeDock({ ...state, ...patch })
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* the in-memory arrangement still applies */
  }
  listeners.forEach((l) => l())
}

export function getDock(): DockPrefs {
  return state
}

export function useDock(): DockPrefs {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => state,
    () => DEFAULT_DOCK,
  )
}

export function tileColor(item: DockItem): string {
  const l = item.hue >= 60 && item.hue <= 110 ? 'calc(var(--dock-l) + 0.05)' : 'var(--dock-l)'
  return `oklch(${l} ${item.chroma ?? 0.16} ${item.hue})`
}

/* Recents: the places from the Dock's list you opened lately, newest first. */
const RECENT_KEY = 'nexora:dock-recent'
export function readRecent(): string[] {
  try {
    const r = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]')
    return Array.isArray(r) ? r.filter((id): id is string => typeof id === 'string' && DOCK_BY_ID.has(id)).slice(0, 6) : []
  } catch {
    return []
  }
}
export function noteRecent(id: string): string[] {
  const next = [id, ...readRecent().filter((x) => x !== id)].slice(0, 6)
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(next))
  } catch {
    /* private mode */
  }
  return next
}

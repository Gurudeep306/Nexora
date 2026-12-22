/*
  Shell state, one store (docs/redesign/02-shell.md §1.5), a useSyncExternalStore
  store like components/layout/dockStore.ts, in two parts:

    device   localStorage 'nexora:shell'  sidebar mode and width, folds, the right panel
    account  settings key 'ui_shell'      pins, single-letter keys, the level line, do not disturb
                                          (ShellSync.tsx loads and saves it; the server checks
                                          its shape, src/ui-shell.js)

  Recents stay per device: 'nexora:shell-recent', the last 10 addresses visited
  that are not one of the eight areas or a pin. Every storage call is in try/catch.
*/
import { useSyncExternalStore } from 'react'
import { HIDEABLE_AREAS, PLACES, STAFF_ITEMS, areaOf, type AreaId } from './nav.ts'
import { forgetNames } from './pageNames.ts'

export type SidebarMode = 'expanded' | 'rail' | 'hidden'
export type RightPanel = 'ask' | 'inbox' | 'chat'

export interface ShellDevice {
  /** null until the person chooses: expanded on desktop, rail on tablet (§3). */
  sidebar: SidebarMode | null
  /** The narrow state ⌘\ and [ return to from expanded (rail unless you chose hidden). */
  sidebarNarrow: 'rail' | 'hidden'
  sidebarWidth: number
  shortcutsOpen: boolean
  staffOpen: boolean
  /** An area's pages folded open (true) or shut (false) by hand; unset follows "open where you are". */
  areasOpen: Partial<Record<AreaId, boolean>>
  rightPanel: RightPanel | null
  rightWidth: number
  askMode: 'dock' | 'float'
}

export interface Pin {
  /** The address with its query (/gate/pyqs?subject=os). */
  to: string
  /** The page title at pin time. */
  title: string
}

export interface ShellAccount {
  pins: Pin[]
  singleKeys: boolean
  showLevel: boolean
  dnd: boolean
  /** Areas the person took out of the sidebar (Customize sidebar); they wait under "More". */
  hiddenAreas: AreaId[]
  /** How news shows on an area: the number, or a quiet dot (Linear). */
  badges: 'count' | 'dot'
  /** The study card at the top of the sidebar. */
  showToday: boolean
  /** The Dock's pins were carried over once (migrateDock.ts); never again. */
  dockMigrated: boolean
}

export const SIDEBAR_MIN = 200
export const SIDEBAR_MAX = 320
export const SIDEBAR_DEFAULT = 248
export const RIGHT_MIN = 360
export const RIGHT_MAX = 560
export const RIGHT_DEFAULT = 400
export const MAX_PINS = 7
export const MAX_RECENT = 10
export const PIN_TITLE_MAX = 80
export const PIN_TO_MAX = 300

export const DEVICE_KEY = 'nexora:shell'
export const RECENT_KEY = 'nexora:shell-recent'
export const ACCOUNT_SETTING = 'ui_shell'

export const DEFAULT_DEVICE: ShellDevice = {
  sidebar: null,
  sidebarNarrow: 'rail',
  sidebarWidth: SIDEBAR_DEFAULT,
  shortcutsOpen: true,
  // Staff tools start folded (the premium polish: the member's own places come first); the choice is kept per device.
  staffOpen: false,
  areasOpen: {},
  rightPanel: null,
  rightWidth: RIGHT_DEFAULT,
  askMode: 'dock',
}

export const DEFAULT_ACCOUNT: ShellAccount = { pins: [], singleKeys: true, showLevel: true, dnd: false, hiddenAreas: [], badges: 'count', showToday: true, dockMigrated: false }

const obj = (raw: unknown): Record<string, unknown> => (raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {})
const bool = (v: unknown, d: boolean) => (typeof v === 'boolean' ? v : d)
const clampInt = (v: unknown, lo: number, hi: number, d: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.round(Math.min(hi, Math.max(lo, v))) : d)

export function sanitizeDevice(raw: unknown): ShellDevice {
  const r = obj(raw)
  return {
    sidebar: r.sidebar === 'expanded' || r.sidebar === 'rail' || r.sidebar === 'hidden' ? r.sidebar : null,
    sidebarNarrow: r.sidebarNarrow === 'hidden' ? 'hidden' : 'rail',
    sidebarWidth: clampInt(r.sidebarWidth, SIDEBAR_MIN, SIDEBAR_MAX, SIDEBAR_DEFAULT),
    shortcutsOpen: bool(r.shortcutsOpen, true),
    staffOpen: bool(r.staffOpen, false),
    areasOpen: sanitizeAreasOpen(r.areasOpen),
    rightPanel: r.rightPanel === 'ask' || r.rightPanel === 'inbox' || r.rightPanel === 'chat' ? r.rightPanel : null,
    rightWidth: clampInt(r.rightWidth, RIGHT_MIN, RIGHT_MAX, RIGHT_DEFAULT),
    askMode: r.askMode === 'float' ? 'float' : 'dock',
  }
}

function sanitizeAreasOpen(raw: unknown): Partial<Record<AreaId, boolean>> {
  const r = obj(raw)
  const out: Partial<Record<AreaId, boolean>> = {}
  for (const id of ['home', ...HIDEABLE_AREAS] as AreaId[]) if (typeof r[id] === 'boolean') out[id] = r[id] as boolean
  return out
}

/** Known hideable areas, once each, in sidebar order. */
export function sanitizeHiddenAreas(raw: unknown): AreaId[] {
  if (!Array.isArray(raw)) return []
  return HIDEABLE_AREAS.filter((id) => raw.includes(id))
}

/** A same-site address: starts with one "/", no scheme, no line breaks. */
export function isSiteAddress(to: unknown): to is string {
  return typeof to === 'string' && to.length > 0 && to.length <= PIN_TO_MAX && /^\/(?!\/)/.test(to) && !/[\s\\]/.test(to)
}

export function sanitizePins(raw: unknown): Pin[] {
  if (!Array.isArray(raw)) return []
  const seen = new Set<string>()
  const out: Pin[] = []
  for (const p of raw) {
    const r = obj(p)
    const to = r.to
    if (!isSiteAddress(to) || seen.has(to)) continue
    seen.add(to)
    const title = typeof r.title === 'string' && r.title.trim() ? r.title.trim().slice(0, PIN_TITLE_MAX) : to
    out.push({ to, title })
    if (out.length >= MAX_PINS) break
  }
  return out
}

/** The same rules as the server's src/ui-shell.js (tests/shell-migrate.test.js keeps them equal). */
export function sanitizeAccount(raw: unknown): ShellAccount {
  const r = obj(raw)
  return {
    pins: sanitizePins(r.pins),
    singleKeys: bool(r.singleKeys, true),
    showLevel: bool(r.showLevel, true),
    dnd: bool(r.dnd, false),
    hiddenAreas: sanitizeHiddenAreas(r.hiddenAreas),
    badges: r.badges === 'dot' ? 'dot' : 'count',
    showToday: bool(r.showToday, true),
    dockMigrated: bool(r.dockMigrated, false),
  }
}

/* ── storage ─────────────────────────────────────────────────────────────── */

function readJson(key: string): unknown {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}
function writeJson(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* storage full or blocked: the in-memory state still applies */
  }
}

export interface ShellState {
  device: ShellDevice
  account: ShellAccount
}

const hasWindow = typeof window !== 'undefined' && typeof localStorage !== 'undefined'
let state: ShellState = { device: hasWindow ? sanitizeDevice(readJson(DEVICE_KEY)) : DEFAULT_DEVICE, account: DEFAULT_ACCOUNT }
const SERVER_STATE: ShellState = { device: DEFAULT_DEVICE, account: DEFAULT_ACCOUNT }
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

export function getShell(): ShellState {
  return state
}

export function useShell(): ShellState {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => state,
    () => SERVER_STATE,
  )
}

export function setDevice(patch: Partial<ShellDevice>) {
  state = { ...state, device: sanitizeDevice({ ...state.device, ...patch }) }
  if (hasWindow) writeJson(DEVICE_KEY, state.device)
  emit()
}

/** Changes the account part; ShellSync saves it to the server. */
export function setAccount(patch: Partial<ShellAccount>) {
  state = { ...state, account: sanitizeAccount({ ...state.account, ...patch }) }
  emit()
}

/** Replaces the account part as loaded from the server (or reset on sign-out). */
export function loadAccount(account: ShellAccount) {
  state = { ...state, account: sanitizeAccount(account) }
  emit()
}

/* ── pins ────────────────────────────────────────────────────────────────── */

export function addPin(list: Pin[], pin: Pin): Pin[] {
  if (!isSiteAddress(pin.to) || list.some((p) => p.to === pin.to) || list.length >= MAX_PINS) return list
  return sanitizePins([...list, pin])
}
export function removePin(list: Pin[], to: string): Pin[] {
  return list.filter((p) => p.to !== to)
}
export function movePin(list: Pin[], from: number, to: number): Pin[] {
  if (from < 0 || from >= list.length || to < 0 || to >= list.length || from === to) return list
  const next = [...list]
  const [p] = next.splice(from, 1)
  next.splice(to, 0, p)
  return next
}

export function pin(to: string, title: string): boolean {
  const next = addPin(state.account.pins, { to, title })
  if (next === state.account.pins) return false
  setAccount({ pins: next })
  return true
}
export function unpin(to: string) {
  setAccount({ pins: removePin(state.account.pins, to) })
}
export function reorderPins(from: number, to: number) {
  setAccount({ pins: movePin(state.account.pins, from, to) })
}

/* ── recents ─────────────────────────────────────────────────────────────── */

/** The address to remember for a visit, or null for the eight areas' own pages, pins and non-pages. */
/** The query without the staff-only look switch (?ink=1), which is not part of a page's address. */
export function cleanSearch(search: string): string {
  if (!search || !/[?&]ink=/.test(search)) return search
  const q = new URLSearchParams(search)
  q.delete('ink')
  const s = q.toString()
  return s ? `?${s}` : ''
}

export function recentAddress(pathname: string, rawSearch: string, pins: Pin[]): string | null {
  const search = cleanSearch(rawSearch)
  const to = `${pathname}${search}`
  if (!isSiteAddress(to)) return null
  const area = areaOf(pathname, search)
  if (area && (pathname === area.to || pathname === `${area.to}/`) && !search) return null
  if (pins.some((p) => p.to === to)) return null
  // Pages the frame always links to (Explore in the sidebar, Inbox in the top bar, the staff tools) are never repeated as recents.
  if (!search && [...PLACES.filter((p) => p.id === 'explore' || p.id === 'inbox'), ...STAFF_ITEMS].some((p) => p.to === pathname)) return null
  // The labs open only in development: a visit remembered from before must not come back as a dead link.
  if (pathname.startsWith('/engineering-') || STAFF_ITEMS.some((p) => p.devOnly && p.owns(pathname))) return null
  return to
}

export function nextRecent(list: string[], to: string | null): string[] {
  if (!to) return list
  return [to, ...list.filter((x) => x !== to)].slice(0, MAX_RECENT)
}

export function readRecent(): string[] {
  const r = readJson(RECENT_KEY)
  return Array.isArray(r) ? r.filter(isSiteAddress).slice(0, MAX_RECENT) : []
}

const recentListeners = new Set<() => void>()
let recentCache: string[] | null = null

export function writeRecent(list: string[]) {
  writeJson(RECENT_KEY, list.filter(isSiteAddress).slice(0, MAX_RECENT))
  recentCache = null
  recentListeners.forEach((l) => l())
}

/** The recent addresses, kept in step with every visit (the sidebar's Shortcuts). */
export function useRecent(): string[] {
  return useSyncExternalStore(
    (l) => {
      recentListeners.add(l)
      return () => recentListeners.delete(l)
    },
    () => (recentCache ??= hasWindow ? readRecent() : []),
    () => EMPTY_RECENT,
  )
}
const EMPTY_RECENT: string[] = []

export function noteRecent(pathname: string, search: string): void {
  const before = readRecent()
  const next = nextRecent(before, recentAddress(pathname, search, state.account.pins))
  if (next !== before) writeRecent(next)
}

export function clearRecent() {
  forgetNames()
  writeRecent([])
}

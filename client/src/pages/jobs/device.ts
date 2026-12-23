/*
  Jobs: what this device remembers, for visitors and members alike: openings
  you opened (shown quieter in the list, and under Recently viewed), openings
  you hid, and the one you just went to apply for. Kept in localStorage only.

  Also, for this tab: the list you came from, so an opening's page can step to
  the next one, and each row's card, so an opening draws its heading at once
  while the rest loads.
*/
import { useSyncExternalStore } from 'react'
import { prefetchApi } from '@/hooks/useApi'
import { jobsApi } from './jobsApi'
import type { JobCard } from './jobsData'

export interface Seen {
  id: number
  title: string
  company: { id: string; name: string }
  at: number
}
interface Device {
  seen: Seen[]
  /** What was searched for, newest first. */
  searched: string[]
  hidden: number[]
}

const KEY = 'nexora:jobs'
const SEEN_MAX = 200
const HIDDEN_MAX = 500
const EMPTY: Device = { seen: [], searched: [], hidden: [] }

function read(): Device {
  try {
    const d = JSON.parse(localStorage.getItem(KEY) || 'null') as Partial<Device> | null
    return {
      seen: Array.isArray(d?.seen) ? d.seen.filter((x) => x && Number.isInteger(x.id) && typeof x.title === 'string' && typeof x.company?.id === 'string') : [],
      searched: Array.isArray(d?.searched) ? d.searched.filter((x) => typeof x === 'string' && x) : [],
      hidden: Array.isArray(d?.hidden) ? d.hidden.filter(Number.isInteger) : [],
    }
  } catch {
    return EMPTY
  }
}

let state: Device = typeof window === 'undefined' ? EMPTY : read()
const subs = new Set<() => void>()
function write(next: Device) {
  state = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    /* storage blocked or full: it lasts for this tab */
  }
  subs.forEach((f) => f())
}
if (typeof window !== 'undefined')
  window.addEventListener('storage', (e) => {
    if (e.key !== KEY) return
    state = read()
    subs.forEach((f) => f())
  })

export const useDevice = (): Device =>
  useSyncExternalStore(
    (f) => {
      subs.add(f)
      return () => subs.delete(f)
    },
    () => state,
  )

export function markSeen(x: Omit<Seen, 'at'>) {
  if (state.seen[0]?.id === x.id) return
  write({ ...state, seen: [{ ...x, at: Date.now() }, ...state.seen.filter((s) => s.id !== x.id)].slice(0, SEEN_MAX) })
}
export const clearSeen = () => write({ ...state, seen: [] })
export function markSearched(text: string) {
  const q = text.replace(/\s+/g, ' ').trim().slice(0, 80)
  if (q.length < 2 || state.searched[0]?.toLowerCase() === q.toLowerCase()) return
  write({ ...state, searched: [q, ...state.searched.filter((s) => s.toLowerCase() !== q.toLowerCase())].slice(0, 8) })
}
export const clearSearched = () => write({ ...state, searched: [] })
export const hide = (id: number) => write({ ...state, hidden: [id, ...state.hidden.filter((x) => x !== id)].slice(0, HIDDEN_MAX) })
export const unhide = (ids: number[]) => write({ ...state, hidden: state.hidden.filter((x) => !ids.includes(x)) })

/* ── "Did you apply?" ───────────────────────────────────────────────────── */

const APPLY_KEY = 'nexora:jobs-applying'
export interface Applying {
  id: number
  title: string
  company: string
  at: number
}
/** Noted when Apply is pressed; the question is asked when they come back. */
export function startApplying(x: Omit<Applying, 'at'>) {
  try {
    sessionStorage.setItem(APPLY_KEY, JSON.stringify({ ...x, at: Date.now() }))
  } catch {
    /* no question then */
  }
}
export function applying(): Applying | null {
  try {
    const a = JSON.parse(sessionStorage.getItem(APPLY_KEY) || 'null') as Applying | null
    return a && Number.isInteger(a.id) ? a : null
  } catch {
    return null
  }
}
export function doneApplying() {
  try {
    sessionStorage.removeItem(APPLY_KEY)
  } catch {
    /* nothing kept */
  }
}

/* ── This tab: the list you came from ──────────────────────────────────── */

export interface Trail {
  /** The feed's address, to go back to. */
  to: string
  total: number
  items: JobCard[]
}
let trail: Trail | null = null
export const setTrail = (t: Trail) => {
  trail = t
}
export const getTrail = () => trail

const cards = new Map<number, JobCard>()
export function rememberCard(c: JobCard) {
  cards.set(c.id, c)
  if (cards.size > 600) cards.delete(cards.keys().next().value as number)
}
export const cardOf = (id: number) => cards.get(id) ?? null

/** Start loading an opening before it is opened (the pointer rests on its row, or a finger touches it). */
export const prefetchOpening = (id: number) => prefetchApi(`jobs:opening:${id}`, () => jobsApi.opening(id))

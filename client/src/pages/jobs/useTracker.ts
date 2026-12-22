/*
  Jobs: the signed-in member's tracker, shared by every Jobs page in the tab
  (one request; Save on the feed shows at once on the opening page). Writes are
  optimistic: the state changes on screen first and goes back if the server
  refuses, with the reason.
*/
import { useCallback, useSyncExternalStore } from 'react'
import { useAuth } from '@/context/AuthContext'
import { jobsApi } from './jobsApi'
import type { TrackState } from './jobsData'

type Map = Record<number, TrackState>
let states: Map = {}
let loadedFor: string | null = null
let loading: Promise<void> | null = null
const subs = new Set<() => void>()
const emit = () => subs.forEach((f) => f())

function load(user: string) {
  if (loadedFor === user || loading) return
  loading = jobsApi
    .tracker()
    .then((r) => {
      states = Object.fromEntries(r.items.map((i) => [i.id, i.state]))
      loadedFor = user
      emit()
    })
    .catch(() => {})
    .finally(() => {
      loading = null
    })
}

/** Called by the tracker page after it loads the full list. */
export function primeTracker(user: string, items: { id: number; state: TrackState }[]) {
  states = Object.fromEntries(items.map((i) => [i.id, i.state]))
  loadedFor = user
  emit()
}

export function useTracker() {
  const { user } = useAuth()
  const name = user?.username ?? null
  if (name && loadedFor !== name) load(name)
  if (!name && loadedFor) {
    states = {}
    loadedFor = null
  }
  const snap = useSyncExternalStore(
    (f) => {
      subs.add(f)
      return () => subs.delete(f)
    },
    () => states,
  )
  const set = useCallback(async (id: number, state: TrackState | null, extra?: Parameters<typeof jobsApi.track>[2]) => {
    const before = states[id]
    states = { ...states }
    if (state) states[id] = state
    else delete states[id]
    emit()
    try {
      if (state) await jobsApi.track(id, state, extra)
      else await jobsApi.untrack(id)
    } catch (e) {
      states = { ...states }
      if (before) states[id] = before
      else delete states[id]
      emit()
      throw e
    }
  }, [])
  return { signedIn: !!name, states: snap, set }
}

/*
  Jobs: what the signed-in member keeps besides the tracker (server:
  src/jobs/member.js): saved searches and the skills they know. One request
  per tab, shared by every Jobs page; changes show at once and go back if the
  server refuses.
*/
import { useCallback, useEffect, useMemo, useSyncExternalStore } from 'react'
import { useAuth } from '@/context/AuthContext'
import { jobsApi } from './jobsApi'
import type { SavedSearch, SkillRef } from './jobsData'

interface Me {
  searches: SavedSearch[]
  skills: SkillRef[]
  /** The Monday summary of openings for these skills. */
  weekly: boolean
}
const NONE: Me = { searches: [], skills: [], weekly: false }
let me: Me = NONE
let ready = false
let owner: string | null = null
let at = 0
let loading: string | null = null
const subs = new Set<() => void>()
const put = (next: Me) => {
  me = next
  subs.forEach((f) => f())
}
const STALE = 5 * 60_000 // the "new" counts are asked for again after this

function load(user: string) {
  if (loading === user || (owner === user && Date.now() - at < STALE)) return
  loading = user
  jobsApi
    .me()
    .then((r) => {
      if (loading !== user) return
      owner = user
      at = Date.now()
      ready = true
      put({ searches: r.searches, skills: r.skills, weekly: !!r.weekly })
    })
    .catch(() => {
      // Tried again after a minute, not on every draw.
      if (loading === user) {
        owner = user
        at = Date.now() - STALE + 60_000
      }
    })
    .finally(() => {
      if (loading === user) loading = null
    })
}

async function change(next: Me, call: () => Promise<Partial<Me> | void>) {
  const before = me
  put(next)
  try {
    const r = await call()
    if (r) put({ ...me, ...r })
  } catch (e) {
    put(before)
    throw e
  }
}

/** Load for the member signed in now; forget the one before. */
function sync(name: string | null) {
  if (owner && owner !== name) {
    ready = false
    owner = null
    put(NONE)
  }
  if (name) load(name)
}

export function useJobsMe() {
  const { user } = useAuth()
  const name = user?.username ?? null
  useEffect(() => sync(name), [name])
  const all = useSyncExternalStore(
    (f) => {
      subs.add(f)
      return () => subs.delete(f)
    },
    () => me,
  )
  // Never one member's searches on another's page, not even for one draw.
  const snap = name && owner === name ? all : NONE
  const mine = useMemo(() => new Set(snap.skills.map((s) => s.name)), [snap.skills])
  const saveSearch = useCallback(async (label: string, query: string, alert: boolean) => {
    const { search } = await jobsApi.saveSearch(label, query, alert)
    put({ ...me, searches: [search, ...me.searches.filter((s) => s.id !== search.id)] })
    return search
  }, [])
  const changeSearch = useCallback(
    (id: number, c: { name?: string; alert?: boolean; seen?: boolean }) =>
      change({ ...me, searches: me.searches.map((s) => (s.id === id ? { ...s, name: c.name ?? s.name, alert: c.alert ?? s.alert, fresh: c.seen ? 0 : s.fresh } : s)) }, () => jobsApi.changeSearch(id, c).then(() => undefined)),
    [],
  )
  const removeSearch = useCallback((id: number) => change({ ...me, searches: me.searches.filter((s) => s.id !== id) }, () => jobsApi.removeSearch(id).then(() => undefined)), [])
  const setSkills = useCallback((skills: SkillRef[], weekly: boolean = me.weekly) => change({ ...me, skills, weekly }, () => jobsApi.setSkills(skills.map((s) => s.id), weekly)), [])
  return { signedIn: !!name, ready: !!name && ready, ...snap, mine, saveSearch, changeSearch, removeSearch, setSkills }
}

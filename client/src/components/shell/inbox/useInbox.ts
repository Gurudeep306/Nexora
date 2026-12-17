/*
  The Inbox's data (docs/redesign/02-shell.md §9) on Lane C2's server
  (src/inbox.js, GET /api/social/notifications?view=, PATCH …/:id,
  POST …/bulk). Views: Priority (replies, mentions, requests, calls,
  invites, reminders) and All, plus Snoozed and Done.

  Every triage action is optimistic: the row leaves the list at once, the
  server call follows, and Undo (the toast, ⌘Z or z) puts it back and
  reverses it on the server. A group of likes is triaged as one (its ids).
  New rows arrive over the socket (social:notification).
*/
import { useCallback, useEffect, useRef, useState } from 'react'
import { api } from '@/lib/api'
import { useSocket } from '@/lib/socket'
import { toastUndo } from '@/lib/undo'
import { setFaviconBadge } from '@/lib/faviconFx'
import type { NotificationGroup } from '@/components/social/feed/types'

export type InboxView = 'priority' | 'all' | 'snoozed' | 'cleared'
export type Triage = 'done' | 'undone' | 'read' | 'unread' | 'snooze' | 'unsnooze'

interface ViewAnswer {
  groups: NotificationGroup[]
  unread: number
  next: number | null
}

const idsOf = (g: NotificationGroup) => (g.ids?.length ? g.ids : [g.id])

/** Every Inbox on the page (the bell, the panel, /inbox) refreshes when one of them changes something. */
const CHANGED = 'nexora:inbox-changed'
const changed = () => window.dispatchEvent(new Event(CHANGED))

/** The bulk call for one action on some rows. */
function send(action: Triage, ids: number[], until?: number) {
  const map: Record<Triage, string> = { done: 'clear', undone: 'unclear', read: 'read', unread: 'unread', snooze: 'snooze', unsnooze: 'unsnooze' }
  return api.post('/api/social/notifications/bulk', { ids, action: map[action], ...(action === 'snooze' ? { until } : {}) })
}
const inverse: Record<Triage, Triage> = { done: 'undone', undone: 'done', read: 'unread', unread: 'read', snooze: 'unsnooze', unsnooze: 'snooze' }

/** Snooze choices in the member's own time zone (Linear's set). */
export function snoozeChoices(now = new Date()): { id: string; label: string; at: number }[] {
  const at = (d: Date, h: number, addDays = 0) => {
    const x = new Date(d)
    x.setDate(x.getDate() + addDays)
    x.setHours(h, 0, 0, 0)
    return x.getTime()
  }
  const evening = at(now, 20)
  const monday = (() => {
    const x = new Date(now)
    const add = ((8 - x.getDay()) % 7) || 7
    return at(x, 9, add)
  })()
  const list = [
    { id: 'hour', label: 'In 1 hour', at: now.getTime() + 3_600_000 },
    ...(evening > now.getTime() + 30 * 60_000 ? [{ id: 'evening', label: 'This evening, 8 pm', at: evening }] : []),
    { id: 'tomorrow', label: 'Tomorrow, 9 am', at: at(now, 9, 1) },
    { id: 'week', label: 'Next week, Monday 9 am', at: monday },
  ]
  return list
}

export function useInbox(view: InboxView, enabled: boolean) {
  const socket = useSocket()
  const [data, setData] = useState<{ view: InboxView; groups: NotificationGroup[]; next: number | null } | null>(null)
  const [unread, setUnread] = useState(0)
  const [priorityUnread, setPriorityUnread] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const live = useRef(true)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const r = await api.get<ViewAnswer>('/api/social/notifications', { query: { view } })
      if (!live.current) return
      // Newest first, whatever order the rows were stored in.
      setData({ view, groups: [...r.groups].sort((a, b) => b.created_at - a.created_at), next: r.next })
      setUnread(r.unread)
      if (view === 'priority') setPriorityUnread(r.groups.filter((g) => !g.read).length)
      setError(null)
    } catch (e) {
      if (live.current) setError(e instanceof Error ? e.message : 'Could not load')
    } finally {
      if (live.current) setLoading(false)
    }
  }, [view])

  // Priority's unread count drives the bell's dot, wherever the panel is.
  const loadCounts = useCallback(async () => {
    try {
      const r = await api.get<ViewAnswer>('/api/social/notifications', { query: { view: 'priority' } })
      if (!live.current) return
      setPriorityUnread(r.groups.filter((g) => !g.read).length)
      setUnread(r.unread)
    } catch {
      /* the bell keeps its last state */
    }
  }, [])

  useEffect(() => {
    live.current = true
    return () => {
      live.current = false
    }
  }, [])
  useEffect(() => {
    if (enabled) void load()
  }, [enabled, load])
  useEffect(() => {
    void loadCounts()
    const on = () => {
      void loadCounts()
      if (enabled) void load()
    }
    socket?.on('social:notification', on)
    window.addEventListener(CHANGED, loadCounts)
    const onVisible = () => document.visibilityState === 'visible' && on()
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      socket?.off('social:notification', on)
      window.removeEventListener(CHANGED, loadCounts)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [socket, enabled, load, loadCounts])
  useEffect(() => setFaviconBadge(unread), [unread])
  useEffect(() => () => setFaviconBadge(0), [])

  /** One action on some rows, optimistic, with Undo. */
  const triage = useCallback(
    (rows: NotificationGroup[], action: Triage, opts: { until?: number; label?: string } = {}) => {
      if (!rows.length) return
      const ids = rows.flatMap(idsOf)
      const keys = new Set(rows.map((g) => g.id))
      const before = data
      const leaves = action === 'done' || action === 'snooze' || action === 'undone' || action === 'unsnooze'
      setData((d) =>
        d && {
          ...d,
          groups: leaves ? d.groups.filter((g) => !keys.has(g.id)) : d.groups.map((g) => (keys.has(g.id) ? { ...g, read: action === 'read' } : g)),
        },
      )
      send(action, ids, opts.until)
        .then(() => changed())
        .catch(() => {
          setData(before)
          setError('Could not save that change. Try again.')
        })
      const n = rows.length
      const label =
        opts.label ??
        { done: `Marked ${n === 1 ? '' : `${n} `}done`, undone: 'Moved back to the Inbox', read: `Marked ${n === 1 ? '' : `${n} `}read`, unread: 'Marked unread', snooze: `Snoozed ${n === 1 ? '' : n}`.trim(), unsnooze: 'Unsnoozed' }[action]
      toastUndo(label, () => {
        setData(before)
        void send(inverse[action], ids).then(() => changed())
      })
    },
    [data],
  )

  const readAll = useCallback(async () => {
    const before = data
    setData((d) => d && { ...d, groups: d.groups.map((g) => ({ ...g, read: true })) })
    try {
      await api.post('/api/social/notifications/read', {})
      setUnread(0)
      setPriorityUnread(0)
      changed()
    } catch {
      setData(before)
      setError('Could not mark everything read. Try again.')
    }
  }, [data])

  return {
    groups: data?.view === view ? data.groups : null,
    loading: loading && data?.view !== view,
    error,
    unread,
    priorityUnread,
    reload: load,
    triage,
    readAll,
  }
}

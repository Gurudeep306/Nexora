/*
  The Inbox list and its rows (docs/redesign/02-shell.md §9). A row: the
  unread dot, the person (or a quiet glyph), one sentence with the actor in
  weight 600, an optional quote, and the time; on hover or focus the time
  gives way to Done, Snooze and Read. Grouped by day (Today, Yesterday,
  Earlier). Keys while the list has focus: j / k move, Enter opens (and
  marks read), e done, h snooze, u read or unread; on the /inbox page x selects
  (⇧x a range) for the bulk bar. Rows that leave the list
  close the gap at once; Undo puts them back.
*/
import { personPicture } from '@/lib/avatar'
import { useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { PersonAvatar } from '@/components/sc/avatar'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/sc/dropdown-menu'
import { Icon } from '@/components/icon/Icon'
import { Check, Clock, Mail, MailOpen } from '@/components/icon/lucide'
import { NOTIF_META, actorsText, notifLink, plainSnippet } from '@/components/social/feed/notifications'
import type { NotificationGroup } from '@/components/social/feed/types'
import type { LineIconName } from '@/icons/line/data'
import { snoozeChoices, type InboxView, type Triage } from './useInbox'

const GLYPH: Partial<Record<NotificationGroup['type'], LineIconName>> = {
  missed_call: 'live',
  room_invite: 'live',
  invite_solve: 'practice',
  invite_solved: 'practice',
  reminder: 'planner',
  job_alert: 'jobs',
}

function ago(t: number, now = Date.now()): string {
  const m = Math.max(0, Math.round((now - t) / 60_000))
  if (m < 1) return 'now'
  if (m < 60) return `${m}m`
  const h = Math.round(m / 60)
  if (h < 24) return `${h}h`
  const d = Math.round(h / 24)
  return d < 7 ? `${d}d` : new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })
}

function dayLabel(t: number, now = new Date()): string {
  const d = new Date(t)
  const start = new Date(now)
  start.setHours(0, 0, 0, 0)
  if (d >= start) return 'Today'
  const y = new Date(start)
  y.setDate(y.getDate() - 1)
  if (d >= y) return 'Yesterday'
  return 'Earlier'
}

export function sentence(g: NotificationGroup): { who: string; rest: string } {
  // An alert from Jobs is not from a person: its own words are the line.
  if (g.type === 'job_alert') return { who: 'Jobs', rest: plainSnippet(g.snippet || 'New openings') }
  const meta = NOTIF_META[g.type] ?? NOTIF_META.like
  return { who: g.actors.length ? actorsText(g.actors, g.actor_count) : 'Someone', rest: meta.verb(g.actor_count > 1) }
}

function Row({ g, view, active, onTriage, onOpen, dense, selected, onSelect }: { g: NotificationGroup; view: InboxView; active: boolean; onTriage: (a: Triage, until?: number) => void; onOpen: () => void; dense: boolean; selected?: boolean; onSelect?: (on: boolean) => void }) {
  const { who, rest } = sentence(g)
  const glyph = GLYPH[g.type]
  const quote = g.snippet && g.type !== 'job_alert' ? plainSnippet(g.snippet) : ''
  const actor = g.actors[0]
  const name = actor?.display_name || actor?.username || ''
  const snoozedOrDone = view === 'snoozed' || view === 'cleared'
  return (
    <li className="ib-row" data-unread={!g.read || undefined} data-active={active || undefined} data-dense={dense || undefined} data-selected={selected || undefined} data-selectable={onSelect ? true : undefined}>
      {onSelect && (
        <input
          type="checkbox"
          className="ib-check"
          checked={!!selected}
          onChange={(e) => onSelect(e.target.checked)}
          aria-label={`Select: ${who} ${rest}`}
          aria-keyshortcuts="X"
          tabIndex={-1}
        />
      )}
      <Link to={notifLink(g)} className="ib-link" onClick={onOpen} tabIndex={active ? 0 : -1}>
        <span className="ib-dot" aria-hidden="true" />
        {glyph || !actor ? (
          <span className="ib-glyph" aria-hidden="true">
            <Icon line={glyph ?? 'inbox'} size={16} />
          </span>
        ) : (
          <PersonAvatar name={name} src={personPicture(actor)} id={actor.username} size="sm" decorative />
        )}
        <span className="ib-text">
          <span className="ib-sentence">
            <b>{who}</b> {rest}
          </span>
          {quote && !dense && <span className="ib-quote">“{quote}”</span>}
        </span>
        {!g.read && <span className="sr-only">, unread</span>}
        <time className="ib-time" dateTime={new Date(g.created_at).toISOString()}>
          {ago(g.created_at)}
        </time>
      </Link>
      <span className="ib-actions">
        {snoozedOrDone ? (
          <button type="button" className="ib-act" onClick={() => onTriage(view === 'snoozed' ? 'unsnooze' : 'undone')} aria-label={view === 'snoozed' ? 'Unsnooze' : 'Restore'}>
            <Icon icon={view === 'snoozed' ? Clock : MailOpen} size={16} />
          </button>
        ) : (
          <>
            <button type="button" className="ib-act" onClick={() => onTriage('done')} aria-label="Done" aria-keyshortcuts="E" title="Done (E)">
              <Icon icon={Check} size={16} />
            </button>
            <DropdownMenu>
              <DropdownMenuTrigger className="ib-act" aria-label="Snooze" aria-keyshortcuts="H" title="Snooze (H)">
                <Icon icon={Clock} size={16} />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {snoozeChoices().map((c) => (
                  <DropdownMenuItem key={c.id} onClick={() => onTriage('snooze', c.at)}>
                    {c.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <button type="button" className="ib-act" onClick={() => onTriage(g.read ? 'unread' : 'read')} aria-label={g.read ? 'Mark unread' : 'Mark read'} aria-keyshortcuts="U" title={g.read ? 'Mark unread (U)' : 'Mark read (U)'}>
              <Icon icon={g.read ? Mail : MailOpen} size={16} />
            </button>
          </>
        )}
      </span>
    </li>
  )
}

export function InboxList({
  groups,
  view,
  dense,
  onTriage,
  onNavigate,
  selection,
}: {
  groups: NotificationGroup[]
  view: InboxView
  dense: boolean
  onTriage: (rows: NotificationGroup[], action: Triage, until?: number) => void
  onNavigate?: () => void
  /** The /inbox page: x selects the row, ⇧x a range from the last one (05 §7, research 10 §3.5). */
  selection?: { selected: ReadonlySet<number>; onSelect: (ids: number[], on: boolean) => void }
}) {
  const navigate = useNavigate()
  const [cursor, setCursor] = useState(0)
  const listRef = useRef<HTMLDivElement>(null)
  const anchor = useRef<number | null>(null)
  const at = Math.min(cursor, Math.max(0, groups.length - 1))
  const sections = useMemo(() => {
    const out: { label: string; rows: { g: NotificationGroup; i: number }[] }[] = []
    groups.forEach((g, i) => {
      const label = dayLabel(g.created_at)
      const last = out[out.length - 1]
      if (last?.label === label) last.rows.push({ g, i })
      else out.push({ label, rows: [{ g, i }] })
    })
    return out
  }, [groups])

  const focusRow = (i: number) => {
    setCursor(i)
    requestAnimationFrame(() => listRef.current?.querySelectorAll<HTMLAnchorElement>('.ib-link')[i]?.focus())
  }
  const open = (g: NotificationGroup) => {
    if (!g.read) onTriage([g], 'read')
    onNavigate?.()
  }

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.metaKey || e.ctrlKey || e.altKey || !groups.length) return
    const g = groups[at]
    if (e.key === 'j' || e.key === 'ArrowDown') focusRow(Math.min(groups.length - 1, at + 1))
    else if (e.key === 'k' || e.key === 'ArrowUp') focusRow(Math.max(0, at - 1))
    else if (e.key === 'e' && view !== 'cleared') onTriage([g], 'done')
    else if (e.key === 'u') onTriage([g], g.read ? 'unread' : 'read')
    else if (e.key === 'h' && view !== 'snoozed') onTriage([g], 'snooze', snoozeChoices()[2].at)
    else if (selection && (e.key === 'x' || e.key === 'X')) {
      const on = !selection.selected.has(g.id)
      if (e.shiftKey && anchor.current !== null) {
        const [a, b] = [Math.min(anchor.current, at), Math.max(anchor.current, at)]
        selection.onSelect(groups.slice(a, b + 1).map((x) => x.id), true)
      } else selection.onSelect([g.id], on)
      anchor.current = at
    } else if (e.key === 'Enter') {
      open(g)
      navigate(notifLink(g))
    } else return
    e.preventDefault()
  }

  return (
    <div ref={listRef} className="ib-list" onKeyDown={onKey}>
      {sections.map((s) => (
        <section key={s.label} aria-label={s.label}>
          <h3 className="ib-day">{s.label}</h3>
          <ul className="ib-rows">
            {s.rows.map(({ g, i }) => (
              <Row
                key={g.id}
                g={g}
                view={view}
                dense={dense}
                active={i === at}
                onOpen={() => open(g)}
                onTriage={(a, until) => onTriage([g], a, until)}
                selected={selection?.selected.has(g.id)}
                onSelect={
                  selection
                    ? (on) => {
                        anchor.current = i
                        selection.onSelect([g.id], on)
                      }
                    : undefined
                }
              />
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

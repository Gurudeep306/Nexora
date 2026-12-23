/*
  Admin → Audit log under Nexora Ink (docs/redesign/06 §F16).

    Toolbar  search by target (/), Filter (f) adds chips for Actor, Action and
             Date; ⋯ Export CSV… (the export is itself recorded). All of it
             in the address (?q=&actor=&action=&range=).
    Table    full width: time (relative; the exact time on hover and to
             screen readers) · actor (avatar, @name, role) · what happened as
             a sentence (auditLabels.ts) · target · from (IP, muted).
    Sheet    /admin/audit/<id>: every field, the action code in mono, and the
             before → after diff as a two-column table, changed keys marked
             with the selection colour and the word "changed", long values
             folded behind "Show all", secrets printed as "sealed".

  API: GET /api/admin/audit (actor, action, target, from, before, limit) and
  /api/admin/audit/export, unchanged. No retention line: the log keeps
  everything today. Words in ./audit.ts (tested).
*/
import { PageLoading } from '@/components/page/Loading'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Ellipsis, ListFilter, X } from '@/components/icon/lucide'
import { Icon } from '@/components/icon/Icon'
import { PersonAvatar } from '@/components/sc/avatar'
import { Button } from '@/components/sc/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/sc/dropdown-menu'
import { Sheet, SheetBody, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/sc/sheet'
import { SearchInput } from '@/components/ui'
import { api } from '@/lib/api'
import type { AuditEntry } from '../../types'
import { adminPath } from '../addresses'
import { ACTION_GROUPS, RANGES, chipsOf, diffRows, filtersFrom, isLong, relative, sentence, targetText, toParams, toQuery, type AuditFilters } from './audit'
import './audit-ink.css'

const PAGE = 50
const ROLE: Record<string, string> = { owner: 'Owner', admin: 'Admin', moderator: 'Moderator', teacher: 'Teacher', member: 'Member' }
const exact = (t: number) => new Date(t).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', second: '2-digit' })

export function AuditInk() {
  const [params, setParams] = useSearchParams()
  const { record } = useParams()
  const navigate = useNavigate()
  const filters = useMemo(() => filtersFrom(params), [params])
  const [now, setNow] = useState(() => Date.now())
  const [q, setQ] = useState(filters.q)
  const [entries, setEntries] = useState<AuditEntry[] | null>(null)
  const [next, setNext] = useState<number | null>(null)
  const [failed, setFailed] = useState(false)
  const [more, setMore] = useState(false)
  const search = useRef<HTMLInputElement>(null)
  const filterBtn = useRef<HTMLButtonElement>(null)
  const query = useMemo(() => toQuery(filters, now), [filters, now])
  const key = JSON.stringify(query)

  const patch = (p: Partial<AuditFilters>) => {
    const n = toParams({ ...filters, ...p })
    setParams(n, { replace: true })
  }

  // The search writes the address after a short pause.
  useEffect(() => {
    const t = setTimeout(() => {
      if (q.trim() !== filters.q) setParams(toParams({ ...filters, q: q.trim() }), { replace: true })
    }, 250)
    return () => clearTimeout(t)
  }, [q, filters, setParams])

  // Load the first page whenever the filters change.
  useEffect(() => {
    let live = true
    api
      .get<{ entries: AuditEntry[]; next: number | null }>('/api/admin/audit', { query: { ...query, limit: PAGE } })
      .then((r) => {
        if (!live) return
        setEntries(r.entries)
        setNext(r.next)
        setFailed(false)
      })
      .catch(() => live && setFailed(true))
    return () => {
      live = false
    }
  }, [key, query])

  const loadMore = async () => {
    if (!next) return
    setMore(true)
    try {
      const r = await api.get<{ entries: AuditEntry[]; next: number | null }>('/api/admin/audit', { query: { ...query, limit: PAGE, before: next } })
      setEntries((e) => [...(e ?? []), ...r.entries])
      setNext(r.next)
    } catch {
      setFailed(true)
    } finally {
      setMore(false)
    }
  }

  // Keys: / search, f filter.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (t && (t.closest('input, textarea, select, [contenteditable="true"], [role="dialog"], [role="menu"]') || t.isContentEditable)) return
      if (e.key === '/') {
        e.preventDefault()
        search.current?.focus()
      } else if (e.key === 'f') {
        e.preventDefault()
        filterBtn.current?.click()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const chips = chipsOf(filters)
  const filtered = chips.length > 0 || !!filters.q
  const actors = useMemo(() => [...new Set((entries ?? []).map((e) => e.actor))].sort(), [entries])
  const openId = record ? Number(record) : null
  const open = (id: number) => navigate({ pathname: adminPath('audit', String(id)), search: params.toString() ? `?${params}` : '' })
  const close = () => navigate({ pathname: adminPath('audit'), search: params.toString() ? `?${params}` : '' }, { replace: true })
  const exportHref = `/api/admin/audit/export${Object.keys(query).length ? `?${new URLSearchParams(query)}` : ''}`

  return (
    <div className="ali">
      <div className="ali-bar">
        <SearchInput ref={search} value={q} onChange={(e) => setQ(e.target.value)} onClear={() => setQ('')} placeholder="Search by target" aria-label="Search the audit log by target" aria-keyshortcuts="/" containerClassName="ali-search" />
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button ref={filterBtn} variant="outline" aria-keyshortcuts="f" />}>
            <Icon icon={ListFilter} size={16} /> Filter
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>Action</DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                {ACTION_GROUPS.map((g) => (
                  <DropdownMenuItem key={g.id} onClick={() => patch({ action: g.id })}>
                    {g.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>Actor</DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                {actors.length === 0 ? (
                  <DropdownMenuLabel>No one yet</DropdownMenuLabel>
                ) : (
                  actors.map((a) => (
                    <DropdownMenuItem key={a} onClick={() => patch({ actor: a })}>
                      @{a}
                    </DropdownMenuItem>
                  ))
                )}
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>Date</DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                {RANGES.map((r) => (
                  <DropdownMenuItem
                    key={r.id}
                    onClick={() => {
                      setNow(Date.now())
                      patch({ range: r.id })
                    }}
                  >
                    {r.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          </DropdownMenuContent>
        </DropdownMenu>
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label="More for the audit log" />}>
            <Icon icon={Ellipsis} size={16} />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem render={<a href={exportHref} download />}>Export CSV…</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        {entries && (
          <span className="ali-count tnum" aria-live="polite">
            {entries.length}
            {next ? '+' : ''} {entries.length === 1 ? 'action' : 'actions'}
          </span>
        )}
      </div>

      {chips.length > 0 && (
        <ul className="ali-chips" aria-label="Filters">
          {chips.map((c) => (
            <li key={c.key} className="ali-chip">
              <span>{c.text}</span>
              <button type="button" className="ali-chip-x" aria-label={`Remove: ${c.text}`} onClick={() => patch({ [c.key]: '' } as Partial<AuditFilters>)}>
                <Icon icon={X} size={16} />
              </button>
            </li>
          ))}
          <li>
            <button type="button" className="ali-clear" onClick={() => (setQ(''), setParams({}, { replace: true }))}>
              Clear filters
            </button>
          </li>
        </ul>
      )}

      {failed && !entries ? (
        <div className="ali-failed" role="alert">
          <p>The audit log couldn't load.</p>
          <Button variant="outline" onClick={() => setNow(Date.now())}>
            Try again
          </Button>
        </div>
      ) : !entries ? (
        <PageLoading label="Loading the audit log" />
      ) : entries.length === 0 ? (
        <div className="ali-empty" aria-live="polite">
          {filtered ? (
            <>
              <p>No actions match {filters.q ? `“${filters.q}”` : 'your filters'}.</p>
              <button type="button" className="ali-clear" onClick={() => (setQ(''), setParams({}, { replace: true }))}>
                Clear filters
              </button>
            </>
          ) : (
            <p>Admin actions will appear here.</p>
          )}
        </div>
      ) : (
        <>
          <div className="aci-card aci-tablecard">
            <table className="ali-table">
              <thead>
                <tr>
                  <th scope="col" className="ali-c-time">
                    Time
                  </th>
                  <th scope="col" className="ali-c-actor">
                    Actor
                  </th>
                  <th scope="col">What happened</th>
                  <th scope="col" className="ali-c-from ali-wide">
                    From
                  </th>
                </tr>
              </thead>
              <tbody>
                {entries.map((e) => (
                  <tr key={e.id} data-open={openId === e.id || undefined}>
                    <td className="ali-c-time">
                      <time dateTime={new Date(e.created_at).toISOString()} title={exact(e.created_at)}>
                        {relative(e.created_at, now)}
                        <span className="sr-only">, {exact(e.created_at)}</span>
                      </time>
                    </td>
                    <td className="ali-c-actor">
                      <span className="ali-actor">
                        <PersonAvatar name={e.actor} size="xs" decorative />
                        <span className="ali-actor-text">
                          <span className="ali-name">@{e.actor}</span>
                          {e.actor_role && <span className="ali-role">{ROLE[e.actor_role] ?? e.actor_role}</span>}
                        </span>
                      </span>
                    </td>
                    <td>
                      <button type="button" className="ali-open" onClick={() => open(e.id)} aria-haspopup="dialog">
                        {sentence(e)}
                      </button>
                    </td>
                    <td className="ali-c-from ali-wide">{e.ip ?? '–'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {next && (
            <Button variant="outline" className="ali-more" disabled={more} onClick={() => void loadMore()}>
              {more ? 'Loading…' : 'Show older'}
            </Button>
          )}
        </>
      )}
      <EntrySheet id={openId} entries={entries} onClose={close} now={now} />
    </div>
  )
}

function Value({ text }: { text: string }) {
  const [all, setAll] = useState(false)
  if (!isLong(text) || all) return <span className="ali-val">{text}</span>
  return (
    <span className="ali-val">
      {text.slice(0, 160)}…{' '}
      <button type="button" className="ali-clear" onClick={() => setAll(true)}>
        Show all
      </button>
    </span>
  )
}

function EntrySheet({ id, entries, onClose, now }: { id: number | null; entries: AuditEntry[] | null; onClose: () => void; now: number }) {
  const listed = id != null ? (entries ?? []).find((e) => e.id === id) : undefined
  const [fetched, setFetched] = useState<{ id: number; entry: AuditEntry | null } | null>(null)
  // An entry opened by its address and not in the list: ask for it alone.
  useEffect(() => {
    if (id == null || listed || fetched?.id === id || !Number.isFinite(id)) return
    let live = true
    api
      .get<{ entries: AuditEntry[] }>('/api/admin/audit', { query: { before: id + 1, limit: 1 } })
      .then((r) => live && setFetched({ id, entry: r.entries[0]?.id === id ? r.entries[0] : null }))
      .catch(() => live && setFetched({ id, entry: null }))
    return () => {
      live = false
    }
  }, [id, listed, fetched])
  const e = listed ?? (fetched?.id === id ? fetched.entry : undefined)
  const rows = e ? diffRows(e.before, e.after) : []
  const changes = rows.filter((r) => r.changed).length
  return (
    <Sheet open={id != null} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" size="lg" className="ali-sheet">
        {id != null && e === null && (
          <SheetHeader>
            <SheetTitle>Not found</SheetTitle>
            <SheetDescription>No action #{id}, or you can't see it.</SheetDescription>
          </SheetHeader>
        )}
        {id != null && e === undefined && (
          <SheetHeader>
            <SheetTitle>Action #{id}</SheetTitle>
            <SheetDescription>Loading…</SheetDescription>
          </SheetHeader>
        )}
        {e && (
          <>
            <SheetHeader>
              <SheetTitle>{sentence(e)}</SheetTitle>
              <SheetDescription>
                By @{e.actor}, {relative(e.created_at, now)}.
              </SheetDescription>
            </SheetHeader>
            <SheetBody className="ali-sheet-body">
              <dl className="ali-kv">
                {(
                  [
                    ['Time', exact(e.created_at)],
                    ['Action', <code key="c">{e.action}</code>],
                    ['Actor', `@${e.actor}${e.actor_role ? ` · ${ROLE[e.actor_role] ?? e.actor_role}` : ''}`],
                    ['Target', targetText(e) || 'None'],
                    ['Target kind', e.target_type ?? 'None'],
                    ['From', e.ip ?? 'Unknown'],
                    ['Number', `#${e.id}`],
                  ] as const
                ).map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
              <section aria-labelledby="ali-diff" className="ali-sec">
                <h3 id="ali-diff" className="ali-h">
                  Before and after
                </h3>
                {rows.length === 0 ? (
                  <p className="ali-quiet">Nothing was recorded before or after this action.</p>
                ) : (
                  <>
                    <p className="ali-quiet">
                      {changes} {changes === 1 ? 'value' : 'values'} changed. Secrets print as “sealed”.
                    </p>
                    <table className="ali-diff">
                      <thead>
                        <tr>
                          <th scope="col">Field</th>
                          <th scope="col">Before</th>
                          <th scope="col">After</th>
                        </tr>
                      </thead>
                      <tbody>
                        {rows.map((r) => (
                          <tr key={r.key} data-changed={r.changed || undefined}>
                            <th scope="row">
                              <code>{r.key}</code>
                              {r.changed && <span className="ali-changed">changed</span>}
                            </th>
                            <td>
                              <Value text={r.before} />
                            </td>
                            <td>
                              <Value text={r.after} />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </>
                )}
              </section>
            </SheetBody>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}

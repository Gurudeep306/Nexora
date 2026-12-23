/*
  Admin → Users under Nexora Ink (docs/redesign/06 §F3). One toolbar line:
  search (/), "Filter" (f) that adds Linear-style chips ("Role is Admin"),
  the sort, and ⋯ (Export CSV…). Everything lives in the address
  (?q=&role=&status=&joined=&seen=&sort=&page=). The table: Member (avatar,
  name, @username, email), Role in plain text, Status (dot and words),
  Joined, Last seen. Select with the boxes or x / Shift+x, act on many from
  the bulk bar; each action calls the same per-member endpoint the member's
  sheet uses, so every guard and audit entry still applies. j/k move,
  Enter opens the member, e exports.
*/
import { personPicture } from '@/lib/avatar'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Check, ChevronDown, ChevronUp, Ellipsis, ListFilter, X } from '@/components/icon/lucide'
import { Icon } from '@/components/icon/Icon'
import { Button } from '@/components/sc/button'
import { PersonAvatar } from '@/components/sc/avatar'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from '@/components/sc/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/sc/dropdown-menu'
import { TabsNav, TabsNavLink } from '@/components/sc/tabs'
import { SearchInput } from '@/components/ui'
import { BulkBar } from '@/components/ink/BulkBar'
import { useApi } from '@/hooks/useApi'
import { api, ApiError } from '@/lib/api'
import { formatNumber } from '@/lib/utils'
import type { AdminMe, AdminUserRow } from '../../types'
import { FILTER_FIELDS, MAX_VIEWS, VIEWS, VIEWS_KEY, activeFilters, bulkSummary, filtersFrom, queryString, readViews, seenLabel, statusOf, toQuery, viewQuery, type FilterField, type Sort, type UserFilters, type UserView } from './users'
import './users-ink.css'
import { Dropdown } from '@/components/sc/dropdown'

const PAGE = 25
const ROLE_WORD: Record<string, string> = { owner: 'Owner', admin: 'Admin', moderator: 'Moderator', teacher: 'Teacher', member: 'Member' }
const SORT_LABEL: Record<Sort, string> = { joined: 'Newest first', seen: 'Last seen', name: 'Username A–Z' }
const enc = encodeURIComponent

export function UsersInk({ onOpenUser, revision, me, onChanged }: { onOpenUser: (username: string) => void; revision: number; me?: AdminMe; onChanged?: () => void }) {
  const [params, setParams] = useSearchParams()
  const filters = useMemo(() => filtersFrom(params), [params])
  const page = Math.max(0, Number(params.get('page')) || 0)
  const [q, setQ] = useState(filters.q)
  const [picked, setPicked] = useState<Set<string>>(() => new Set())
  const [cursor, setCursor] = useState(-1)
  const anchor = useRef<number | null>(null)
  const [exporting, setExporting] = useState(false)
  const [suspending, setSuspending] = useState(false)
  const [naming, setNaming] = useState(false)
  const [saved, setSaved] = useState<UserView[]>(() => {
    try {
      return readViews(localStorage.getItem(VIEWS_KEY))
    } catch {
      return []
    }
  })
  const [note, setNote] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const search = useRef<HTMLInputElement>(null)
  const filterBtn = useRef<HTMLButtonElement>(null)
  const can = (p: string) => !!me && (me.isOwner || me.permissions.includes(p))

  const patch = useCallback(
    (next: Partial<UserFilters> & { page?: number }) => {
      const merged = { ...filters, ...next }
      const qs = toQuery(merged)
      const p = new URLSearchParams(Object.entries(qs).map(([k, v]) => [k, String(v)]))
      const pg = next.page ?? 0
      if (pg) p.set('page', String(pg))
      setParams(p, { replace: true })
    },
    [filters, setParams],
  )

  // The search box writes the address after a short pause.
  useEffect(() => {
    const t = setTimeout(() => {
      if (q.trim() !== filters.q) patch({ q: q.trim() })
    }, 220)
    return () => clearTimeout(t)
  }, [q, filters.q, patch])

  const query = toQuery(filters, { limit: PAGE, offset: page * PAGE })
  const { data, loading, error, refetch } = useApi(() => api.get<{ users: AdminUserRow[]; total: number }>('/api/admin/users', { query }), [JSON.stringify(query), revision])
  const rows = useMemo(() => data?.users ?? [], [data])
  const chips = activeFilters(filters)
  const filtered = chips.length > 0 || !!filters.q

  const views = [...VIEWS, ...saved]
  const now = viewQuery(filters)
  const view = views.find((v) => v.query === now)
  const own = saved.find((v) => v.query === now)
  const keepViews = (list: UserView[]) => {
    setSaved(list)
    try {
      localStorage.setItem(VIEWS_KEY, JSON.stringify(list))
    } catch {
      /* storage is off: the view lasts until the page closes */
    }
  }
  const openView = (v: UserView) => {
    const f = filtersFrom(new URLSearchParams(v.query))
    setQ(f.q)
    setPicked(new Set())
    patch({ ...f, sort: filters.sort })
  }

  const toggle = (u: string) =>
    setPicked((p) => {
      const n = new Set(p)
      if (n.has(u)) n.delete(u)
      else n.add(u)
      return n
    })
  const selectTo = (i: number, range: boolean) => {
    const u = rows[i]?.username
    if (!u) return
    if (range && anchor.current != null) {
      const [a, b] = [Math.min(anchor.current, i), Math.max(anchor.current, i)]
      setPicked((p) => new Set([...p, ...rows.slice(a, b + 1).map((r) => r.username)]))
    } else {
      toggle(u)
      anchor.current = i
    }
  }

  // Keys (06 §F3): / search, f filter, j/k move, x select, Shift+x range, Enter open, e export.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (t && (t.closest('input, textarea, select, [contenteditable="true"], [role="dialog"], [role="menu"]') || t.isContentEditable)) return
      const k = e.key
      if (k === '/') {
        e.preventDefault()
        search.current?.focus()
      } else if (k === 'f') {
        e.preventDefault()
        filterBtn.current?.click()
      } else if (k === 'j' || k === 'k') {
        e.preventDefault()
        setCursor((c) => Math.min(rows.length - 1, Math.max(0, c + (k === 'j' ? 1 : -1))))
      } else if ((k === 'x' || k === 'X') && cursor >= 0) {
        e.preventDefault()
        selectTo(cursor, e.shiftKey)
      } else if (k === 'Enter' && cursor >= 0 && rows[cursor]) {
        e.preventDefault()
        onOpenUser(rows[cursor].username)
      } else if (k === 'e') {
        e.preventDefault()
        setExporting(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, cursor, onOpenUser])
  useEffect(() => {
    if (cursor >= 0) document.getElementById(`usr-row-${cursor}`)?.focus({ preventScroll: false })
  }, [cursor])

  const clearPicked = useCallback(() => setPicked(new Set()), [])

  /** One action on every selected member, one call each; a summary says what happened. */
  const runBulk = async (done: string, call: (u: string) => Promise<unknown>) => {
    setBusy(true)
    setNote(null)
    let ok = 0
    const failed: { username: string; why: string }[] = []
    for (const u of picked) {
      try {
        await call(u)
        ok++
      } catch (e) {
        failed.push({ username: u, why: e instanceof ApiError ? e.message : '' })
      }
    }
    setBusy(false)
    setNote(bulkSummary(done, ok, failed))
    if (!failed.length) clearPicked()
    refetch()
    onChanged?.()
  }

  const total = data?.total ?? 0
  const from = total ? page * PAGE + 1 : 0
  const to = Math.min(total, (page + 1) * PAGE)

  return (
    <div className="usr">
      <TabsNav label="Views" className="usr-views">
        {views.map((v) => (
          <TabsNavLink
            key={`${v.name}?${v.query}`}
            current={v === view}
            href={`?${v.query}`}
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey) return
              e.preventDefault()
              openView(v)
            }}
          >
            {v.name}
          </TabsNavLink>
        ))}
      </TabsNav>
      <div className="usr-bar">
        <div className="usr-search">
          <SearchInput ref={search} value={q} onChange={(e) => setQ(e.target.value)} onClear={() => setQ('')} placeholder="Search name, username or email…" aria-label="Search members" aria-keyshortcuts="/" />
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button ref={filterBtn} variant="secondary" size="sm" aria-keyshortcuts="f" />}>
            <Icon icon={ListFilter} size={16} />
            Filter
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            {FILTER_FIELDS.map((f) => (
              <DropdownMenuSub key={f.id}>
                <DropdownMenuSubTrigger>{f.label}</DropdownMenuSubTrigger>
                <DropdownMenuSubContent>
                  <DropdownMenuRadioGroup value={filters[f.id]} onValueChange={(v) => patch({ [f.id]: String(v) } as Partial<UserFilters>)}>
                    {f.options.map((o) => (
                      <DropdownMenuRadioItem key={o.value} value={o.value}>
                        {o.label}
                      </DropdownMenuRadioItem>
                    ))}
                  </DropdownMenuRadioGroup>
                </DropdownMenuSubContent>
              </DropdownMenuSub>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="ghost" size="sm" />}>
            {SORT_LABEL[filters.sort]}
            <Icon icon={ChevronDown} size={16} />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            <DropdownMenuRadioGroup value={filters.sort} onValueChange={(v) => patch({ sort: v as Sort })}>
              {(Object.keys(SORT_LABEL) as Sort[]).map((s) => (
                <DropdownMenuRadioItem key={s} value={s}>
                  {SORT_LABEL[s]}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
        <span className="usr-count tnum" aria-live="polite">
          {data ? `${formatNumber(total)} ${total === 1 ? 'member' : 'members'}` : ''}
        </span>
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label="More for members" />}>
            <Icon icon={Ellipsis} size={16} />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => setExporting(true)}>Export CSV…</DropdownMenuItem>
            {own && <DropdownMenuItem onClick={() => keepViews(saved.filter((v) => v !== own))}>Remove the view “{own.name}”</DropdownMenuItem>}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {chips.length > 0 && (
        <ul className="usr-chips" aria-label="Filters">
          {chips.map((c) => (
            <li key={c.id}>
              <span className="usr-chip">
                {c.label}
                <button type="button" className="usr-chip-x" aria-label={`Remove filter: ${c.label}`} onClick={() => patch({ [c.id]: '' } as Partial<Record<FilterField, string>>)}>
                  <Icon icon={X} size={16} />
                </button>
              </span>
            </li>
          ))}
          <li>
            <button type="button" className="usr-clear" onClick={() => patch({ role: '', status: '', joined: '', seen: '', away: '' })}>
              Clear filters
            </button>
          </li>
          {!view && saved.length < MAX_VIEWS && (
            <li>
              <button type="button" className="usr-clear" onClick={() => setNaming(true)}>
                Save as a view…
              </button>
            </li>
          )}
        </ul>
      )}

      {note && (
        <p className="usr-note" role="status">
          {note}
        </p>
      )}

      {error ? (
        <p className="usr-error" role="alert">
          Couldn&rsquo;t load the members. {error}{' '}
          <button type="button" className="usr-clear" onClick={refetch}>
            Try again
          </button>
        </p>
      ) : (
        <div className="usr-tablewrap aci-card aci-tablecard">
          <table className="usr-table" aria-busy={loading}>
            <caption className="sr-only">Members{filtered ? ', filtered' : ''}. Sorted by {SORT_LABEL[filters.sort].toLowerCase()}.</caption>
            <thead>
              <tr>
                <th scope="col" className="usr-c-check">
                  <input
                    type="checkbox"
                    className="usr-check"
                    aria-label="Select every member on this page"
                    checked={!!rows.length && rows.every((u) => picked.has(u.username))}
                    onChange={(e) =>
                      setPicked((p) => {
                        const n = new Set(p)
                        for (const u of rows) {
                          if (e.target.checked) n.add(u.username)
                          else n.delete(u.username)
                        }
                        return n
                      })
                    }
                  />
                </th>
                <SortHead label="Member" sort="name" current={filters.sort} onSort={(s) => patch({ sort: s })} />
                <th scope="col" className="usr-c-role">Role</th>
                <th scope="col" className="usr-c-status">Status</th>
                <SortHead label="Joined" sort="joined" current={filters.sort} onSort={(s) => patch({ sort: s })} className="usr-c-date" />
                <SortHead label="Last seen" sort="seen" current={filters.sort} onSort={(s) => patch({ sort: s })} className="usr-c-date" />
              </tr>
            </thead>
            <tbody>
              {!data &&
                Array.from({ length: 10 }, (_, i) => (
                  <tr key={i} aria-hidden="true" className="usr-skel">
                    <td />
                    <td colSpan={5}>
                      <span className="usr-skel-av" />
                      <span className="usr-skel-line" style={{ inlineSize: `${30 + ((i * 13) % 30)}%` }} />
                    </td>
                  </tr>
                ))}
              {rows.map((u, i) => {
                const st = statusOf(u)
                const name = u.display_name || u.username
                return (
                  <tr
                    key={u.username}
                    id={`usr-row-${i}`}
                    tabIndex={-1}
                    className="usr-row"
                    data-picked={picked.has(u.username) || undefined}
                    data-cursor={i === cursor || undefined}
                    onFocus={() => setCursor(i)}
                    onClick={(e) => {
                      if (e.shiftKey) selectTo(i, true)
                      else onOpenUser(u.username)
                    }}
                  >
                    <td className="usr-c-check" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        className="usr-check"
                        aria-label={`Select @${u.username}`}
                        checked={picked.has(u.username)}
                        onChange={(e) => selectTo(i, (e.nativeEvent as MouseEvent).shiftKey)}
                      />
                    </td>
                    <td className="usr-c-member">
                      <span className="usr-member">
                        <PersonAvatar name={name} src={personPicture(u)} id={u.username} size="sm" decorative />
                        <span className="usr-member-text">
                          <button type="button" className="usr-name" onClick={(e) => (e.stopPropagation(), onOpenUser(u.username))}>
                            {name}
                          </button>
                          <span className="usr-handle">
                            @{u.username}
                            {u.email ? <span className="usr-email"> · {u.email}</span> : null}
                          </span>
                          <span className="usr-phone-meta">
                            {ROLE_WORD[u.role] ?? 'Member'} · {st.label}
                          </span>
                        </span>
                      </span>
                    </td>
                    <td className="usr-c-role">{ROLE_WORD[u.role] ?? 'Member'}</td>
                    <td className="usr-c-status">
                      <span className="usr-status" data-tone={st.tone}>
                        <span className="usr-dot" aria-hidden="true" />
                        {st.label}
                      </span>
                      {u.verified ? <span className="usr-verified"> · Verified</span> : null}
                    </td>
                    <td className="usr-c-date tnum">{seenLabel(u.created_at) || <span className="sr-only">none</span>}</td>
                    <td className="usr-c-date tnum">{u.status === 'online' ? 'now' : seenLabel(u.last_seen) || <span className="sr-only">none</span>}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {data && !rows.length && (
            <div className="usr-empty">
              <p>{filters.q ? `No members match “${filters.q}”.` : 'No members match these filters.'}</p>
              {filtered && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setQ('')
                    setParams(new URLSearchParams(), { replace: true })
                  }}
                >
                  Clear filters
                </Button>
              )}
            </div>
          )}
          {total > PAGE && (
            <nav className="usr-pager" aria-label="Pages">
              <span className="tnum">
                {formatNumber(from)}–{formatNumber(to)} of {formatNumber(total)}
              </span>
              <Button variant="ghost" size="sm" disabled={page === 0} onClick={() => patch({ page: page - 1 })}>
                Previous
              </Button>
              <Button variant="ghost" size="sm" disabled={to >= total} onClick={() => patch({ page: page + 1 })}>
                Next
              </Button>
            </nav>
          )}
        </div>
      )}

      <BulkBar count={picked.size} onClear={clearPicked}>
        {can('users.verify') && (
          <Button variant="ghost" size="sm" disabled={busy} onClick={() => void runBulk('Verified', (u) => api.post(`/api/admin/users/${enc(u)}/verify`, { verified: true }))}>
            <Icon icon={Check} size={16} />
            Verify
          </Button>
        )}
        {can('users.ban') && (
          <Button variant="ghost" size="sm" disabled={busy} onClick={() => setSuspending(true)}>
            Suspend…
          </Button>
        )}
        {can('users.manage') && (
          <Button variant="ghost" size="sm" disabled={busy} onClick={() => void runBulk('Signed out', (u) => api.post(`/api/admin/users/${enc(u)}/signout`, {}))}>
            Sign out
          </Button>
        )}
      </BulkBar>

      <NameViewDialog
        open={naming}
        onOpenChange={setNaming}
        taken={views.map((v) => v.name.toLowerCase())}
        onSave={(name) => {
          keepViews([...saved, { name, query: now }])
          setNaming(false)
        }}
      />
      <ExportDialog open={exporting} onOpenChange={setExporting} filters={filters} total={total} />
      <SuspendDialog
        open={suspending}
        onOpenChange={setSuspending}
        count={picked.size}
        onSuspend={(days, reason) => {
          setSuspending(false)
          void runBulk('Suspended', (u) => api.post(`/api/admin/users/${enc(u)}/ban`, { kind: 'suspend', hours: days * 24, reason }))
        }}
      />
    </div>
  )
}

function SortHead({ label, sort, current, onSort, className }: { label: string; sort: Sort; current: Sort; onSort: (s: Sort) => void; className?: string }) {
  const on = current === sort
  // Each column sorts one way: names A–Z, dates newest first.
  return (
    <th scope="col" className={className} aria-sort={on ? (sort === 'name' ? 'ascending' : 'descending') : undefined}>
      <button type="button" className="usr-sort" onClick={() => onSort(sort)}>
        {label}
        {on && <Icon icon={sort === 'name' ? ChevronUp : ChevronDown} size={16} />}
      </button>
    </th>
  )
}

function NameViewDialog({ open, onOpenChange, taken, onSave }: { open: boolean; onOpenChange: (o: boolean) => void; taken: string[]; onSave: (name: string) => void }) {
  const [name, setName] = useState('')
  const clean = name.trim()
  const used = taken.includes(clean.toLowerCase())
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="sm">
        <DialogTitle>Save this view</DialogTitle>
        <DialogDescription>It becomes a tab above the table, on this device.</DialogDescription>
        <form
          className="usr-form"
          onSubmit={(e) => {
            e.preventDefault()
            if (!clean || used) return
            onSave(clean)
            setName('')
          }}
        >
          <label className="usr-field">
            <span>Name</span>
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} required aria-invalid={used || undefined} aria-describedby={used ? 'usr-view-used' : undefined} />
          </label>
          {used && (
            <p id="usr-view-used" className="usr-note" role="alert">
              There is already a view with this name.
            </p>
          )}
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={!clean || used}>
              Save view
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function ExportDialog({ open, onOpenChange, filters, total }: { open: boolean; onOpenChange: (o: boolean) => void; filters: UserFilters; total: number }) {
  const filtered = activeFilters(filters).length > 0 || !!filters.q
  const [which, setWhich] = useState<'filtered' | 'all'>('filtered')
  const qs = filtered && which === 'filtered' ? queryString(toQuery(filters)) : ''
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="sm">
        <DialogTitle>Export members as CSV</DialogTitle>
        <DialogDescription>Includes username, name, email, role, verified, joined and last seen. This export is recorded in the audit log.</DialogDescription>
        {filtered && (
          <fieldset className="usr-radios">
            <legend className="sr-only">Which members</legend>
            <label>
              <input type="radio" name="usr-export" checked={which === 'filtered'} onChange={() => setWhich('filtered')} /> Only the {formatNumber(total)} filtered
            </label>
            <label>
              <input type="radio" name="usr-export" checked={which === 'all'} onChange={() => setWhich('all')} /> Every member
            </label>
          </fieldset>
        )}
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button variant="primary" render={<a href={`/api/admin/export/users${qs ? `?${qs}` : ''}`} download onClick={() => onOpenChange(false)} />}>
            Download CSV
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function SuspendDialog({ open, onOpenChange, count, onSuspend }: { open: boolean; onOpenChange: (o: boolean) => void; count: number; onSuspend: (days: number, reason: string) => void }) {
  const [days, setDays] = useState(7)
  const [reason, setReason] = useState('')
  const ok = reason.trim().length >= 3
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="sm">
        <DialogTitle>
          Suspend {count} {count === 1 ? 'member' : 'members'}
        </DialogTitle>
        <DialogDescription>They can&rsquo;t sign in until it ends, and you can lift it any time. Staff and the owner can&rsquo;t be suspended; they are listed as failed.</DialogDescription>
        <form
          className="usr-form"
          onSubmit={(e) => {
            e.preventDefault()
            if (ok) onSuspend(days, reason.trim())
          }}
        >
          <label className="usr-field">
            <span>For</span>
            <Dropdown value={days} onChange={(e) => setDays(Number(e.target.value))}>
              <option value={1}>1 day</option>
              <option value={7}>7 days</option>
              <option value={30}>30 days</option>
            </Dropdown>
          </label>
          <label className="usr-field">
            <span>Reason (they see this)</span>
            <input value={reason} onChange={(e) => setReason(e.target.value)} maxLength={300} required minLength={3} />
          </label>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={!ok}>
              Suspend
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

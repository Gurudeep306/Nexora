import { useEffect, useState } from 'react'
import { Avatar, Select } from '@/components/ui'
import { UserBadges } from '@/components/shared/UserBadges'
import { Icon } from '@/components/icon/Icon'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'
import { cn, formatNumber } from '@/lib/utils'
import { Chip, Empty, Failed, Pager, RolePill, Skeleton } from './kit'
import { ago } from './format'
import type { AdminMe, AdminUserRow } from './types'
import { BadgeCheck, Download, LogOut, ShieldOff, Ban, X } from 'lucide-react'

interface Filters {
  q: string
  role: string
  status: string
  joined: string
  active: string
  sort: string
}
const INITIAL: Filters = { q: '', role: 'all', status: 'all', joined: 'all', active: 'all', sort: 'joined' }
const PAGE = 25

function StatusCell({ u }: { u: AdminUserRow }) {
  return (
    <span className="flex flex-wrap gap-1">
      {u.ban ? (
        <Chip tone="danger" icon="lock">
          {u.ban.until ? `Suspended · ${ago(u.ban.until).replace('in ', '')}` : 'Banned'}
        </Chip>
      ) : u.status === 'online' ? (
        <Chip tone="success">
          <span className="size-1.5 rounded-full bg-state-success" /> Online
        </Chip>
      ) : (
        <span className="text-xs text-text-muted">Active</span>
      )}
      {u.earlyAccess && u.role !== 'owner' && u.role !== 'admin' && <Chip tone="violet">Early access</Chip>}
    </span>
  )
}

/** Act on many accounts at once (Shadcn Admin's table pattern): each action calls the
    same per-user endpoint the drawer uses, so every guard and audit entry still applies. */
function BulkBar({ selected, me, onDone, onClear }: { selected: string[]; me?: AdminMe; onDone: () => void; onClear: () => void }) {
  const [busy, setBusy] = useState(false)
  const [reason, setReason] = useState('')
  const [note, setNote] = useState<string | null>(null)
  const can = (p: string) => !!me && (me.isOwner || me.permissions.includes(p))
  const run = async (label: string, call: (u: string) => Promise<unknown>) => {
    setBusy(true)
    setNote(null)
    let ok = 0
    const failed: string[] = []
    for (const u of selected) {
      try {
        await call(u)
        ok++
      } catch (e) {
        failed.push(`@${u}${e instanceof Error ? ` (${e.message})` : ''}`)
      }
    }
    setBusy(false)
    setNote(`${label}: ${ok} done${failed.length ? `, ${failed.length} refused: ${failed.slice(0, 3).join(', ')}${failed.length > 3 ? '…' : ''}` : ''}.`)
    onDone()
  }
  const enc = encodeURIComponent
  return (
    <div className="ac-bulk" role="region" aria-label="Act on the selected users">
      <span className="text-[13px] font-semibold text-text-primary">{selected.length} selected</span>
      {can('users.verify') ? (
        <button type="button" className="ac-btn" disabled={busy} onClick={() => run('Verified', (u) => api.post(`/api/admin/users/${enc(u)}/verify`, { verified: true }))}>
          <BadgeCheck className="size-3.5" aria-hidden="true" /> Verify
        </button>
      ) : null}
      {can('users.manage') && (
        <button type="button" className="ac-btn" disabled={busy} onClick={() => run('Signed out', (u) => api.post(`/api/admin/users/${enc(u)}/signout`, {}))}>
          <LogOut className="size-3.5" aria-hidden="true" /> Sign out
        </button>
      )}
      {can('users.ban') && (
        <>
          <button type="button" className="ac-btn" disabled={busy} onClick={() => run('Unbanned', (u) => api.post(`/api/admin/users/${enc(u)}/unban`, {}))}>
            <ShieldOff className="size-3.5" aria-hidden="true" /> Lift ban
          </button>
          <input className="nx-input !h-8 w-56 max-w-full" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason (for suspend or ban)" aria-label="Reason for suspending or banning" />
          <button type="button" className="ac-btn" disabled={busy || reason.trim().length < 3} onClick={() => run('Suspended for 7 days', (u) => api.post(`/api/admin/users/${enc(u)}/ban`, { kind: 'suspend', hours: 168, reason: reason.trim() }))}>
            Suspend 7 days
          </button>
          <button type="button" className="ac-btn" data-tone="danger" disabled={busy || reason.trim().length < 3} onClick={() => run('Banned', (u) => api.post(`/api/admin/users/${enc(u)}/ban`, { kind: 'ban', reason: reason.trim() }))}>
            <Ban className="size-3.5" aria-hidden="true" /> Ban
          </button>
        </>
      )}
      <span className="flex-1" />
      <button type="button" className="ac-btn" onClick={onClear} aria-label="Clear the selection">
        <X className="size-3.5" aria-hidden="true" /> Clear
      </button>
      {note && (
        <p className="w-full text-[12.5px] text-text-secondary" role="status">
          {note}
        </p>
      )}
    </div>
  )
}

export function UsersSection({ onOpenUser, revision, me, onChanged }: { onOpenUser: (username: string) => void; revision: number; me?: AdminMe; onChanged?: () => void }) {
  const [filters, setFilters] = useState<Filters>(INITIAL)
  const [picked, setPicked] = useState<Set<string>>(() => new Set())
  const toggle = (u: string) =>
    setPicked((p) => {
      const n = new Set(p)
      if (n.has(u)) n.delete(u)
      else n.add(u)
      return n
    })
  const [q, setQ] = useState('')
  const [page, setPage] = useState(0)
  const set = (k: keyof Filters) => (v: string) => {
    setFilters((f) => ({ ...f, [k]: v }))
    setPage(0)
  }

  // Debounced search box.
  useEffect(() => {
    const t = setTimeout(() => {
      setFilters((f) => (f.q === q.trim() ? f : { ...f, q: q.trim() }))
      setPage(0)
    }, 200)
    return () => clearTimeout(t)
  }, [q])

  const query = {
    q: filters.q || undefined,
    role: filters.role === 'all' ? undefined : filters.role,
    status: filters.status === 'all' ? undefined : filters.status,
    joined: filters.joined === 'all' ? undefined : filters.joined,
    active: filters.active === 'all' ? undefined : filters.active,
    sort: filters.sort,
    limit: PAGE,
    offset: page * PAGE,
  }
  const { data, loading, error, refetch } = useApi(
    () => api.get<{ users: AdminUserRow[]; total: number }>('/api/admin/users', { query }),
    [JSON.stringify(query), revision],
  )
  const filtered = JSON.stringify({ ...filters, q }) !== JSON.stringify({ ...INITIAL, q: '' })
  const reset = () => {
    setFilters(INITIAL)
    setQ('')
    setPage(0)
  }

  return (
    <div className="space-y-3">
      {/* ── filters ── */}
      <div className="nx-panel flex flex-col gap-2 p-2.5 xl:flex-row xl:items-center">
        <label className="relative block xl:flex-1">
          <Icon name="search" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-text-muted" />
          <input className="nx-input !pl-9" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by username, name or email" aria-label="Search users" autoFocus />
        </label>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5 xl:flex">
          <Select value={filters.role} onValueChange={set('role')} aria-label="Role" className="!h-[2.375rem] xl:w-32">
            <option value="all">All roles</option>
            <option value="owner">Owner</option>
            <option value="admin">Admins</option>
            <option value="moderator">Moderators</option>
            <option value="member">Members</option>
          </Select>
          <Select value={filters.status} onValueChange={set('status')} aria-label="Status" className="!h-[2.375rem] xl:w-36">
            <option value="all">Any status</option>
            <option value="active">Not banned</option>
            <option value="banned">Banned</option>
            <option value="verified">Verified</option>
            <option value="early">Early access</option>
          </Select>
          <Select value={filters.joined} onValueChange={set('joined')} aria-label="Joined" className="!h-[2.375rem] xl:w-36">
            <option value="all">Joined any time</option>
            <option value="1">Joined today</option>
            <option value="7">Joined this week</option>
            <option value="30">Joined this month</option>
          </Select>
          <Select value={filters.active} onValueChange={set('active')} aria-label="Active" className="!h-[2.375rem] xl:w-36">
            <option value="all">Any activity</option>
            <option value="1">Active today</option>
            <option value="7">Active this week</option>
            <option value="30">Active this month</option>
          </Select>
          <Select value={filters.sort} onValueChange={set('sort')} aria-label="Sort" className="col-span-2 !h-[2.375rem] sm:col-span-1 xl:w-36">
            <option value="joined">Newest first</option>
            <option value="seen">Last seen</option>
            <option value="name">Username A–Z</option>
          </Select>
        </div>
      </div>

      <div className="flex min-h-5 flex-wrap items-center justify-between gap-2 px-1 text-xs text-text-muted">
        <span className="nx-num">{data ? `${formatNumber(data.total)} ${data.total === 1 ? 'user' : 'users'}` : ''}</span>
        <span className="flex items-center gap-3">
          {filtered && (
            <button type="button" onClick={reset} className="cursor-pointer font-medium text-[var(--nx-b1)] hover:underline">
              Clear filters
            </button>
          )}
          <a href="/api/admin/export/users" download className="inline-flex items-center gap-1 font-medium text-text-secondary hover:text-text-primary">
            <Download className="size-3.5" aria-hidden="true" /> Export CSV
          </a>
        </span>
      </div>
      {picked.size > 0 && (
        <BulkBar
          selected={[...picked]}
          me={me}
          onClear={() => setPicked(new Set())}
          onDone={() => {
            refetch()
            onChanged?.()
          }}
        />
      )}

      {error ? (
        <div className="nx-panel">
          <Failed message={error} onRetry={refetch} />
        </div>
      ) : (
        <div className="nx-panel">
          <table className="w-full table-fixed border-separate border-spacing-0 text-left">
            <colgroup>
              <col className="w-[44px]" />
              <col />
              <col className="w-[116px]" />
              <col className="hidden w-[190px] md:table-column" />
              <col className="hidden w-[104px] lg:table-column" />
              <col className="hidden w-[104px] lg:table-column" />
            </colgroup>
            <thead>
              <tr className="text-[12px] font-medium text-text-muted">
                <th className="sticky top-14 z-10 rounded-tl-2xl border-b border-[color:var(--nx-hair)] bg-bg-surface/90 py-2.5 pl-4 backdrop-blur-md">
                  <input
                    type="checkbox"
                    className="ac-check"
                    aria-label="Select every user on this page"
                    checked={!!data?.users.length && data.users.every((u) => picked.has(u.username))}
                    onChange={(e) =>
                      setPicked((p) => {
                        const n = new Set(p)
                        for (const u of data?.users ?? []) {
                          if (e.target.checked) n.add(u.username)
                          else n.delete(u.username)
                        }
                        return n
                      })
                    }
                  />
                </th>
                {['User', 'Role', 'Status', 'Joined', 'Last seen'].map((h, i) => (
                  <th
                    key={h}
                    className={cn(
                      'sticky top-14 z-10 border-b border-[color:var(--nx-hair)] bg-bg-surface/90 px-4 py-2.5 font-semibold backdrop-blur-md last:rounded-tr-2xl',
                      i === 2 && 'hidden md:table-cell',
                      i >= 3 && 'hidden lg:table-cell',
                      i === 1 && 'rounded-tr-2xl md:rounded-tr-none',
                    )}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className={cn(loading && data && 'opacity-60 transition-opacity')}>
              {!data &&
                Array.from({ length: 8 }, (_, i) => (
                  <tr key={i}>
                    <td colSpan={6} className="px-4 py-2.5">
                      <div className="flex items-center gap-3">
                        <Skeleton className="size-8 !rounded-full" />
                        <Skeleton className="h-3.5 w-40" />
                      </div>
                    </td>
                  </tr>
                ))}
              {data?.users.map((u) => (
                <tr
                  key={u.username}
                  tabIndex={0}
                  onClick={() => onOpenUser(u.username)}
                  onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onOpenUser(u.username))}
                  className="group cursor-pointer outline-none [&>td]:border-b [&>td]:border-[color:var(--nx-hair)] last:[&>td]:border-b-0 hover:bg-[color-mix(in_oklab,var(--color-text-primary)_3%,transparent)] focus-visible:bg-[color-mix(in_oklab,var(--nx-b1)_8%,transparent)]"
                >
                  <td className="py-2.5 pl-4" onClick={(e) => e.stopPropagation()}>
                    <input type="checkbox" className="ac-check" aria-label={`Select @${u.username}`} checked={picked.has(u.username)} onChange={() => toggle(u.username)} onKeyDown={(e) => e.stopPropagation()} />
                  </td>
                  <td className="px-4 py-2.5">
                    <span className="flex min-w-0 items-center gap-3">
                      <Avatar seed={u.username} avatar={u.avatar} src={u.avatar_url} name={u.display_name || u.username} size="sm" online={u.status === 'online'} />
                      <span className="min-w-0">
                        <span className="flex items-center gap-1.5 text-[13.5px] font-medium text-text-primary">
                          <span className="truncate">{u.display_name || u.username}</span>
                          <UserBadges username={u.username} role={u.role} verified={u.verified} size={14} />
                        </span>
                        <span className="block truncate text-xs text-text-muted">
                          @{u.username}
                          {u.email ? ` · ${u.email}` : ''}
                        </span>
                      </span>
                    </span>
                  </td>
                  <td className="px-4 py-2.5">
                    <RolePill role={u.role} />
                  </td>
                  <td className="hidden px-4 py-2.5 md:table-cell">
                    <StatusCell u={u} />
                  </td>
                  <td className="nx-num hidden px-4 py-2.5 text-xs text-text-secondary lg:table-cell">{ago(u.created_at)}</td>
                  <td className="nx-num hidden px-4 py-2.5 text-xs text-text-secondary lg:table-cell">{u.status === 'online' ? 'now' : ago(u.last_seen)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {data?.users.length === 0 && (
            <Empty icon="search" title="No users match" action={filtered ? <button type="button" className="nx-btn" data-size="sm" onClick={reset}>Clear filters</button> : undefined}>
              Try a different name or loosen the filters.
            </Empty>
          )}
          {data && <Pager page={page} pageSize={PAGE} total={data.total} onPage={setPage} />}
        </div>
      )}
    </div>
  )
}

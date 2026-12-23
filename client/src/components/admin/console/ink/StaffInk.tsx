/*
  Admin → Staff access under Nexora Ink (docs/redesign/06 §F4).

    Add staff member   the page's one primary: a dialog to find a member
    Table              member · role · access ("All sections", "6 of 15
                       sections") · last admin action · ⋯ (Edit access,
                       Remove from staff…). Your own row is read-only, "You".
    Edit access        a side sheet: team title, "Can manage staff access"
                       (the owner, for admins), and the matrix — sections in
                       the sidebar's groups, None / View / Change for each,
                       and "Use role default" where a choice is set
    Remove from staff  sets every open section to None (one PUT each, the
                       same endpoint the matrix uses); the role stays, Users
                       changes roles.

  The server checks every request (src/authz/sections.js); this page only
  sets choices. API: /api/admin/staff-access* (unchanged). Words in ./staff.ts.
*/
import { PageLoading } from '@/components/page/Loading'
import { personPicture } from '@/lib/avatar'
import { useEffect, useMemo, useState } from 'react'
import { Ellipsis, Plus } from '@/components/icon/lucide'
import { Icon } from '@/components/icon/Icon'
import { PersonAvatar } from '@/components/sc/avatar'
import { Button } from '@/components/sc/button'
import { ConfirmDialog } from '@/components/sc/confirm-dialog'
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/sc/dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/sc/dropdown-menu'
import { Segmented } from '@/components/sc/segmented'
import { Sheet, SheetBody, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/sc/sheet'
import { Switch } from '@/components/sc/switch'
import { TextField } from '@/components/sc/text-field'
import { useAuth } from '@/context/AuthContext'
import { useApi } from '@/hooks/useApi'
import { api, ApiError } from '@/lib/api'
import type { AuditEntry } from '../../types'
import { auditLabel } from '../../auditLabels'
import { LEVELS, ROLE_WORD, accessSummary, byRank, cell, cleanUsername, groupSections, pendingPerson, toClose, type Choice, type Level, type Person, type Section } from './staff'
import './staff-ink.css'

type Data = { sections: Section[]; people: Person[]; isOwner: boolean }
const errText = (e: unknown) => (e instanceof ApiError ? e.message : 'Something went wrong. Try again.')
const when = (t: number) => new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
const enc = encodeURIComponent

export function StaffInk() {
  const { user } = useAuth()
  const me = user?.username?.toLowerCase() ?? ''
  const { data, error, refetch, setData } = useApi(() => api.get<Data>('/api/admin/staff-access'), [])
  const [pending, setPending] = useState<Person[]>([])
  const [editing, setEditing] = useState<string | null>(null)
  const [adding, setAdding] = useState(false)
  const [removing, setRemoving] = useState<Person | null>(null)
  const [said, setSaid] = useState('')
  const [last, setLast] = useState<Record<string, AuditEntry | null>>({})

  const people = useMemo(() => {
    if (!data) return []
    const listed = new Set(data.people.map((p) => p.username.toLowerCase()))
    return byRank([...data.people, ...pending.filter((p) => !listed.has(p.username.toLowerCase()))])
  }, [data, pending])
  const names = people.map((p) => p.username).join(',')

  // Each person's last admin action (needs audit.view; without it the column stays empty).
  useEffect(() => {
    if (!names) return
    let live = true
    void Promise.all(
      names.split(',').map((u) =>
        api
          .get<{ entries: AuditEntry[] }>('/api/admin/audit', { query: { actor: u, limit: 1 } })
          .then((r) => [u, r.entries.find((e) => e.actor.toLowerCase() === u.toLowerCase()) ?? null] as const)
          .catch(() => [u, null] as const),
      ),
    ).then((pairs) => live && setLast(Object.fromEntries(pairs)))
    return () => {
      live = false
    }
  }, [names])

  const replace = (p: Person) => {
    setData((d) => (d ? { ...d, people: d.people.some((x) => x.username === p.username) ? d.people.map((x) => (x.username === p.username ? p : x)) : [...d.people, p] } : d))
    setPending((x) => x.filter((y) => y.username.toLowerCase() !== p.username.toLowerCase()))
  }

  if (error && !data)
    return (
      <div className="sti-failed" role="alert">
        <p>Staff access couldn't load.</p>
        <Button variant="outline" onClick={() => void refetch()}>
          Try again
        </Button>
      </div>
    )
  if (!data) return <PageLoading label="Loading staff access" />

  const current = people.find((p) => p.username === editing) ?? null
  const others = people.filter((p) => p.username.toLowerCase() !== me)
  return (
    <div className="sti">
      <span className="sr-only" aria-live="polite">
        {said}
      </span>
      <div className="sti-head">
        <p className="sti-sub">
          {data.isOwner
            ? 'You can change everyone except yourself. Admins you allow can open this page too, for people below them.'
            : 'You can change people below your own role, and give no more than you have yourself.'}
        </p>
        <Button onClick={() => setAdding(true)}>
          <Icon icon={Plus} size={16} /> Add staff member
        </Button>
      </div>

      {others.length === 0 ? (
        <div className="sti-empty">
          {/* One "Add staff member" per page: the header already has it. */}
          <p>Only you have staff access.</p>
        </div>
      ) : null}

      <div className="aci-card aci-tablecard">
        <table className="sti-table">
          <thead>
            <tr>
              <th scope="col">Member</th>
              <th scope="col" className="sti-c-role">
                Role
              </th>
              <th scope="col" className="sti-c-access">
                Access
              </th>
              <th scope="col" className="sti-c-last sti-wide">
                Last admin action
              </th>
              <th scope="col" className="sti-c-more">
                <span className="sr-only">More</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {people.map((p) => {
              const self = p.username.toLowerCase() === me
              const l = last[p.username]
              const name = p.display_name || p.username
              return (
                <tr key={p.username}>
                  <td>
                    <span className="sti-member">
                      <PersonAvatar name={name} src={personPicture(p)} size="sm" decorative />
                      <span className="sti-member-text">
                        <span className="sti-name">
                          {name}
                          {self && <span className="sti-you"> · You</span>}
                        </span>
                        <span className="sti-meta">@{p.username}</span>
                        {p.title && <span className="sti-meta sti-title">{p.title}</span>}
                      </span>
                    </span>
                  </td>
                  <td className="sti-c-role">
                    {ROLE_WORD[p.role] ?? p.role}
                    {p.managesStaff && p.role !== 'owner' && <span className="sti-meta sti-block">Manages staff</span>}
                  </td>
                  <td className="sti-c-access">{accessSummary(p, data.sections)}</td>
                  <td className="sti-c-last sti-wide">{l ? `${auditLabel(l.action)}, ${when(l.created_at)}` : '–'}</td>
                  <td className="sti-c-more">
                    {self ? null : (
                      <DropdownMenu>
                        <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label={`More for @${p.username}`} />}>
                          <Icon icon={Ellipsis} size={16} />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => setEditing(p.username)}>{p.editable || p.titleEditable ? 'Edit access…' : 'View access…'}</DropdownMenuItem>
                          {p.editable && p.role !== 'owner' && (
                            <>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem variant="destructive" onClick={() => setRemoving(p)}>
                                Remove from staff…
                              </DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <AddDialog
        open={adding}
        onOpenChange={setAdding}
        onPick={(username, role) => {
          const listed = people.find((p) => p.username.toLowerCase() === username.toLowerCase())
          if (!listed) setPending((x) => [...x, pendingPerson(username, data.sections, role)])
          setEditing(listed?.username ?? username)
          setAdding(false)
        }}
      />
      <AccessSheet person={current} sections={data.sections} isOwner={data.isOwner} onClose={() => setEditing(null)} onSaved={(p, msg) => (replace(p), setSaid(msg))} />
      <ConfirmDialog
        open={!!removing}
        onOpenChange={(o) => !o && setRemoving(null)}
        title={`Remove @${removing?.username ?? ''} from staff?`}
        description="Every Admin section closes for them. Their role stays as it is; change it in Users."
        actionLabel="Remove from staff"
        onConfirm={async () => {
          if (!removing) return
          const p = removing
          let latest: Person | null = null
          try {
            for (const s of toClose(p, data.sections)) {
              latest = (await api.put<{ person: Person }>(`/api/admin/staff-access/${enc(p.username)}`, { section: s, level: 'none' })).person
            }
            if (latest) replace(latest)
            setSaid(`@${p.username} has no Admin sections now.`)
          } catch (e) {
            setSaid(errText(e))
            void refetch()
          }
          setRemoving(null)
        }}
      />
    </div>
  )
}

function AddDialog({ open, onOpenChange, onPick }: { open: boolean; onOpenChange: (o: boolean) => void; onPick: (username: string, role: string) => void }) {
  const [q, setQ] = useState('')
  const [found, setFound] = useState<{ username: string; display_name?: string | null; role: string; avatar_url?: string | null }[]>([])
  const [error, setError] = useState<string | null>(null)
  useEffect(() => {
    const u = cleanUsername(q)
    if (!open || !u) return
    let live = true
    const t = setTimeout(() => {
      api
        .get<{ users: { username: string; display_name?: string | null; role: string; avatar_url?: string | null }[] }>('/api/admin/users', { query: { q: u, limit: 6 } })
        .then((r) => live && (setFound(r.users), setError(null)))
        .catch((e) => live && setError(errText(e)))
    }, 200)
    return () => {
      live = false
      clearTimeout(t)
    }
  }, [q, open])
  const typed = cleanUsername(q)
  const shown = typed ? found : []
  return (
    <Dialog open={open} onOpenChange={(o) => (onOpenChange(o), o || (setQ(''), setFound([])))}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add staff member</DialogTitle>
          <DialogDescription>Find the member, then choose what they can see and change in Admin. Nothing opens until you choose.</DialogDescription>
        </DialogHeader>
        <DialogBody className="sti-form">
          <TextField label="Member" description="Their username or name." value={q} onValueChange={setQ} trimPaste autoComplete="off" />
          {error && (
            <p className="sti-error" role="alert">
              {error}
            </p>
          )}
          {shown.length > 0 && (
            <ul className="sti-found" aria-label="Members found">
              {shown.map((u) => (
                <li key={u.username}>
                  <button type="button" className="sti-pick" onClick={() => onPick(u.username, u.role)}>
                    <PersonAvatar name={u.display_name || u.username} src={personPicture(u)} size="xs" decorative />
                    <span className="sti-name">{u.display_name || u.username}</span>
                    <span className="sti-meta">
                      @{u.username} · {ROLE_WORD[u.role] ?? u.role}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {typed && shown.length === 0 && !error && <p className="sti-quiet">No member matches “{typed}” yet.</p>}
        </DialogBody>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function AccessSheet({ person: p, sections, isOwner, onClose, onSaved }: { person: Person | null; sections: Section[]; isOwner: boolean; onClose: () => void; onSaved: (p: Person, msg: string) => void }) {
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<{ id: string; text: string } | null>(null)
  const [title, setTitle] = useState('')
  const [seen, setSeen] = useState<string | null>(null)
  if (p && seen !== p.username) {
    setSeen(p.username)
    setTitle(p.title ?? '')
  }
  if (!p && seen) setSeen(null)

  const put = async (id: string, path: string, body: unknown, msg: string) => {
    if (!p) return
    setBusy(id)
    setError(null)
    try {
      const r = await api.put<{ person: Person }>(`/api/admin/staff-access/${enc(p.username)}${path}`, body)
      onSaved(r.person, msg)
    } catch (e) {
      setError({ id, text: errText(e) })
    } finally {
      setBusy(null)
    }
  }
  const choose = (s: Section, level: Choice) => void put(s.id, '', { section: s.id, level }, level === 'default' ? `${s.label} follows the role again` : `${s.label}: ${LEVELS.find((l) => l.value === level)?.label}`)
  const titleDirty = !!p && title.trim().replace(/\s+/g, ' ') !== (p.title ?? '')

  return (
    <Sheet open={!!p} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" size="lg" className="sti-sheet">
        {p && (
          <>
            <SheetHeader>
              <SheetTitle>{p.display_name || p.username}</SheetTitle>
              <SheetDescription>
                @{p.username} · {ROLE_WORD[p.role] ?? p.role} · {accessSummary(p, sections)}
              </SheetDescription>
            </SheetHeader>
            <SheetBody className="sti-sheet-body">
              {p.role === 'owner' ? (
                <p className="sti-note">The owner always sees and can change every section.</p>
              ) : (
                !p.editable && <p className="sti-note">Only the owner can change {p.role === 'admin' ? 'another admin' : 'this person'}.</p>
              )}
              {p.titleEditable && (
                <section className="sti-sec" aria-labelledby="sti-title-h">
                  <h3 id="sti-title-h" className="sti-h">
                    Team title
                  </h3>
                  <TextField label="Title" description="Shown on their profile and here, for example “Head of GATE content”." value={title} onValueChange={setTitle} maxLength={40} error={error?.id === 'title' ? error.text : null} />
                  <div className="sti-row">
                    <Button disabled={!titleDirty || busy === 'title'} onClick={() => void put('title', '/title', { title }, title.trim() ? 'Title saved' : 'Title cleared')}>
                      Save title
                    </Button>
                    {titleDirty && (
                      <Button variant="ghost" onClick={() => setTitle(p.title ?? '')}>
                        Cancel
                      </Button>
                    )}
                  </div>
                </section>
              )}
              {isOwner && p.role === 'admin' && (
                <div className="sti-switchrow">
                  <span>
                    <span className="sti-name sti-block" id={`sti-top-${p.username}`}>
                      Can manage staff access
                    </span>
                    <span className="sti-meta">May open this page and set titles and access for moderators and members.</span>
                  </span>
                  <Switch aria-labelledby={`sti-top-${p.username}`} checked={p.managesStaff} disabled={busy === 'top'} onCheckedChange={(on) => void put('top', '/top', { on }, on ? `@${p.username} can manage staff access` : `@${p.username} can no longer manage staff access`)} />
                </div>
              )}
              {p.role !== 'owner' && (
                <section className="sti-sec" aria-labelledby="sti-matrix-h">
                  <h3 id="sti-matrix-h" className="sti-h">
                    Sections
                  </h3>
                  <p className="sti-meta">Each choice saves at once. A row without a choice follows the role.</p>
                  {groupSections(sections).map((g) => (
                    <div key={g.group} className="sti-group" role="group" aria-label={g.group}>
                      <p className="sti-group-h">{g.group}</p>
                      {g.items.map((s) => {
                        const c = cell(p, s.id)
                        return (
                          <div key={s.id} className="sti-cell" aria-busy={busy === s.id || undefined}>
                            <span className="sti-cell-name">
                              {s.label}
                              <span className="sti-meta sti-block">
                                {c.followsRole ? (
                                  'Role default'
                                ) : p.editable ? (
                                  <button type="button" className="sti-link" disabled={!!busy} onClick={() => choose(s, 'default')}>
                                    Use role default
                                  </button>
                                ) : (
                                  'Chosen'
                                )}
                              </span>
                              {error?.id === s.id && (
                                <span className="sti-error sti-block" role="alert">
                                  {error.text}
                                </span>
                              )}
                            </span>
                            {p.editable ? (
                              <Segmented label={`${s.label} for @${p.username}`} value={c.level} onValueChange={(v) => choose(s, v as Level)} options={LEVELS} size="sm" />
                            ) : (
                              <span className="sti-meta">{LEVELS.find((l) => l.value === c.level)?.label}</span>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  ))}
                </section>
              )}
            </SheetBody>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}

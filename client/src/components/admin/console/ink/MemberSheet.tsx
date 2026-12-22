/*
  Admin → a member, in the kit's side sheet (docs/redesign/06 §F3;
  docs/redesign/polish/research/admin-premium.md). Who they are and the
  three things staff do most sit at the top; the rest is in four tabs:

    Overview     numbers, active days, joined, bio
    Access       role, permissions, badge, early access, delete (owner)
    Moderation   suspend or ban, warn, history
    Activity     submissions, sessions, what staff did

  Every action calls the endpoint it always did; the server checks each one.
*/
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Check, ClipboardCopy, Clock, ExternalLink, KeyRound, LogOut } from '@/components/icon/lucide'
import { Icon } from '@/components/icon/Icon'
import { PersonAvatar } from '@/components/sc/avatar'
import { Button } from '@/components/sc/button'
import { ConfirmDialog } from '@/components/sc/confirm-dialog'
import { Dropdown } from '@/components/sc/dropdown'
import { Segmented } from '@/components/sc/segmented'
import { Sheet, SheetBody, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/sc/sheet'
import { Switch } from '@/components/sc/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/sc/tabs'
import { UserBadges } from '@/components/shared/UserBadges'
import { useToast } from '@/components/ui'
import { useApi } from '@/hooks/useApi'
import { api, ApiError } from '@/lib/api'
import { personPicture } from '@/lib/avatar'
import { refreshBadges } from '@/lib/badges'
import { formatNumber } from '@/lib/utils'
import { auditLabel } from '../../auditLabels'
import { ago, when } from '../../format'
import type { AdminMe, UserDetail } from '../../types'
import { statusOf } from './users'
import './member-ink.css'

const RANK: Record<string, number> = { member: 0, teacher: 0, moderator: 1, admin: 2, owner: 3 }
const ROLE_WORD: Record<string, string> = { owner: 'Owner', admin: 'Admin', moderator: 'Moderator', teacher: 'Teacher', member: 'Member' }
const AN: Record<string, string> = { admin: 'an admin', moderator: 'a moderator', teacher: 'a teacher', member: 'a member' }
const ROLE_NOTE: Record<string, string> = {
  admin: 'Admins get every permission except the owner-only ones (site settings, AI models, code runners, staff access), and can manage moderators and members.',
  moderator: 'Moderators can look up users, ban members and work the reports queue.',
}
const LENGTHS = [
  { value: '1', label: '1 hour' },
  { value: '24', label: '1 day' },
  { value: '72', label: '3 days' },
  { value: '168', label: '1 week' },
  { value: '720', label: '30 days' },
]

export function MemberSheet({ username, me, onClose, onChanged }: { username: string | null; me: AdminMe; onClose: () => void; onChanged: () => void }) {
  return (
    <Sheet open={!!username} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" size="lg">
        {username && <Member key={username} username={username} me={me} onChanged={onChanged} onDeleted={onClose} />}
      </SheetContent>
    </Sheet>
  )
}

function Part({ title, hint, children }: { title: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <section className="amb-part">
      <h3 className="amb-h">{title}</h3>
      {hint && <p className="amb-hint">{hint}</p>}
      {children}
    </section>
  )
}

/** A setting: its words on the left, its control on the right. */
function Row({ title, hint, children }: { title: ReactNode; hint: string; children: ReactNode }) {
  return (
    <li className="amb-row">
      <span className="amb-row-text">
        <span className="amb-name">{title}</span>
        <span className="amb-hint">{hint}</span>
      </span>
      {children}
    </li>
  )
}

type Pending = { title: string; body: ReactNode; label: string; danger?: boolean; typeToConfirm?: string; run: () => Promise<unknown> }

function Member({ username, me, onChanged, onDeleted }: { username: string; me: AdminMe; onChanged: () => void; onDeleted: () => void }) {
  const toast = useToast()
  const { data: d, error, refetch } = useApi(() => api.get<UserDetail>(`/api/admin/users/${encodeURIComponent(username)}`), [username])
  const [tab, setTab] = useState('overview')
  const [busy, setBusy] = useState<string | null>(null)
  const [banKind, setBanKind] = useState<'suspend' | 'ban'>('suspend')
  const [banHours, setBanHours] = useState('24')
  const [banReason, setBanReason] = useState('')
  const [warnReason, setWarnReason] = useState('')
  const [pending, setPending] = useState<Pending | null>(null)
  const [now] = useState(() => Date.now())
  const [resetLink, setResetLink] = useState<string | null>(null)
  const can = (p: string) => me.isOwner || me.permissions.includes(p)

  async function act(key: string, fn: () => Promise<unknown>, done: string) {
    setBusy(key)
    try {
      await fn()
      toast.success(done)
      refetch()
      onChanged()
      return true
    } catch (e) {
      toast.error('Could not do that', e instanceof ApiError ? e.message : undefined)
      return false
    } finally {
      setBusy(null)
    }
  }

  if (!d)
    return (
      <>
        <SheetHeader>
          <SheetTitle>@{username}</SheetTitle>
          <SheetDescription>{error ? "This member couldn't load." : 'Loading the member…'}</SheetDescription>
        </SheetHeader>
        <SheetBody>
          {error ? (
            <div className="amb-part" role="alert">
              <p className="amb-hint">{error}</p>
              <Button variant="outline" size="sm" onClick={refetch}>
                Try again
              </Button>
            </div>
          ) : (
            <div className="amb-skel" aria-busy="true" />
          )}
        </SheetBody>
      </>
    )

  const u = d.user
  const base = `/api/admin/users/${encodeURIComponent(u.username)}`
  const canAct = d.canAct
  const ownSelf = me.isOwner && u.role === 'owner'
  const activeBan = d.bans.find((b) => b.active)
  const status = activeBan ? { tone: 'err', label: activeBan.expires_at ? `Suspended until ${when(activeBan.expires_at)}` : 'Banned' } : d.online ? statusOf({ status: 'online' }) : { tone: 'off', label: u.last_seen ? `Seen ${ago(u.last_seen)}` : 'Never seen' }
  const assignable = me.roles.filter((r) => me.isOwner || RANK[r] < RANK[me.role])
  const roles = [...new Set<string>([...assignable, u.role])]
  const grantable = (perm: string) => me.isOwner || (!me.ownerGrantOnly.includes(perm) && me.permissions.includes(perm))
  const groups = [...new Set(me.catalog.map((p) => p.group))]
  const activeDays = new Set(d.activeDays)
  const days = Array.from({ length: 30 }, (_, i) => new Date(now - (29 - i) * 86400000).toISOString().slice(0, 10))
  const tabs = [
    { id: 'overview', label: 'Overview', show: true },
    { id: 'access', label: 'Access', show: can('users.manage') || can('users.verify') },
    { id: 'moderation', label: 'Moderation', show: can('users.ban') || can('content.moderate') },
    { id: 'activity', label: 'Activity', show: true },
  ].filter((t) => t.show)
  const lasts = LENGTHS.find((l) => l.value === banHours)?.label

  return (
    <>
      <SheetHeader>
        <div className="amb-who">
          <PersonAvatar name={u.display_name || u.username} src={personPicture(u)} id={u.username} size="lg" decorative />
          <div className="amb-who-text">
            <SheetTitle className="amb-title">
              {u.display_name || u.username} <UserBadges username={u.username} role={u.role} verified={u.verified} size={16} />
            </SheetTitle>
            <SheetDescription className="amb-handle">
              @{u.username}
              {u.email ? ` · ${u.email}` : ''}
            </SheetDescription>
          </div>
        </div>
      </SheetHeader>
      <SheetBody className="amb">
        <p className="amb-facts">
          <span className="amb-status" data-tone={status.tone}>
            <span className="amb-dot" aria-hidden="true" />
            {status.label}
          </span>
          <span>{ROLE_WORD[u.role] ?? 'Member'}</span>
          <span>Joined {ago(u.created_at)}</span>
          <span>Signs in with {!u.auth_provider || u.auth_provider === 'manual' ? 'a password' : u.auth_provider === 'github' ? 'GitHub' : u.auth_provider === 'google' ? 'Google' : u.auth_provider}</span>
        </p>
        <div className="amb-acts">
          <Button variant="outline" size="sm" render={<Link to={`/profile/${encodeURIComponent(u.username)}`} />}>
            <Icon icon={ExternalLink} size={16} /> Profile
          </Button>
          {can('users.manage') && (
            <>
              <Button
                variant="outline"
                size="sm"
                disabled={!canAct}
                onClick={() =>
                  setPending({
                    title: `Sign @${u.username} out everywhere?`,
                    body: `Ends all ${d.sessions.length} active ${d.sessions.length === 1 ? 'session' : 'sessions'} and closes their realtime connection. They can sign in again.`,
                    label: 'Sign out everywhere',
                    run: () => act('signout', () => api.post(`${base}/signout`, {}), 'Signed out everywhere'),
                  })
                }
              >
                <Icon icon={LogOut} size={16} /> Sign out
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={!canAct || busy === 'reset-link'}
                onClick={async () => {
                  setBusy('reset-link')
                  try {
                    setResetLink((await api.post<{ link: string }>(`${base}/reset-link`, {})).link)
                  } catch (e) {
                    toast.error('Could not make a link', e instanceof ApiError ? e.message : undefined)
                  } finally {
                    setBusy(null)
                  }
                }}
              >
                <Icon icon={KeyRound} size={16} /> Reset link
              </Button>
            </>
          )}
          {can('users.ban') && !activeBan && (
            <Button variant="danger" size="sm" disabled={!canAct} onClick={() => setTab('moderation')}>
              Suspend or ban…
            </Button>
          )}
        </div>
        {resetLink && (
          <div className="amb-box">
            <p className="amb-hint">Send this to @{u.username} yourself (WhatsApp, email). It works once, for 24 hours, and older links stop working.</p>
            <div className="amb-inline">
              <input className="amb-input" readOnly value={resetLink} aria-label="Password reset link" onFocus={(e) => e.currentTarget.select()} />
              <Button variant="secondary" size="sm" onClick={() => void navigator.clipboard?.writeText(resetLink).then(() => toast.success('Link copied'))}>
                <Icon icon={ClipboardCopy} size={16} /> Copy
              </Button>
            </div>
          </div>
        )}
        {!canAct && !ownSelf && <p className="amb-hint">{u.role === 'owner' ? 'Nobody can act on the owner.' : 'You can only act on people below your own role.'}</p>}

        <Tabs value={tab} onValueChange={(v) => setTab(String(v))}>
          <TabsList variant="line">
            {tabs.map((t) => (
              <TabsTrigger key={t.id} value={t.id}>
                {t.label}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="overview" className="amb-pane">
            <dl className="amb-stats">
              {(
                [
                  ['Solved', d.stats.solved],
                  ['XP', d.stats.xp],
                  ['Submissions', d.stats.submissions],
                  ['GATE answers', d.stats.gate_attempts],
                  ['AI tokens', d.stats.ai_tokens],
                  ['Friends', d.stats.friends],
                  ['Reports', d.stats.reports_against],
                  ['Sessions', d.sessions.length],
                ] as const
              ).map(([label, v]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd className="tnum">{formatNumber(Number(v) || 0)}</dd>
                </div>
              ))}
            </dl>
            <Part title="Active days" hint={`${d.activeDays.length} of the last 30 days`}>
              <div className="amb-days" role="img" aria-label={`Active ${d.activeDays.length} of the last 30 days`}>
                {days.map((day) => (
                  <span key={day} title={day} data-on={activeDays.has(day) || undefined} />
                ))}
              </div>
            </Part>
            {u.bio && (
              <Part title="Bio">
                <p className="amb-hint">{u.bio}</p>
              </Part>
            )}
            <Part title="Joined">
              <p className="amb-hint">{when(u.created_at)}</p>
            </Part>
          </TabsContent>

          {(can('users.manage') || can('users.verify')) && (
            <TabsContent value="access" className="amb-pane">
              {can('users.manage') && (
                <Part title="Role" hint={me.isOwner ? 'Only you can make admins.' : 'You can give roles below your own.'}>
                  <Dropdown
                    aria-label="Role"
                    className="amb-role"
                    value={u.role}
                    disabled={!canAct || busy === 'role'}
                    onChange={(e) => {
                      const role = e.target.value
                      if (role === u.role) return
                      setPending({
                        title: `Make @${u.username} ${AN[role] ?? role}?`,
                        body: ROLE_NOTE[role] ?? 'They lose the defaults of their current role (individual grants stay).',
                        label: 'Change role',
                        run: () => act('role', () => api.post(`${base}/role`, { role }), `Role changed to ${role}`).then(refreshBadges),
                      })
                    }}
                  >
                    {roles.map((r) => (
                      <option key={r} value={r} disabled={!(assignable as string[]).includes(r)}>
                        {ROLE_WORD[r] ?? r}
                      </option>
                    ))}
                  </Dropdown>
                </Part>
              )}
              <Part title="Account">
                <ul className="amb-list">
                  {can('users.verify') && (
                    <Row title="Verified badge" hint="A blue seal next to their name everywhere.">
                      <Switch
                        aria-label="Verified badge"
                        checked={!!u.verified}
                        disabled={!(canAct || ownSelf) || busy === 'verify'}
                        onCheckedChange={(v) => void act('verify', () => api.post(`${base}/verify`, { verified: v }), v ? 'Verified' : 'Verification removed').then(refreshBadges)}
                      />
                    </Row>
                  )}
                  {can('users.verify') && u.role !== 'owner' && u.role !== 'admin' && (
                    <Row title="Early access" hint="May use the site while it is private.">
                      <Switch
                        aria-label="Early access"
                        checked={d.permissions.includes('early_access')}
                        disabled={!canAct || !grantable('early_access') || busy === 'early'}
                        onCheckedChange={(v) => void act('early', () => api.post(`${base}/early-access`, { enabled: v }), v ? 'Early access granted' : 'Early access removed')}
                      />
                    </Row>
                  )}
                  {can('users.manage') && (
                    <Row title="Profile" hint="Reset a broken or abusive picture or bio.">
                      <span className="amb-inline">
                        <Button variant="outline" size="sm" disabled={!(canAct || ownSelf) || busy === 'avatar'} onClick={() => void act('avatar', () => api.post(`${base}/reset`, { fields: ['avatar'] }), 'Picture reset')}>
                          Reset picture
                        </Button>
                        <Button variant="outline" size="sm" disabled={!(canAct || ownSelf) || busy === 'bio'} onClick={() => void act('bio', () => api.post(`${base}/reset`, { fields: ['bio'] }), 'Bio cleared')}>
                          Clear bio
                        </Button>
                      </span>
                    </Row>
                  )}
                </ul>
              </Part>
              {can('users.manage') &&
                groups.map((g) => (
                  <Part key={g} title={`Permissions: ${g}`}>
                    <ul className="amb-list">
                      {me.catalog
                        .filter((p) => p.group === g)
                        .map((p) => {
                          const own = d.overrides[p.key]
                          const off = !canAct || !grantable(p.key) || busy === `perm:${p.key}` || u.role === 'owner'
                          return (
                            <Row
                              key={p.key}
                              title={
                                <>
                                  {p.label}
                                  {own !== undefined && <span className="amb-own"> · {own ? 'given to them' : 'taken from them'}</span>}
                                  {me.ownerGrantOnly.includes(p.key) && <span className="amb-own"> · owner only</span>}
                                </>
                              }
                              hint={p.description}
                            >
                              <span className="amb-inline">
                                {own !== undefined && !off && (
                                  <button type="button" className="amb-link" aria-label={`Reset ${p.label} to the role's default`} onClick={() => void act(`perm:${p.key}`, () => api.put(`${base}/permissions`, { grants: { [p.key]: null } }), `${p.label} reset to the role default`)}>
                                    Reset
                                  </button>
                                )}
                                <Switch
                                  aria-label={p.label}
                                  checked={u.role === 'owner' || d.permissions.includes(p.key)}
                                  disabled={off}
                                  onCheckedChange={(v) => void act(`perm:${p.key}`, () => api.put(`${base}/permissions`, { grants: { [p.key]: v } }), `${p.label} ${v ? 'granted' : 'revoked'}`)}
                                />
                              </span>
                            </Row>
                          )
                        })}
                    </ul>
                  </Part>
                ))}
              {me.isOwner && u.role !== 'owner' && (
                <Part title="Danger zone">
                  <div className="amb-box amb-row">
                    <span className="amb-row-text">
                      <span className="amb-name">Delete account</span>
                      <span className="amb-hint">For good. Only the owner can.</span>
                    </span>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() =>
                        setPending({
                          title: `Delete @${u.username}?`,
                          body: 'This permanently removes the account, their sessions, friends, bookmarks and AI chats. It cannot be undone.',
                          label: 'Delete account',
                          danger: true,
                          typeToConfirm: u.username,
                          run: async () => {
                            if (await act('delete', () => api.delete(base, { body: { confirm: u.username } }), `@${u.username} deleted`)) onDeleted()
                          },
                        })
                      }
                    >
                      Delete…
                    </Button>
                  </div>
                </Part>
              )}
            </TabsContent>
          )}

          {(can('users.ban') || can('content.moderate')) && (
            <TabsContent value="moderation" className="amb-pane">
              {can('users.ban') &&
                (activeBan ? (
                  <Part title="Current ban">
                    <div className="amb-box amb-row">
                      <span className="amb-row-text">
                        <span className="amb-name">{status.label}</span>
                        <span className="amb-hint">
                          “{activeBan.reason}” · @{activeBan.created_by}, {ago(activeBan.created_at)}
                        </span>
                      </span>
                      <Button variant="outline" size="sm" disabled={!canAct || busy === 'unban'} onClick={() => void act('unban', () => api.post(`${base}/unban`, {}), 'Ban lifted')}>
                        Lift ban
                      </Button>
                    </div>
                  </Part>
                ) : (
                  <Part title="Suspend or ban" hint="Signs them out everywhere. They see the reason.">
                    <form
                      className="amb-form"
                      onSubmit={(e) => {
                        e.preventDefault()
                        if (!canAct || banReason.trim().length < 3) return
                        const ban = banKind === 'ban'
                        setPending({
                          title: `${ban ? 'Ban' : 'Suspend'} @${u.username}?`,
                          body: `${ban ? 'They lose access until the ban is lifted.' : `They lose access for ${lasts}.`} They'll see: “${banReason.trim()}”`,
                          label: ban ? 'Ban member' : 'Suspend member',
                          danger: true,
                          run: () =>
                            act('ban', () => api.post(`${base}/ban`, { kind: banKind, reason: banReason, hours: ban ? undefined : Number(banHours) }), ban ? 'Member banned' : 'Member suspended').then((ok) => ok && setBanReason('')),
                        })
                      }}
                    >
                      <span className="amb-inline">
                        <Segmented
                          label="Suspend or ban"
                          size="sm"
                          value={banKind}
                          onValueChange={setBanKind}
                          options={[
                            { value: 'suspend', label: 'Suspend', disabled: !canAct },
                            { value: 'ban', label: 'Ban', disabled: !canAct },
                          ]}
                        />
                        {banKind === 'suspend' && (
                          <Dropdown aria-label="For how long" className="amb-length" value={banHours} disabled={!canAct} onChange={(e) => setBanHours(e.target.value)}>
                            {LENGTHS.map((l) => (
                              <option key={l.value} value={l.value}>
                                For {l.label}
                              </option>
                            ))}
                          </Dropdown>
                        )}
                      </span>
                      <textarea className="amb-input" rows={3} value={banReason} onChange={(e) => setBanReason(e.target.value)} placeholder="Reason, shown to them" aria-label="Reason, shown to them" maxLength={500} disabled={!canAct} />
                      <Button type="submit" variant="danger" size="sm" disabled={!canAct || banReason.trim().length < 3}>
                        {banKind === 'ban' ? 'Ban member…' : 'Suspend member…'}
                      </Button>
                    </form>
                  </Part>
                ))}
              {can('content.moderate') && (
                <Part title="Warn" hint="A banner they have to acknowledge.">
                  <form
                    className="amb-inline"
                    onSubmit={(e) => {
                      e.preventDefault()
                      void act('warn', () => api.post(`${base}/warn`, { reason: warnReason }), 'Warning sent').then((ok) => ok && setWarnReason(''))
                    }}
                  >
                    <input className="amb-input" value={warnReason} onChange={(e) => setWarnReason(e.target.value)} placeholder="What should they change?" aria-label="Warning" maxLength={500} disabled={!canAct} />
                    <Button type="submit" variant="secondary" size="sm" disabled={!canAct || warnReason.trim().length < 3 || busy === 'warn'}>
                      Send
                    </Button>
                  </form>
                  {d.warnings.length > 0 && (
                    <ul className="amb-log">
                      {d.warnings.map((w) => (
                        <li key={w.id}>
                          <Icon icon={w.acknowledged_at ? Check : Clock} size={16} label={w.acknowledged_at ? 'Acknowledged' : 'Not seen yet'} />
                          <span className="amb-log-main">{w.reason}</span>
                          <span>
                            @{w.created_by} · {ago(w.created_at)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </Part>
              )}
              {d.bans.length > 0 && (
                <Part title="Ban history">
                  <ul className="amb-log">
                    {d.bans.map((b) => (
                      <li key={b.id}>
                        <span className="amb-log-main">
                          {b.kind === 'ban' ? 'Banned' : 'Suspended'}: {b.reason}
                        </span>
                        <span>{b.lifted_at ? `lifted ${ago(b.lifted_at)}` : ago(b.created_at)}</span>
                      </li>
                    ))}
                  </ul>
                </Part>
              )}
            </TabsContent>
          )}

          <TabsContent value="activity" className="amb-pane">
            <Part title="Recent submissions">
              {d.submissions.length === 0 ? (
                <p className="amb-hint">No submissions yet.</p>
              ) : (
                <ul className="amb-log">
                  {d.submissions.map((s) => (
                    <li key={s.id}>
                      <span className="amb-status amb-verdict" data-tone={s.verdict === 'AC' ? 'ok' : 'err'}>
                        <span className="amb-dot" aria-hidden="true" />
                        {s.verdict}
                      </span>
                      <span className="amb-log-main">{s.title ?? `#${s.id}`}</span>
                      <span>
                        {s.language} · {ago(s.submitted_at)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Part>
            <Part title="Sessions" hint="Where they are signed in. Session ids are hashed.">
              {d.sessions.length === 0 ? (
                <p className="amb-hint">Not signed in anywhere.</p>
              ) : (
                <ul className="amb-log">
                  {d.sessions.map((s) => (
                    <li key={s.id}>
                      <code className="amb-log-main">{s.id}</code>
                      <span>ends {ago(s.expires)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </Part>
            {d.history.length > 0 && (
              <Part title="What staff did">
                <ul className="amb-log">
                  {d.history.map((h) => (
                    <li key={h.id}>
                      <span className="amb-log-main">{auditLabel(h.action)}</span>
                      <span>
                        @{h.actor} · {ago(h.created_at)}
                      </span>
                    </li>
                  ))}
                </ul>
              </Part>
            )}
          </TabsContent>
        </Tabs>
      </SheetBody>

      <ConfirmDialog
        open={!!pending}
        onOpenChange={(o) => !o && setPending(null)}
        title={pending?.title ?? ''}
        description={pending?.body ?? ''}
        actionLabel={pending?.label ?? 'Confirm'}
        tone={pending?.danger ? 'danger' : 'primary'}
        confirmWord={pending?.typeToConfirm}
        onConfirm={() => pending?.run()}
      />
    </>
  )
}

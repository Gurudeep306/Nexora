/*
  Admin → Settings under Nexora Ink (docs/redesign/06 §F9), in five tabs
  (?tab=):
    General: the site's status (Public / Private / Maintenance, saves at
      once; Private asks first), the coming-soon line or the banner text,
      full maintenance with "Back by", and the Nexora Ink switch.
    Access: sign-ups, and the early-access list with Invite… and Revoke.
    Email: Brevo, Resend or off, the sealed key, the sender, a test.
    Appearance: only the default mode for new visitors (O8). The older
      look's other defaults are kept as they are on the server.
    Integrations: the iPad Notes Shortcut link, and what is set up
      elsewhere (Google and GitHub sign-in, Web Push), read-only.
  Everything calls the existing /api/admin/site endpoints.
*/
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Ellipsis, ExternalLink, Plus } from '@/components/icon/lucide'
import { Icon } from '@/components/icon/Icon'
import { Button } from '@/components/sc/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from '@/components/sc/dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/sc/dropdown-menu'
import { Segmented } from '@/components/sc/segmented'
import { SwitchField } from '@/components/sc/switch'
import { TabsNav, TabsNavLink } from '@/components/sc/tabs'
import { Avatar, useToast } from '@/components/ui'
import { useSite } from '@/context/SiteContext'
import { useTheme } from '@/context/ThemeContext'
import { useApi } from '@/hooks/useApi'
import { api, ApiError } from '@/lib/api'
import { ago } from '../../format'
import type { SiteAdmin } from '../../types'
import { SETTINGS_TABS, charCount, defaultBackBy, emailStatus, istClock, nextIst, siteStatus, statusCalls, tabFrom, type SiteStatus } from './settings'
import './set-ink.css'

type Site = SiteAdmin & { integrations?: { google: boolean; github: boolean; push: boolean } }
type Ink = 'off' | 'staff' | 'on'
const errText = (e: unknown) => (e instanceof ApiError ? e.message : 'Try again.')

export function SettingsInk() {
  const [params] = useSearchParams()
  const tab = tabFrom(params.get('tab'))
  const { data, loading, error, refetch } = useApi(() => api.get<Site>('/api/admin/site'), [])
  const href = (id: string) => {
    const p = new URLSearchParams(params)
    if (id === 'general') p.delete('tab')
    else p.set('tab', id)
    const q = p.toString()
    return q ? `?${q}` : '.'
  }
  return (
    <div className="set-ink">
      <TabsNav label="Settings" className="set-tabs">
        {SETTINGS_TABS.map((t) => (
          <TabsNavLink key={t.id} current={t.id === tab} render={<Link to={href(t.id)} replace />}>
            {t.label}
          </TabsNavLink>
        ))}
      </TabsNav>
      {tab === 'email' ? (
        <EmailTab />
      ) : tab === 'appearance' ? (
        <AppearanceTab />
      ) : loading && !data ? (
        <div className="set-skel" aria-busy="true" />
      ) : error || !data ? (
        <div className="set-part">
          <p className="set-muted">Couldn&rsquo;t load the settings. {error}</p>
          <Button variant="secondary" size="sm" onClick={refetch}>
            Try again
          </Button>
        </div>
      ) : tab === 'access' ? (
        <AccessTab data={data} refetch={refetch} />
      ) : tab === 'integrations' ? (
        <IntegrationsTab data={data} refetch={refetch} />
      ) : (
        <GeneralTab data={data} refetch={refetch} />
      )}
    </div>
  )
}

/** Runs one change, says so, and reloads. */
function useAct(refetch: () => void) {
  const toast = useToast()
  const [busy, setBusy] = useState<string | null>(null)
  const act = async (id: string, fn: () => Promise<unknown>, done: string) => {
    setBusy(id)
    try {
      await fn()
      toast.success(done)
      refetch()
      return true
    } catch (e) {
      toast.error('Could not save that', errText(e))
      return false
    } finally {
      setBusy(null)
    }
  }
  return { busy, act }
}

function Part({ id, title, line, action, children }: { id: string; title: string; line?: string; action?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <section className="set-part" aria-labelledby={id}>
      <header className="set-part-head">
        <div>
          <h2 id={id}>{title}</h2>
          {line && <p>{line}</p>}
        </div>
        {action}
      </header>
      {children}
    </section>
  )
}

const STATUS_LINE: Record<SiteStatus, string> = {
  public: 'Anyone can visit and sign up.',
  private: 'The public sees the coming-soon page. You, staff and early-access members still get in, and the sign-in page stays open.',
  maintenance: 'A banner shows above every page. Turn on full maintenance to close the site for a while.',
}
const INK_DONE: Record<Ink, string> = { off: 'Nexora Ink off', staff: 'Nexora Ink on for staff', on: 'Nexora Ink on for everyone' }

function GeneralTab({ data, refetch }: { data: Site; refetch: () => void }) {
  const { busy, act } = useAct(refetch)
  const s = data.settings
  const status = siteStatus(s)
  const [asking, setAsking] = useState<SiteStatus | null>(null)
  const [askInk, setAskInk] = useState(false)
  const [askFull, setAskFull] = useState(false)
  const [line, setLine] = useState<string | null>(null)
  const [banner, setBanner] = useState<string | null>(null)
  const [backByDraft, setBackBy] = useState<string | null>(null)
  const message = line ?? s.private_mode.message
  const bannerText = banner ?? s.maintenance.message
  const backBy = backByDraft ?? (s.maintenance.backBy ? istClock(s.maintenance.backBy) : defaultBackBy())
  const count = charCount(message.length, 280)

  const go = (to: SiteStatus) =>
    act(
      'status',
      async () => {
        for (const c of statusCalls(s, to)) await api.put(c.path, c.body)
      },
      to === 'private' ? 'Site is private' : to === 'maintenance' ? 'Maintenance banner on' : 'Site is public',
    )

  return (
    <>
      <Part id="set-status-h" title="Site status" line={STATUS_LINE[status]}>
        <Segmented<SiteStatus>
          label="Site status"
          value={status}
          options={[
            { value: 'public', label: 'Public' },
            { value: 'private', label: 'Private' },
            { value: 'maintenance', label: 'Maintenance' },
          ]}
          onValueChange={(v) => (v === 'private' ? setAsking('private') : void go(v))}
        />
        {!s.owner_username && <p className="set-warn">No owner is configured, so private mode can&rsquo;t take effect.</p>}
        {status === 'private' && (
          <form
            className="set-form"
            onSubmit={(e) => {
              e.preventDefault()
              void act('line', () => api.put('/api/admin/site/private-mode', { enabled: true, message }), 'Message saved').then((ok) => ok && setLine(null))
            }}
          >
            <label className="set-field">
              <span className="set-field-row">
                The line on the coming-soon page
                <span className="tnum" data-warn={count.warn || undefined}>
                  {count.text}
                </span>
              </span>
              <textarea value={message} onChange={(e) => setLine(e.target.value)} maxLength={280} rows={3} />
            </label>
            <div className="set-inline">
              <Button type="submit" variant="secondary" size="sm" loading={busy === 'line'} disabled={message === s.private_mode.message}>
                Save message
              </Button>
              <a className="set-link" href="/?preview" target="_blank" rel="noreferrer">
                Preview the page
                <Icon icon={ExternalLink} size={16} />
              </a>
            </div>
          </form>
        )}
        {status === 'maintenance' && (
          <div className="set-form">
            <form
              className="set-inline"
              onSubmit={(e) => {
                e.preventDefault()
                void act('banner', () => api.put('/api/admin/site/maintenance', { enabled: true, message: bannerText, full: s.maintenance.full }), 'Banner saved').then((ok) => ok && setBanner(null))
              }}
            >
              <label className="set-field set-grow">
                <span>Banner text</span>
                <input value={bannerText} onChange={(e) => setBanner(e.target.value)} maxLength={280} placeholder="The judge is slow; we're on it" />
              </label>
              <Button type="submit" variant="secondary" size="sm" loading={busy === 'banner'} disabled={bannerText === s.maintenance.message}>
                Save banner
              </Button>
            </form>
            <SwitchField
              className="set-switch"
              label="Full maintenance"
              description={s.maintenance.full ? `On: members see a 503 page, back by ${backBy} IST. Staff can still sign in.` : "Serves a 503 page with a 'back at' time; search engines keep your pages."}
              checked={s.maintenance.full}
              disabled={busy === 'full'}
              onCheckedChange={(v) =>
                v
                  ? /^\d\d:\d\d$/.test(backBy) && setAskFull(true)
                  : void act('full', () => api.put('/api/admin/site/maintenance', { enabled: s.maintenance.enabled, message: s.maintenance.message, full: false }), 'Site is open again')
              }
            />
            {!s.maintenance.full && (
              <label className="set-field set-narrow">
                <span>Back by (IST)</span>
                <input type="time" value={backBy} onChange={(e) => setBackBy(e.target.value)} />
              </label>
            )}
          </div>
        )}
        {data.ownerSource && (
          <p className="set-muted">
            Owner @{s.owner_username}, set by {data.ownerSource === 'env' ? 'OWNER_USERNAME' : data.ownerSource === 'cli' ? 'the admin command' : 'config/site.json'}.
          </p>
        )}
      </Part>

      <Part id="set-ink-h" title="Nexora Ink" line="The new look, built in steps. Staff: only staff see it (open any page with ?ink=0 to compare). On: everyone sees it.">
        <Segmented<Ink>
          label="Nexora Ink"
          value={(s.ui_ink ?? 'off') as Ink}
          options={[
            { value: 'off', label: 'Off' },
            { value: 'staff', label: 'Staff' },
            { value: 'on', label: 'On' },
          ]}
          onValueChange={(v) => (v === 'on' ? setAskInk(true) : void act('ink', () => api.put('/api/admin/site/ui-ink', { mode: v }), INK_DONE[v]))}
        />
      </Part>

      <Ask
        open={asking === 'private'}
        title="Make NexoraGuru private?"
        body="Members not on the invite list will see the Coming soon page. Signed-in members are shown it on their next click."
        confirm="Go private"
        busy={busy === 'status'}
        onClose={() => setAsking(null)}
        onConfirm={async () => {
          if (await go('private')) setAsking(null)
        }}
      />
      <Ask
        open={askFull}
        title="Turn on full maintenance?"
        body={`Everyone except staff gets the "being updated" page, back by ${backBy} IST. Members who are signed in see it on their next click.`}
        confirm="Turn on"
        danger
        busy={busy === 'full'}
        onClose={() => setAskFull(false)}
        onConfirm={async () => {
          const ok = await act('full', () => api.put('/api/admin/site/maintenance', { enabled: s.maintenance.enabled, message: s.maintenance.message, full: true, backBy: nextIst(backBy) }), 'Full maintenance on')
          if (ok) {
            setAskFull(false)
            setBackBy(null)
          }
        }}
      />
      <Ask
        open={askInk}
        title="Show Nexora Ink to everyone?"
        body="Every member sees the new look on their next page. You can switch back to Staff or Off at any time."
        confirm="Show to everyone"
        busy={busy === 'ink'}
        onClose={() => setAskInk(false)}
        onConfirm={async () => {
          if (await act('ink', () => api.put('/api/admin/site/ui-ink', { mode: 'on' }), INK_DONE.on)) setAskInk(false)
        }}
      />
    </>
  )
}

function Ask({ open, title, body, confirm, danger, busy, onClose, onConfirm }: { open: boolean; title: string; body: string; confirm: string; danger?: boolean; busy: boolean; onClose: () => void; onConfirm: () => void }) {
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent size="sm">
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{body}</DialogDescription>
        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant={danger ? 'danger-solid' : 'primary'} loading={busy} onClick={onConfirm}>
            {confirm}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function AccessTab({ data, refetch }: { data: Site; refetch: () => void }) {
  const { busy, act } = useAct(refetch)
  const s = data.settings
  const [inviting, setInviting] = useState(false)
  const [entry, setEntry] = useState('')
  const [note, setNote] = useState('')
  const count = data.earlyAccess.length + data.allowlist.length
  return (
    <>
      <Part id="set-signup-h" title="Sign-ups" line={data.privateActive ? 'Invite only while the site is private.' : s.registrations.open ? 'Anyone can create an account.' : 'Only invited people can create an account.'}>
        <Segmented<'open' | 'invite'>
          label="Sign-ups"
          value={s.registrations.open ? 'open' : 'invite'}
          options={[
            { value: 'open', label: 'Open' },
            { value: 'invite', label: 'Invite only' },
          ]}
          onValueChange={(v) => void act('reg', () => api.put('/api/admin/site/registrations', { open: v === 'open' }), v === 'open' ? 'Sign-ups open' : 'Sign-ups by invite only')}
        />
      </Part>

      <Part
        id="set-early-h"
        title="Early access"
        line="People invited by username or email can sign up and get in while the site is private."
        action={
          <Button variant="secondary" size="sm" onClick={() => setInviting(true)}>
            <Icon icon={Plus} size={16} />
            Invite…
          </Button>
        }
      >
        {count === 0 ? (
          <p className="set-muted">No invites yet. People you invite appear here.</p>
        ) : (
          <ul className="set-rows">
            {data.earlyAccess.map((u) => (
              <li key={`u${u.username}`} className="set-row">
                <Avatar seed={u.username} avatar={u.avatar} src={u.avatar_url} name={u.username} size="xs" ring={false} />
                <div className="set-row-main">
                  <span className="set-row-name">@{u.username}</span>
                  <span className="set-row-sub">Member with early access · by @{u.granted_by}</span>
                </div>
                <span className="set-menu-gap" aria-hidden="true" />
              </li>
            ))}
            {data.allowlist.map((a) => (
              <li key={`a${a.entry}`} className="set-row">
                <span className="set-mono" aria-hidden="true">
                  {a.entry.slice(0, 1).toUpperCase()}
                </span>
                <div className="set-row-main">
                  <span className="set-row-name">{a.entry}</span>
                  <span className="set-row-sub">
                    {a.note ? `${a.note} · ` : ''}invited by @{a.created_by} {ago(a.created_at)}
                  </span>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label={`More for ${a.entry}`} />}>
                    <Icon icon={Ellipsis} size={16} />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem variant="destructive" disabled={busy !== null} onClick={() => void act(`rm${a.entry}`, () => api.delete(`/api/admin/site/allowlist/${encodeURIComponent(a.entry)}`), 'Invite revoked')}>
                      Revoke
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </li>
            ))}
          </ul>
        )}
      </Part>

      <Part id="set-map-h" title="Who sees each part of the site" line="Everyone, members, staff or hidden, set per part." action={<Link className="set-link" to="/admin/sitemap">Site map</Link>} />

      <Dialog open={inviting} onOpenChange={(o) => !o && setInviting(false)}>
        <DialogContent size="sm">
          <DialogTitle>Invite someone</DialogTitle>
          <DialogDescription>They can sign up and get in while the site is private.</DialogDescription>
          <form
            className="set-form"
            onSubmit={async (e) => {
              e.preventDefault()
              const ok = await act('allow', () => api.post('/api/admin/site/allowlist', { entry: entry.trim(), note }), `${entry.trim()} invited`)
              if (ok) {
                setInviting(false)
                setEntry('')
                setNote('')
              }
            }}
          >
            <label className="set-field">
              <span>Username or email</span>
              <input value={entry} onChange={(e) => setEntry(e.target.value)} autoComplete="off" spellCheck={false} required />
            </label>
            <label className="set-field">
              <span>Note (optional)</span>
              <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={120} />
            </label>
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setInviting(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" loading={busy === 'allow'} disabled={entry.trim().length < 2}>
                Invite
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}

type EmailSettings = {
  provider: 'brevo' | 'resend' | null
  fromEmail: string
  fromName: string
  keyLast4: string
  configured: boolean
  providers: { id: 'brevo' | 'resend'; name: string; free: string }[]
}

function EmailTab() {
  const { data, loading, error, refetch } = useApi(() => api.get<{ email: EmailSettings }>('/api/admin/site/email'), [])
  if (loading && !data) return <div className="set-skel" aria-busy="true" />
  if (error || !data)
    return (
      <div className="set-part">
        <p className="set-muted">Couldn&rsquo;t load the email settings. {error}</p>
        <Button variant="secondary" size="sm" onClick={refetch}>
          Try again
        </Button>
      </div>
    )
  const e = data.email
  return <EmailForm key={`${e.provider}|${e.fromEmail}|${e.fromName}|${e.keyLast4}`} s={e} refetch={refetch} />
}

function EmailForm({ s, refetch }: { s: EmailSettings; refetch: () => void }) {
  const toast = useToast()
  const [provider, setProvider] = useState<'' | 'brevo' | 'resend'>(s.provider ?? '')
  const [fromEmail, setFromEmail] = useState(s.fromEmail)
  const [fromName, setFromName] = useState(s.fromName || 'NexoraGuru')
  const [apiKey, setApiKey] = useState('')
  const [replacing, setReplacing] = useState(!s.keyLast4)
  const [testTo, setTestTo] = useState('')
  const [busy, setBusy] = useState<string | null>(null)
  const st = emailStatus(s)
  const changed = provider !== (s.provider ?? '') || fromEmail !== s.fromEmail || fromName !== (s.fromName || 'NexoraGuru') || !!apiKey
  const save = async () => {
    setBusy('save')
    try {
      await api.put('/api/admin/site/email', { provider: provider || null, fromEmail, fromName, apiKey: apiKey || undefined })
      toast.success(provider ? 'Email saved' : 'Email turned off')
      refetch()
    } catch (err) {
      toast.error('Could not save that', errText(err))
    } finally {
      setBusy(null)
    }
  }
  const test = async () => {
    setBusy('test')
    try {
      await api.post('/api/admin/site/email/test', { to: testTo })
      toast.success('Test sent', `Check ${testTo}.`)
    } catch (err) {
      toast.error('The test didn’t send', errText(err))
    } finally {
      setBusy(null)
    }
  }
  const choices = [{ id: '' as const, name: 'Off', free: 'Staff make reset links in the user panel' }, ...s.providers.map((p) => ({ ...p, free: `Free: ${p.free}` }))]
  return (
    <Part
      id="set-email-h"
      title="Email"
      line="Where password reset links are sent from. The key is sealed on the server; only its last four characters come back."
      action={
        <span className="set-status" data-tone={st.tone}>
          <span className="set-dot" aria-hidden="true" />
          {st.label}
        </span>
      }
    >
      <p className="set-muted">{st.line}</p>
      <form
        className="set-form"
        onSubmit={(ev) => {
          ev.preventDefault()
          void save()
        }}
      >
        <fieldset className="set-choices">
          <legend className="set-label">Service</legend>
          {choices.map((c) => (
            <label key={c.id || 'off'} className="set-choice" data-on={provider === c.id || undefined}>
              <input type="radio" name="set-email-provider" value={c.id} checked={provider === c.id} onChange={() => setProvider(c.id)} />
              <span className="set-choice-name">{c.name}</span>
              <span className="set-choice-sub">{c.free}</span>
            </label>
          ))}
        </fieldset>
        {provider && (
          <>
            <div className="set-field">
              <span>API key</span>
              {replacing ? (
                <input type="password" aria-label="API key" value={apiKey} onChange={(e) => setApiKey(e.target.value)} autoComplete="off" spellCheck={false} placeholder="Paste the key" />
              ) : (
                <span className="set-sealed">
                  <span aria-label={`Key ending ${s.keyLast4}`}>•••• {s.keyLast4}</span>
                  <Button type="button" variant="ghost" size="sm" onClick={() => setReplacing(true)}>
                    Replace key…
                  </Button>
                </span>
              )}
            </div>
            <div className="set-grid">
              <label className="set-field">
                <span>Sender name</span>
                <input value={fromName} onChange={(e) => setFromName(e.target.value)} maxLength={60} />
              </label>
              <label className="set-field">
                <span>Sender address</span>
                <input type="email" value={fromEmail} onChange={(e) => setFromEmail(e.target.value)} placeholder="hello@nexoraguru.in" />
              </label>
            </div>
          </>
        )}
        <div className="set-inline">
          <Button type="submit" variant="secondary" size="sm" loading={busy === 'save'} disabled={!changed}>
            {provider ? 'Save email' : 'Turn email off'}
          </Button>
        </div>
      </form>
      {s.configured && !changed && (
        <form
          className="set-inline"
          onSubmit={(ev) => {
            ev.preventDefault()
            void test()
          }}
        >
          <label className="set-field set-grow">
            <span>Send a test email to</span>
            <input type="email" value={testTo} onChange={(e) => setTestTo(e.target.value)} required />
          </label>
          <Button type="submit" variant="ghost" size="sm" loading={busy === 'test'}>
            Send test
          </Button>
        </form>
      )}
    </Part>
  )
}

function AppearanceTab() {
  const toast = useToast()
  const { status, refresh } = useSite()
  const { setAppearance } = useTheme()
  const [busy, setBusy] = useState(false)
  const cfg = (status?.themeConfig ?? {}) as Record<string, unknown>
  const mode = cfg.mode === 'light' ? 'light' : 'dark'
  const save = async (m: 'dark' | 'light') => {
    setBusy(true)
    try {
      // The older look's other defaults go back unchanged; only the mode changes.
      await api.put('/api/admin/site/theme-config', { ...cfg, mode: m })
      setAppearance(m)
      toast.success(m === 'dark' ? 'New visitors start in dark' : 'New visitors start in light')
      void refresh()
    } catch (e) {
      toast.error('Could not save that', errText(e))
    } finally {
      setBusy(false)
    }
  }
  return (
    <Part id="set-look-h" title="Appearance" line="The mode a new visitor sees first. Everyone can change it for themselves in Appearance.">
      <Segmented<'dark' | 'light'>
        label="Default mode for new visitors"
        value={mode}
        options={[
          { value: 'dark', label: 'Dark' },
          { value: 'light', label: 'Light' },
        ]}
        onValueChange={(v) => !busy && void save(v)}
      />
    </Part>
  )
}

function IntegrationsTab({ data, refetch }: { data: Site; refetch: () => void }) {
  const { busy, act } = useAct(refetch)
  const saved = data.settings.notes_shortcut_url ?? ''
  const [draft, setDraft] = useState<string | null>(null)
  const url = draft ?? saved
  const ig = data.integrations
  const rows: { name: string; ok: boolean | undefined; on: string; off: string }[] = [
    { name: 'Google sign-in', ok: ig?.google, on: 'Ready', off: 'Not set up (GOOGLE_CLIENT_ID on the server)' },
    { name: 'GitHub sign-in', ok: ig?.github, on: 'Ready', off: 'Not set up: members see "Not set up on this site yet" (GITHUB_CLIENT_ID on the server)' },
    { name: 'Web Push keys', ok: ig?.push, on: 'Ready', off: 'Made on the first notification' },
  ]
  return (
    <>
      <Part
        id="set-notes-h"
        title="iPad Notes shortcut"
        line={saved ? 'Members add this Shortcut to send pages from the iPad Notes app.' : 'Not set: members can’t finish connecting iPad Notes. Build the Shortcut once, then paste its iCloud link.'}
        action={
          <a className="set-link" href="https://github.com/Gurudeep306/Nexora/blob/main/docs/hand/NOTES_SHORTCUT.md" target="_blank" rel="noreferrer">
            How to make it
            <Icon icon={ExternalLink} size={16} />
          </a>
        }
      >
        <form
          className="set-inline"
          onSubmit={(e) => {
            e.preventDefault()
            void act('shortcut', () => api.put('/api/admin/site/notes-shortcut', { url: url.trim() || null }), url.trim() ? 'Shortcut link saved' : 'Shortcut link removed').then((ok) => ok && setDraft(null))
          }}
        >
          <label className="set-field set-grow">
            <span>iCloud link of the Shortcut</span>
            <input value={url} onChange={(e) => setDraft(e.target.value)} placeholder="https://www.icloud.com/shortcuts/…" maxLength={200} inputMode="url" spellCheck={false} />
          </label>
          <Button type="submit" variant="secondary" size="sm" loading={busy === 'shortcut'} disabled={url === saved}>
            Save link
          </Button>
        </form>
      </Part>
      <Part id="set-ext-h" title="Set up elsewhere" line="Read-only: these come from the server's settings.">
        <ul className="set-rows">
          {rows.map((r) => (
            <li key={r.name} className="set-row set-row-plain">
              <div className="set-row-main">
                <span className="set-row-name">{r.name}</span>
              </div>
              <span className="set-status" data-tone={r.ok ? 'ok' : 'off'}>
                <span className="set-dot" aria-hidden="true" />
                {r.ok === undefined ? 'Unknown' : r.ok ? r.on : r.off}
              </span>
            </li>
          ))}
        </ul>
      </Part>
    </>
  )
}

/*
  Settings in Nexora Ink (docs/redesign/06 E0): every personal setting at its
  own address (/settings/<page>), a nav with a search on wide screens, the
  list first on phones (like a phone's own settings). The old one-page forms
  keep their API calls and move into the page they belong to.
*/
import { lazy, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link, Navigate, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Button } from '@/components/sc/button'
import { ConfirmDialog } from '@/components/sc/confirm-dialog'
import { PictureCard } from '@/components/account/PictureCard'
import { ProfileForm } from '@/components/account/ProfileForm'
import { LinkedAccounts } from '@/components/account/LinkedAccounts'
import { HandlesForm } from '@/components/account/HandlesForm'
import { PreferencesForm } from '@/components/account/PreferencesForm'
import type { LanguageOption, ProfileUser } from '@/components/account/types'
import { useAuth } from '@/context/AuthContext'
import { useTheme } from '@/context/ThemeContext'
import { api, ApiError } from '@/lib/api'
import { DESKTOP_DOWNLOADS, detectDesktopOs, inDesktopApp } from '@/lib/desktopApp'
import { Row, RowsSkeleton, Section, SettingsProvider, useSettings } from './kit'
import { OLD_TABS, PAGE_IDS, SETTINGS_PAGES, searchSettings, type SettingsPageId } from './registry'
import SecurityPage from './SecurityPage'
import { NotificationsPage, PrivacyPage } from './ChoicesPages'
import './settings-ink.css'

const VoiceSettings = lazy(() => import('@/voice/VoiceSettings').then((m) => ({ default: m.VoiceSettings })))
const LAST_KEY = 'nexora:settings-last'
const PHONE = '(max-width: 767px)'

/** Read at the first render too, so a phone never flashes the desktop redirect. */
function usePhone() {
  const [phone, setPhone] = useState(() => typeof window !== 'undefined' && !!window.matchMedia?.(PHONE).matches)
  useEffect(() => {
    const m = window.matchMedia(PHONE)
    const on = () => setPhone(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  return phone
}

function useProfileUser(): ProfileUser | null {
  const { user } = useAuth()
  const [nowIso] = useState(() => new Date().toISOString())
  return useMemo(() => {
    if (!user) return null
    const str = (v: unknown) => (typeof v === 'string' ? v : null)
    return {
      username: user.username,
      display_name: str(user.display_name),
      avatar: str(user.avatar),
      avatar_url: str(user.avatar_url),
      bio: str(user.bio),
      status: str(user.status) ?? 'offline',
      role: str(user.role) ?? 'member',
      auth_provider: str(user.auth_provider) ?? 'manual',
      email: str(user.email),
      last_seen: str(user.last_seen),
      created_at: str(user.created_at) ?? nowIso,
    }
  }, [user, nowIso])
}

/** The old forms keep their own look inside a plain wrapper until their own rewrite. */
function Form({ children }: { children: ReactNode }) {
  return <div className="st-form">{children}</div>
}

function ProfilePage({ user }: { user: ProfileUser }) {
  return (
    <>
      <Section id="picture" title="Picture" line="Shown beside your name across the site.">
        <Form>
          <PictureCard user={user} />
        </Form>
      </Section>
      <Section id="about" title="About you" line="Your name, username, bio and email." action={<Link className="st-btn-link" to={`/u/${encodeURIComponent(user.username)}`}>See your public profile</Link>}>
        <Form>
          <ProfileForm user={user} />
        </Form>
      </Section>
    </>
  )
}

function AppearancePage() {
  const { mode, setAppearance } = useTheme()
  return (
    <>
      <Section id="mode" title="Light or dark" line="Saved to your account.">
        <div className="st-modes" role="radiogroup" aria-label="Appearance">
          {(['light', 'dark'] as const).map((m) => (
            <button key={m} type="button" role="radio" aria-checked={mode === m} className="st-mode" data-mode-card={m} onClick={() => setAppearance(m)}>
              <span className="st-mode-swatch" aria-hidden="true">
                <span />
                <span />
              </span>
              {m === 'light' ? 'Light' : 'Dark'}
            </button>
          ))}
        </div>
      </Section>
      <Section id="more-look" title="Text size and fonts" line="The rest of the look, for now on its own page.">
        <Row label="Text size, reading font and the Dock">
          <Link className="st-btn-link" to="/theme">
            Open Appearance
          </Link>
        </Row>
      </Section>
    </>
  )
}

function LearningPage() {
  const { settings, reload } = useSettings()
  if (!settings) return <RowsSkeleton rows={5} />
  return (
    <Section id="editor" title="Learning and editor" line="The code editor, your daily goal, sounds and popups.">
      <Form>
        <PreferencesForm settings={settings} onSaved={reload} />
      </Form>
    </Section>
  )
}

function JudgesPage() {
  const { settings, reload } = useSettings()
  const [languages, setLanguages] = useState<LanguageOption[]>([])
  useEffect(() => {
    api
      .get<LanguageOption[]>('/api/languages')
      .then((l) => setLanguages(Array.isArray(l) ? l : []))
      .catch(() => setLanguages([]))
  }, [])
  return (
    <>
      <Section id="judges" title="Linked judges" line="Prove a handle is yours and your solves sync here.">
        <Form>
          <LinkedAccounts />
        </Form>
      </Section>
      <Section id="handles" title="Handles and languages" line="What the solver uses.">
        <Form>{settings ? <HandlesForm settings={settings} languages={languages} onSaved={reload} /> : <RowsSkeleton rows={3} />}</Form>
      </Section>
    </>
  )
}

function DesktopPage() {
  const os = detectDesktopOs()
  if (inDesktopApp())
    return (
      <Section id="app-download" title="Desktop app" line="You are using the app. It updates itself.">
        <Row label="NexoraGuru for Mac and Windows" description="New versions install the next time the app starts." />
      </Section>
    )
  const order = os === 'windows' ? (['windows', 'mac'] as const) : (['mac', 'windows'] as const)
  return (
    <Section id="app-download" title="Get the app" line="NexoraGuru for Mac and Windows. It updates itself.">
      {order.map((k, i) => (
        <Row key={k} label={k === 'mac' ? 'Mac' : 'Windows'} description={i === 0 && os ? 'This computer' : undefined}>
          <a className={i === 0 && os ? 'st-btn-primary' : 'st-btn-link'} href={DESKTOP_DOWNLOADS[k]}>
            Download
          </a>
        </Row>
      ))}
      <Row label="Or keep using the site in your browser." />
    </Section>
  )
}

function DataPage() {
  const { user } = useAuth()
  const { settings } = useSettings()
  const [syncMsg, setSyncMsg] = useState<string | null>(null)
  const [busy, setBusy] = useState<'sync' | 'export' | null>(null)
  const exportData = async () => {
    setBusy('export')
    try {
      const q = { query: { username: user?.username || undefined } }
      const [stats, bookmarks] = await Promise.all([api.get<unknown>('/api/stats', q), api.get<unknown>('/api/bookmarks', q)])
      const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), username: user?.username, settings, stats, bookmarks }, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `nexoraguru-${user?.username ?? 'me'}-${new Date().toISOString().slice(0, 10)}.json`
      a.click()
      URL.revokeObjectURL(url)
    } finally {
      setBusy(null)
    }
  }
  const sync = async () => {
    setBusy('sync')
    setSyncMsg(null)
    try {
      const r = await api.post<{ synced?: number; total?: number; message?: string }>('/api/sync-solved')
      setSyncMsg(r.message ?? `Synced ${r.synced ?? 0} of ${r.total ?? 0}.`)
    } catch (e) {
      setSyncMsg(e instanceof ApiError ? e.message : 'Couldn’t sync. Set your Codeforces handle first.')
    } finally {
      setBusy(null)
    }
  }
  return (
    <Section title="Your data" line="What you have done here is yours.">
      <Row id="download" label="Download my data" description="Your settings, progress and bookmarks as one file.">
        <Button variant="secondary" size="sm" loading={busy === 'export'} onClick={() => void exportData()}>
          Download
        </Button>
      </Row>
      <Row id="sync" label="Sync solved problems from judges" description={syncMsg ?? 'Brings in what you solved on your linked judges.'}>
        <Button variant="secondary" size="sm" loading={busy === 'sync'} onClick={() => void sync()}>
          Sync now
        </Button>
      </Row>
    </Section>
  )
}

function DangerPage({ user }: { user: ProfileUser }) {
  const { refresh } = useAuth()
  const navigate = useNavigate()
  const [resetMsg, setResetMsg] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [typed, setTyped] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const needsPassword = user.auth_provider === 'manual'
  const del = async () => {
    setBusy(true)
    setErr(null)
    try {
      await api.delete('/api/me', { body: { confirm: typed, ...(needsPassword ? { password } : {}) } })
      await refresh().catch(() => {})
      navigate('/', { replace: true })
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : 'Couldn’t delete the account. Try again.')
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <Section id="reset" title="Reset all progress" line="Lessons, solves, your review queue and GATE answers are erased. Your account stays.">
        <Row label="Reset all progress" description={resetMsg ?? <Link to="/settings/data">Download your data first</Link>}>
          <ConfirmDialog
            trigger={
              <Button variant="outline" size="sm" className="st-danger-text">
                Reset all progress…
              </Button>
            }
            title="Reset all progress?"
            description="Every lesson, solve, review card and GATE answer is erased. This can’t be undone."
            actionLabel="Reset all progress"
            confirmWord="reset my progress"
            onConfirm={async () => {
              try {
                await api.post('/api/reset-progress')
                setResetMsg('Your progress was reset.')
                await refresh().catch(() => {})
              } catch (e) {
                setResetMsg(e instanceof ApiError ? e.message : 'Couldn’t reset. Try again.')
              }
            }}
          />
        </Row>
      </Section>
      <Section id="delete" title="Delete account" line="Your profile, progress, messages and devices are deleted at once. Public posts, solutions and videos stay, shown as “deleted member”.">
        {!deleting ? (
          <Row label="Delete account">
            <Button variant="outline" size="sm" className="st-danger-text" onClick={() => setDeleting(true)}>
              Delete account…
            </Button>
          </Row>
        ) : (
          <form
            className="st-delete"
            onSubmit={(e) => {
              e.preventDefault()
              void del()
            }}
          >
            <p>This can’t be undone. There is no waiting period.</p>
            {needsPassword && (
              <label>
                Your password
                <input className="st-input" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
              </label>
            )}
            <label>
              Type your username, <strong>{user.username}</strong>, to confirm
              <input className="st-input" autoComplete="off" spellCheck={false} value={typed} onChange={(e) => setTyped(e.target.value)} />
            </label>
            {err && (
              <p className="st-row-err" role="alert">
                {err}
              </p>
            )}
            <div className="st-delete-actions">
              <Button type="button" variant="ghost" size="sm" onClick={() => setDeleting(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="danger" size="sm" loading={busy} disabled={typed !== user.username || (needsPassword && !password)}>
                Delete account
              </Button>
            </div>
          </form>
        )}
      </Section>
    </>
  )
}

function Body({ page, user }: { page: SettingsPageId; user: ProfileUser }) {
  switch (page) {
    case 'profile':
      return <ProfilePage user={user} />
    case 'security':
      return <SecurityPage user={user} />
    case 'notifications':
      return <NotificationsPage />
    case 'privacy':
      return <PrivacyPage />
    case 'appearance':
      return <AppearancePage />
    case 'learning':
      return <LearningPage />
    case 'voice':
      return (
        <Section id="voice" title="Voice" line="The voice that reads lessons to you, and Guru on this device.">
          <Form>
            <Suspense fallback={<RowsSkeleton rows={3} />}>
              <VoiceSettings />
            </Suspense>
          </Form>
        </Section>
      )
    case 'judges':
      return <JudgesPage />
    case 'desktop':
      return <DesktopPage />
    case 'data':
      return <DataPage />
    case 'danger':
      return <DangerPage user={user} />
  }
}

function Nav({ current }: { current: SettingsPageId | null }) {
  const [q, setQ] = useState('')
  const ref = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()
  const hits = useMemo(() => searchSettings(q), [q])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      if (e.key === '/' && !e.metaKey && !e.ctrlKey && !(t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)))) {
        e.preventDefault()
        ref.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  const groups = ['Account', 'App', 'Data'] as const
  return (
    <nav aria-label="Settings" className="st-nav">
      <input
        ref={ref}
        type="search"
        className="st-search"
        placeholder="Search settings"
        aria-label="Search settings"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') setQ('')
          if (e.key === 'Enter' && hits[0]) {
            navigate(`/settings/${hits[0].page}#${hits[0].id}`)
            setQ('')
          }
        }}
      />
      {q.trim() ? (
        <div aria-live="polite">
          <p className="st-sr">{hits.length === 1 ? '1 setting found' : `${hits.length} settings found`}</p>
          {hits.length === 0 ? (
            <p className="st-nav-empty">No settings match “{q.trim()}”.</p>
          ) : (
            <ul className="st-nav-list">
              {hits.map((h) => (
                <li key={h.id}>
                  <Link to={`/settings/${h.page}#${h.id}`} className="st-nav-item" onClick={() => setQ('')}>
                    {h.title}
                    <span className="st-nav-hint">{SETTINGS_PAGES.find((p) => p.id === h.page)?.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        groups.map((g) => (
          <div key={g}>
            <p className="st-nav-group">{g}</p>
            <ul className="st-nav-list">
              {SETTINGS_PAGES.filter((p) => p.group === g).map((p) => (
                <li key={p.id}>
                  <Link to={`/settings/${p.id}`} className="st-nav-item" aria-current={current === p.id ? 'page' : undefined}>
                    {p.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))
      )}
    </nav>
  )
}

/** Scroll to /settings/<page>#<row> and outline it for a moment. */
function useRowFocus(page: string | null) {
  const { hash } = useLocation()
  useEffect(() => {
    if (!hash) return
    const id = decodeURIComponent(hash.slice(1))
    let tries = 0
    const t = window.setInterval(() => {
      const el = document.getElementById(id)
      if (el || ++tries > 20) window.clearInterval(t)
      if (!el) return
      el.scrollIntoView({ block: 'start' })
      el.setAttribute('data-found', '')
      window.setTimeout(() => el.removeAttribute('data-found'), 1500)
    }, 100)
    return () => window.clearInterval(t)
  }, [page, hash])
}

export default function SettingsInk() {
  const { page: raw } = useParams()
  const [params] = useSearchParams()
  const { hash } = useLocation()
  const user = useProfileUser()
  const phone = usePhone()
  const page = raw && PAGE_IDS.has(raw) ? (raw as SettingsPageId) : null
  useRowFocus(page)
  useEffect(() => {
    if (page)
      try {
        localStorage.setItem(LAST_KEY, page)
      } catch {
        /* storage blocked */
      }
  }, [page])

  // Old addresses: /settings?tab=…, /settings/editor (now with Learning), unknown pages.
  const tab = params.get('tab')
  if (!raw && tab && OLD_TABS[tab]) return <Navigate to={`/settings/${OLD_TABS[tab]}${hash}`} replace />
  if (raw === 'editor') return <Navigate to="/settings/learning#editor" replace />
  if (raw === 'account') return <Navigate to="/settings/profile#about" replace />
  if (raw && !page) return <Navigate to="/settings" replace />
  if (!raw && !phone) {
    let last: string | null = null
    try {
      last = localStorage.getItem(LAST_KEY)
    } catch {
      /* storage blocked */
    }
    return <Navigate to={`/settings/${last && PAGE_IDS.has(last) ? last : 'profile'}`} replace />
  }

  const def = page ? SETTINGS_PAGES.find((p) => p.id === page)! : null
  return (
    <SettingsProvider>
      <div className="st" data-page={page ?? 'list'}>
        {(!phone || !page) && <Nav current={page} />}
        {def && (
          <div className="st-main">
            {phone && (
              <Link to="/settings" className="st-back">
                ‹ Settings
              </Link>
            )}
            <header className="st-head">
              <h1 className="st-title">{def.title}</h1>
              <p className="st-lead">{def.line}</p>
            </header>
            {user ? <Body page={def.id} user={user} /> : <RowsSkeleton rows={4} />}
          </div>
        )}
      </div>
    </SettingsProvider>
  )
}

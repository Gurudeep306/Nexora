/*
  Settings in Nexora Ink (docs/redesign/06 E0): every personal setting at its
  own address (/settings/<page>), a nav with a search on wide screens, the
  list first on phones (like a phone's own settings). The old one-page forms
  keep their API calls and move into the page they belong to.
*/
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Button } from '@/components/sc/button'
import { ConfirmDialog } from '@/components/sc/confirm-dialog'
import type { ProfileUser } from '@/components/account/types'
import { fetchSubmissionHistory } from '@/components/submissions/fetchHistory'
import { useAuth } from '@/context/AuthContext'
import { api, ApiError } from '@/lib/api'
import { inDesktopApp } from '@/lib/desktopApp'
import { GetTheApp } from '@/pages/download/GetTheApp'
import { Row, RowsSkeleton, Section, SettingsProvider, useSettings } from './kit'
import { AppearancePage } from './AppearancePage'
import { ProfilePage } from './ProfilePage'
import { LearningPage } from './LearningPage'
import { EditorSettings } from './EditorSettings'
import { JudgesPage } from './JudgesPage'
import { OLD_TABS, PAGE_IDS, SETTINGS_PAGES, searchSettings, type SettingsPageId } from './registry'
import SecurityPage from './SecurityPage'
import { NotificationsPage, PrivacyPage } from './ChoicesPages'
import { Bell, ChevronRight, Code2, Download, EyeOff, GraduationCap, Link2, Mic, Monitor, Palette, ShieldCheck, TriangleAlert, UserRound, type LucideIcon } from '@/components/icon/lucide'
import './settings-ink.css'

/** One quiet icon per page, so the list is quick to scan (a phone's own settings do the same). */
const PAGE_ICON: Record<SettingsPageId, LucideIcon> = {
  profile: UserRound,
  security: ShieldCheck,
  notifications: Bell,
  privacy: EyeOff,
  appearance: Palette,
  learning: GraduationCap,
  editor: Code2,
  voice: Mic,
  judges: Link2,
  desktop: Monitor,
  data: Download,
  danger: TriangleAlert,
}

const VoicePage = lazy(() => import('./VoicePage'))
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

function DesktopPage() {
  if (!inDesktopApp())
    return (
      <Section id="app-download" title="Get the app" line="NexoraGuru for Mac and Windows. It updates itself.">
        <div className="st-row st-row-block">
          <GetTheApp headingLevel={3} />
        </div>
      </Section>
    )
  // In the app: its own menu (Mac) or tray icon (Windows) holds these; a page can't switch them.
  return (
    <Section id="app-download" title="Desktop app" line="You’re using the app. It updates itself.">
      <Row label="Check for updates" description="Mac: the NexoraGuru menu → Check for Updates. Windows: the tray icon → Check for updates. New versions install when you choose Restart now." />
      <Row label="Open at login" description="Mac: the NexoraGuru menu → Open at Login. Windows: the tray icon → Open at login." />
      <Row label="Open this page in your browser" description="Mac: File → Open This Page in the Browser (⇧⌘O). Windows: the tray icon." />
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
      const [stats, bookmarks, submissions] = await Promise.all([api.get<unknown>('/api/stats', q), api.get<unknown>('/api/bookmarks', q), fetchSubmissionHistory().catch(() => null)])
      const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), username: user?.username, settings, stats, bookmarks, submissions }, null, 2)], { type: 'application/json' })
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
      <Row id="download" label="Download my data" description="Your settings, progress, bookmarks and submissions as one file.">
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
    case 'editor':
      return <EditorSettings />
    case 'voice':
      return (
        <Suspense fallback={<RowsSkeleton rows={3} />}>
          <VoicePage />
        </Suspense>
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
                  <Link to={`/settings/${p.id}`} className="st-nav-item" data-page={p.id} aria-current={current === p.id ? 'page' : undefined}>
                    <span className="st-nav-ico" aria-hidden="true">
                      {(() => {
                        const Ico = PAGE_ICON[p.id]
                        return <Ico size={16} strokeWidth={1.75} />
                      })()}
                    </span>
                    <span className="st-nav-text">
                      <span className="st-nav-name">{p.title}</span>
                      <span className="st-nav-line">{p.line}</span>
                    </span>
                    <ChevronRight className="st-nav-go" size={16} aria-hidden="true" />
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

/** While shown at another address (/theme), the page's one canonical link names its own address (06 E7). */
function useCanonical(path: string | null) {
  useEffect(() => {
    const link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!path || !link) return
    const before = link.getAttribute('href')
    link.href = new URL(path, before ?? location.origin).href
    return () => {
      if (before !== null) link.setAttribute('href', before)
    }
  }, [path])
}

/** `page` fixes the page whatever the address (Appearance at /theme, 06 E7). */
export default function SettingsInk({ page: fixed }: { page?: SettingsPageId } = {}) {
  const { page: param } = useParams()
  const raw = fixed ?? param
  useCanonical(fixed && fixed !== param ? `/settings/${fixed}` : null)
  const [params] = useSearchParams()
  const { hash } = useLocation()
  const user = useProfileUser()
  const phone = usePhone()
  const page = raw && PAGE_IDS.has(raw) ? (raw as SettingsPageId) : null
  useRowFocus(page)
  useEffect(() => {
    // Danger zone is never reopened by itself: a bare /settings (or a redirect to it) opens a safe page.
    if (page && page !== 'danger')
      try {
        localStorage.setItem(LAST_KEY, page)
      } catch {
        /* storage blocked */
      }
  }, [page])

  // Old addresses: /settings?tab=…, /settings/editor (now with Learning), unknown pages.
  const tab = params.get('tab')
  if (!raw && tab && OLD_TABS[tab]) return <Navigate to={`/settings/${OLD_TABS[tab]}${hash}`} replace />
  // The editor rows lived in Learning until 12d-2c.
  if (raw === 'learning' && hash === '#editor') return <Navigate to="/settings/editor" replace />
  if (raw === 'account') return <Navigate to="/settings/profile#about" replace />
  if (raw && !page) return <Navigate to="/settings" replace />
  if (!raw && !phone) {
    let last: string | null = null
    try {
      last = localStorage.getItem(LAST_KEY)
    } catch {
      /* storage blocked */
    }
    return <Navigate to={`/settings/${last && last !== 'danger' && PAGE_IDS.has(last) ? last : 'profile'}`} replace />
  }

  const def = page ? SETTINGS_PAGES.find((p) => p.id === page)! : null
  return (
    <SettingsProvider>
      <div className="st" data-page={page ?? 'list'}>
        {!def && <h1 className="st-title st-list-title">Settings</h1>}
        {(!phone || !page) && <Nav current={page} />}
        {def && (
          <div className="st-main">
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

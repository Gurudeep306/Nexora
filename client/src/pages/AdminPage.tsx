import { PageLoading } from '@/components/page/Loading'
import { Suspense, lazy, useState, type ComponentType } from 'react'
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { Activity, Bell, Bug, Bot, Briefcase, Code2, Database, Flag, GraduationCap, Globe, KeyRound, LayoutDashboard, ListChecks, Map as MapIcon, Mic, Radio, Server, Users } from '@/components/icon/lucide'
import '@/components/site/brand.css'
import '@/components/admin/desk.css'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'
import { refreshBadges } from '@/lib/badges'
import { useSite } from '@/context/SiteContext'
import { Failed } from '@/components/admin/kit'
import { adminPath, legacyTarget, sectionOf } from '@/components/admin/console/addresses'
import '@/components/admin/ai.css'
import NotFoundPage from '@/pages/NotFoundPage'
import { InkConsole, type InkGroup, type SiteState } from '@/components/admin/console/ink/InkConsole'
import { NoAccess, ReadOnlyNote } from '@/components/admin/console/ink/states'
import { useAttention } from '@/components/admin/console/ink/attention'
import type { AdminMe } from '@/components/admin/types'

/* Each section is its own file, fetched when it is opened (or when the pointer
   reaches its link), so opening Admin never waits for the sections you don't use. */
const load = {
  overview: () => import('@/components/admin/console/ink/DashboardInk'),
  users: () => import('@/components/admin/console/ink/UsersInk'),
  drawer: () => import('@/components/admin/console/ink/MemberSheet'),
  staff: () => import('@/components/admin/console/ink/StaffInk'),
  moderation: () => import('@/components/admin/console/ink/ModerationInk'),
  sources: () => import('@/components/admin/console/ink/SourcesInk'),
  authored: () => import('@/components/admin/console/ink/AuthoredInk'),
  jobs: () => import('@/components/admin/console/ink/JobsInk'),
  announcements: () => import('@/components/admin/console/ink/AnnouncementsInk'),
  site: () => import('@/components/admin/console/ink/SettingsInk'),
  sitemap: () => import('@/components/admin/console/ink/SiteMapInk'),
  live: () => import('@/components/admin/console/ink/LiveInk'),
  runners: () => import('@/components/admin/console/ink/RunnersInk'),
  ai: () => import('@/components/admin/console/ink/AiInk'),
  voice: () => import('@/components/admin/console/ink/VoiceInk'),
  lessons: () => import('@/components/admin/console/ink/LessonsInk'),
  errors: () => import('@/components/admin/console/ink/ErrorsInk'),
  system: () => import('@/components/admin/console/ink/SystemInk'),
  audit: () => import('@/components/admin/console/ink/AuditInk'),
}
const part = <M, P>(get: () => Promise<M>, pick: (m: M) => ComponentType<P>) => lazy(() => get().then((m) => ({ default: pick(m) })))
const DashboardInk = part(load.overview, (m) => m.DashboardInk)
const UsersInk = part(load.users, (m) => m.UsersInk)
const MemberSheet = part(load.drawer, (m) => m.MemberSheet)
const StaffInk = part(load.staff, (m) => m.StaffInk)
const ModerationInk = part(load.moderation, (m) => m.ModerationInk)
const SourcesInk = part(load.sources, (m) => m.SourcesInk)
const AuthoredInk = part(load.authored, (m) => m.AuthoredInk)
const JobsInk = part(load.jobs, (m) => m.JobsInk)
const AnnouncementsInk = part(load.announcements, (m) => m.AnnouncementsInk)
const SettingsInk = part(load.site, (m) => m.SettingsInk)
const SiteMapInk = part(load.sitemap, (m) => m.SiteMapInk)
const LiveInk = part(load.live, (m) => m.LiveInk)
const RunnersInk = part(load.runners, (m) => m.RunnersInk)
const AiInk = part(load.ai, (m) => m.AiInk)
const VoiceInk = part(load.voice, (m) => m.VoiceInk)
const LessonsInk = part(load.lessons, (m) => m.LessonsInk)
const ErrorsInk = part(load.errors, (m) => m.ErrorsInk)
const SystemInk = part(load.system, (m) => m.SystemInk)
const AuditInk = part(load.audit, (m) => m.AuditInk)

type SectionId = 'overview' | 'users' | 'staff' | 'moderation' | 'site' | 'sitemap' | 'ai' | 'voice' | 'live' | 'runners' | 'sources' | 'authored' | 'announcements' | 'jobs' | 'lessons' | 'errors' | 'system' | 'audit'

/* The console's sections, grouped as in Shadcn Admin's sidebar (MIT). Each has
   the permission that opens it; the server decides the final level per person. */
type Width = 'small' | 'default' | 'full'
interface SectionDef {
  id: SectionId
  label: string
  icon: typeof Users
  perm: string
  blurb: string
  /** Nexora Ink: the header's one sentence (06 F1, at most 90 characters) and the page width. */
  sentence: string
  width: Width
}
const SECTIONS: { id: string; group: string; items: SectionDef[] }[] = [
  {
    id: 'overview',
    group: 'Overview',
    items: [{ id: 'overview', label: 'Dashboard', icon: LayoutDashboard, perm: 'analytics.view', blurb: 'How NexoraGuru is doing over the last 30 days, live.', sentence: 'How NexoraGuru is doing over the last 30 days, and what needs you.', width: 'default' }],
  },
  {
    id: 'people',
    group: 'People',
    items: [
      { id: 'users', label: 'Users', icon: Users, perm: 'users.view', blurb: 'Search accounts; change roles and permissions; verify, warn, suspend or ban; act on many at once; export as CSV.', sentence: 'Every account: find a member, change a role, act on many at once.', width: 'default' },
      { id: 'staff', label: 'Staff access', icon: KeyRound, perm: 'staff.access', blurb: 'Who on the team can see or change each part of Admin.', sentence: 'The server checks every request; a hidden section stays shut even by address.', width: 'default' },
      { id: 'moderation', label: 'Moderation', icon: Flag, perm: 'content.moderate', blurb: 'Reports from the community: remove, restore, resolve.', sentence: 'Reports from the community: look, then remove, restore or resolve.', width: 'default' },
    ],
  },
  {
    id: 'content',
    group: 'Content',
    items: [
      { id: 'sources', label: 'Problem sources', icon: Database, perm: 'problems.manage', blurb: 'Which judges problems come from, kept in sync and tested live.', sentence: 'The judges problems come from, kept in sync and tested live.', width: 'default' },
      { id: 'authored', label: 'Authored problems', icon: Code2, perm: 'problems.author', blurb: 'Coding problems we write ourselves: statement, tests, checker, editorial and solutions in five languages.', sentence: 'Problems we write ourselves, with tests, a checker and five solutions.', width: 'default' },
      { id: 'lessons', label: 'Lesson health', icon: GraduationCap, perm: 'analytics.view', blurb: 'Where students of the languages course answer wrong, need many tries or stop. Counts only, no names.', sentence: 'Where students of the languages course answer wrong, need many tries or stop.', width: 'default' },
      { id: 'jobs', label: 'Jobs', icon: Briefcase, perm: 'jobs.manage', blurb: 'Where openings come from, each company feed’s health, the review queue, board companies and reports.', sentence: 'Where openings come from, feed health, the review queue and reports.', width: 'default' },
      { id: 'announcements', label: 'Announcements', icon: Bell, perm: 'announcements.post', blurb: 'The bar above every page, and notifications to everyone.', sentence: 'The bar above every page, and notifications to everyone.', width: 'default' },
    ],
  },
  {
    id: 'site',
    group: 'Site',
    items: [
      { id: 'site', label: 'Settings', icon: Globe, perm: 'site.settings', blurb: 'Private mode, early access, sign-ups, feature flags, maintenance, email and the default look.', sentence: 'Private mode, sign-ups, features, maintenance, email and the default look.', width: 'default' },
      { id: 'sitemap', label: 'Site map', icon: MapIcon, perm: 'site.settings', blurb: 'Every part of the site: who sees it, and where its code lives.', sentence: 'Every part of the site: who sees it, and where its code lives.', width: 'default' },
      { id: 'live', label: 'Live', icon: Radio, perm: 'site.settings', blurb: 'Study rooms and calls: how they connect, the video server keys, room size and the monthly limit.', sentence: 'How study rooms and calls connect, and the monthly video limit.', width: 'default' },
      { id: 'runners', label: 'Code runners', icon: Server, perm: 'runners.manage', blurb: 'Our own servers that run code first, each backing up the others, with the free public runners behind them.', sentence: 'Our own servers run code first; the free public runners stand behind them.', width: 'default' },
    ],
  },
  {
    id: 'ai',
    group: 'AI',
    items: [
      { id: 'ai', label: 'AI models', icon: Bot, perm: 'ai.manage', blurb: 'Which AI the site uses: providers, keys, a model for each feature, and the daily budget.', sentence: 'Providers, keys, a model for each feature, and the daily budget.', width: 'default' },
      { id: 'voice', label: 'Voice recognition', icon: Mic, perm: 'ai.manage', blurb: 'Speech-to-text services for Indian speech, switching by themselves before any free limit runs out.', sentence: 'Speech-to-text for Indian speech, moving on before any free limit runs out.', width: 'default' },
    ],
  },
  {
    id: 'system',
    group: 'System',
    items: [
      { id: 'errors', label: 'Device errors', icon: Bug, perm: 'analytics.view', blurb: 'Pages that broke on members’ devices: find one reference, then mark each failure fixed or ignored.', sentence: 'Pages that broke on members’ devices: find one, fix it, mark it done.', width: 'default' },
      { id: 'system', label: 'Server health', icon: Activity, perm: 'analytics.view', blurb: 'The server’s health right now, the database, and owner-only upkeep.', sentence: 'The server and database right now, and owner-only upkeep.', width: 'default' },
      { id: 'audit', label: 'Audit log', icon: ListChecks, perm: 'audit.view', blurb: 'Every admin action: who, what, when, from where.', sentence: 'Every admin action: who, what, when and from where.', width: 'default' },
    ],
  },
]
const ALL = SECTIONS.flatMap((g) => g.items)

export default function AdminPage() {
  const { data: me, loading, error, refetch } = useApi(() => api.get<AdminMe>('/api/admin/me'), [], { cacheKey: 'admin:me' })
  const { section: slug, record } = useParams()
  const location = useLocation()
  const [revision, setRevision] = useState(0)
  const { status } = useSite()
  const { data: attention, refresh: refreshAttention } = useAttention()
  const navigate = useNavigate()

  // Old links (/admin?section=x&user=y) move to the section's own address.
  const legacy = legacyTarget(location.search)
  if (legacy) return <Navigate to={`${legacy}${location.hash}`} replace />

  if (loading && !me) {
    return (
      <PageLoading label="Opening the admin console" />
    )
  }
  // The API 404s for non-admins: show the ordinary not-found page.
  if (error && /not found/i.test(error)) return <NotFoundPage />
  if (error || !me) return <Failed message={error ?? 'Could not load the admin panel'} onRetry={refetch} />

  const can = (p: string) => me.isOwner || me.permissions.includes(p)
  // Each section's level comes from the server (role, permissions and Staff access).
  const levelOf = (id: SectionId) =>
    id === 'staff' ? (me.canStaff ? 'edit' : 'none') : id === 'system' || id === 'errors' || id === 'lessons' ? (can('analytics.view') ? 'edit' : 'none') : (me.sections?.[id] ?? (can(ALL.find((s) => s.id === id)!.perm) ? 'edit' : 'none'))
  const shown = (s: { id: SectionId }) => levelOf(s.id) !== 'none'
  const visible = ALL.filter(shown)
  const requested = sectionOf(slug) as SectionId
  // An address that names no section this person may open: the ordinary not-found page.
  if (slug && !ALL.some((s) => s.id === requested)) return <NotFoundPage />
  // Nexora Ink: a section the person may not open says so (06 F0) instead of showing another.
  const denied = !!slug && !visible.some((s) => s.id === requested)
  const current = visible.find((s) => s.id === requested) ?? visible[0]
  // A member's sheet opens over the section it was opened from; its own address is /admin/users/<name>.
  const openUser = requested === 'users' && record ? record : null
  const go = (id: string) => {
    navigate(adminPath(id))
    window.scrollTo({ top: 0 })
  }
  const setUser = (u: string | null) => {
    if (levelOf('users') === 'none') return
    if (u) navigate(adminPath('users', u))
    else navigate(adminPath(current?.id === 'users' ? 'users' : (current?.id ?? 'overview')), { replace: true })
  }
  const changed = () => {
    setRevision((r) => r + 1)
    refreshBadges()
    refreshAttention()
  }
  if (visible.length === 0) return <Failed message="Your permissions don't include any admin sections yet." />

  const sections = (
    <Suspense fallback={<PageLoading label="Loading the section" />}>
      {current?.id === 'overview' && <DashboardInk key={revision} onOpenUser={setUser} onGo={go} can={(id) => levelOf(id as SectionId) !== 'none'} attention={attention} />}
      {current?.id === 'users' && <UsersInk onOpenUser={setUser} revision={revision} me={me} onChanged={changed} />}
      {current?.id === 'staff' && <StaffInk />}
      {current?.id === 'site' && <SettingsInk />}
      {current?.id === 'sitemap' && <SiteMapInk />}
      {current?.id === 'ai' && <AiInk />}
      {current?.id === 'voice' && <VoiceInk />}
      {current?.id === 'live' && <LiveInk />}
      {current?.id === 'jobs' && <JobsInk />}
      {current?.id === 'runners' && <RunnersInk />}
      {current?.id === 'sources' && <SourcesInk />}
      {current?.id === 'authored' && <AuthoredInk />}
      {current?.id === 'announcements' && <AnnouncementsInk me={me} />}
      {current?.id === 'moderation' && <ModerationInk me={me} onOpenUser={setUser} onChanged={() => { refetch(); refreshAttention() }} />}
      {current?.id === 'lessons' && <LessonsInk />}
      {current?.id === 'errors' && <ErrorsInk onChanged={refreshAttention} />}
      {current?.id === 'system' && <SystemInk me={me} />}
      {current?.id === 'audit' && <AuditInk />}
      {levelOf('users') !== 'none' && (
        <Suspense fallback={null}>
          <MemberSheet username={openUser} me={me} onClose={() => setUser(null)} onChanged={changed} />
        </Suspense>
      )}
    </Suspense>
  )

  const inkGroups: InkGroup[] = SECTIONS.map((g) => ({
    id: g.id,
    label: g.group,
    items: g.items.filter(shown).map((s) => ({ id: s.id, label: s.label, icon: s.icon, sentence: s.sentence, width: s.width, badge: s.id === 'moderation' ? (attention?.reports ?? me.counts.openReports) : s.id === 'errors' ? (attention?.deviceErrors ?? null) : null })),
  })).filter((g) => g.items.length)
  const site: SiteState = status?.maintenance ? 'maintenance' : status?.private ? 'private' : 'public'
  const inkCurrent = denied ? null : (inkGroups.flatMap((g) => g.items).find((i) => i.id === current?.id) ?? null)
  return (
    <InkConsole
      groups={inkGroups}
      current={inkCurrent}
      record={openUser}
      onGo={go}
      me={me}
      site={site}
      attention={attention}
      onPeek={(id) => void load[id as SectionId]?.().catch(() => {})}
      canExport={levelOf('users') !== 'none'}
      note={!denied && current && levelOf(current.id) === 'view' ? <ReadOnlyNote /> : null}
    >
      {denied ? <NoAccess onBack={() => go('overview')} /> : sections}
    </InkConsole>
  )
}

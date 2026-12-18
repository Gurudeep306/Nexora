import { useState } from 'react'
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { Activity, Bell, Bot, Code2, Database, Eye, Flag, Globe, KeyRound, LayoutDashboard, ListChecks, Map as MapIcon, Mic, Radio, Server, Users } from 'lucide-react'
import '@/components/site/brand.css'
import '@/components/admin/desk.css'
import { MarkLoader } from '@/components/brand/Logo'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'
import { refreshBadges } from '@/lib/badges'
import { useSite } from '@/context/SiteContext'
import { Failed } from '@/components/admin/kit'
import { AdminShell, type ConsoleGroup } from '@/components/admin/console/AdminShell'
import { adminPath, legacyTarget, sectionOf } from '@/components/admin/console/addresses'
import { OverviewSection } from '@/components/admin/OverviewSection'
import { UsersSection } from '@/components/admin/UsersSection'
import { UserDrawer } from '@/components/admin/UserDrawer'
import { AnnouncementsPanel, SiteSettingsPanel } from '@/components/admin/SiteSection'
import { AnnouncementsInk } from '@/components/admin/console/ink/AnnouncementsInk'
import { ModerationSection } from '@/components/admin/ModerationSection'
import { AuditSection } from '@/components/admin/AuditSection'
import { AuditInk } from '@/components/admin/console/ink/AuditInk'
import { SourcesSection } from '@/components/admin/SourcesSection'
import { SourcesInk } from '@/components/admin/console/ink/SourcesInk'
import { AuthoredSection } from '@/components/admin/AuthoredSection'
import { AuthoredInk } from '@/components/admin/console/ink/AuthoredInk'
import { AiSection } from '@/components/admin/AiSection'
import { LiveSection } from '@/components/admin/LiveSection'
import { VoiceSttSection } from '@/components/admin/VoiceSttSection'
import { RunnersSection } from '@/components/admin/RunnersSection'
import { RunnersInk } from '@/components/admin/console/ink/RunnersInk'
import { EmailPanel } from '@/components/admin/EmailPanel'
import { DefaultStylePanel } from '@/components/admin/DefaultStylePanel'
import { StaffAccessSection } from '@/components/admin/StaffAccessSection'
import { StaffInk } from '@/components/admin/console/ink/StaffInk'
import { SiteMapSection } from '@/components/admin/SiteMapSection'
import { SiteMapInk } from '@/components/admin/console/ink/SiteMapInk'
import { SystemSection } from '@/components/admin/SystemSection'
import { SystemInk } from '@/components/admin/console/ink/SystemInk'
import '@/components/admin/ai.css'
import NotFoundPage from '@/pages/NotFoundPage'
import { useInk } from '@/lib/ink'
import { InkConsole, type InkGroup, type SiteState } from '@/components/admin/console/ink/InkConsole'
import { NoAccess, ReadOnlyNote } from '@/components/admin/console/ink/states'
import { DashboardInk } from '@/components/admin/console/ink/DashboardInk'
import { AiInk } from '@/components/admin/console/ink/AiInk'
import { ModerationInk } from '@/components/admin/console/ink/ModerationInk'
import { LiveInk } from '@/components/admin/console/ink/LiveInk'
import { UsersInk } from '@/components/admin/console/ink/UsersInk'
import { SettingsInk } from '@/components/admin/console/ink/SettingsInk'
import { VoiceInk } from '@/components/admin/console/ink/VoiceInk'
import type { AdminMe } from '@/components/admin/types'

type SectionId = 'overview' | 'users' | 'staff' | 'moderation' | 'site' | 'sitemap' | 'ai' | 'voice' | 'live' | 'runners' | 'sources' | 'authored' | 'announcements' | 'system' | 'audit'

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
      { id: 'users', label: 'Users', icon: Users, perm: 'users.view', blurb: 'Search accounts; change roles and permissions; verify, warn, suspend or ban; act on many at once; export as CSV.', sentence: 'Every account: find a member, change a role, act on many at once.', width: 'full' },
      { id: 'staff', label: 'Staff access', icon: KeyRound, perm: 'staff.access', blurb: 'Who on the team can see or change each part of Admin.', sentence: 'The server checks every request; a hidden section stays shut even by address.', width: 'small' },
      { id: 'moderation', label: 'Moderation', icon: Flag, perm: 'content.moderate', blurb: 'Reports from the community: remove, restore, resolve.', sentence: 'Reports from the community: look, then remove, restore or resolve.', width: 'default' },
    ],
  },
  {
    id: 'content',
    group: 'Content',
    items: [
      { id: 'sources', label: 'Problem sources', icon: Database, perm: 'problems.manage', blurb: 'Which judges problems come from, kept in sync and tested live.', sentence: 'The judges problems come from, kept in sync and tested live.', width: 'default' },
      { id: 'authored', label: 'Authored problems', icon: Code2, perm: 'problems.author', blurb: 'Coding problems we write ourselves: statement, tests, checker, editorial and solutions in five languages.', sentence: 'Problems we write ourselves, with tests, a checker and five solutions.', width: 'default' },
      { id: 'announcements', label: 'Announcements', icon: Bell, perm: 'announcements.post', blurb: 'The bar above every page, and notifications to everyone.', sentence: 'The bar above every page, and notifications to everyone.', width: 'default' },
    ],
  },
  {
    id: 'site',
    group: 'Site',
    items: [
      { id: 'site', label: 'Settings', icon: Globe, perm: 'site.settings', blurb: 'Private mode, early access, sign-ups, feature flags, maintenance, email and the default look.', sentence: 'Private mode, sign-ups, features, maintenance, email and the default look.', width: 'small' },
      { id: 'sitemap', label: 'Site map', icon: MapIcon, perm: 'site.settings', blurb: 'Every part of the site: who sees it, and where its code lives.', sentence: 'Every part of the site: who sees it, and where its code lives.', width: 'full' },
      { id: 'live', label: 'Live', icon: Radio, perm: 'site.settings', blurb: 'Study rooms and calls: how they connect, the video server keys, room size and the monthly limit.', sentence: 'How study rooms and calls connect, and the monthly video limit.', width: 'default' },
      { id: 'runners', label: 'Code runners', icon: Server, perm: 'runners.manage', blurb: 'Our own servers that run code first, each backing up the others, with the free public runners behind them.', sentence: 'Our own servers run code first; the free public runners stand behind them.', width: 'default' },
    ],
  },
  {
    id: 'ai',
    group: 'AI',
    items: [
      { id: 'ai', label: 'AI models', icon: Bot, perm: 'ai.manage', blurb: 'Which AI the site uses: providers, keys, a model for each feature, and the daily budget.', sentence: 'Providers, keys, a model for each feature, and the daily budget.', width: 'small' },
      { id: 'voice', label: 'Voice recognition', icon: Mic, perm: 'ai.manage', blurb: 'Speech-to-text services for Indian speech, switching by themselves before any free limit runs out.', sentence: 'Speech-to-text for Indian speech, moving on before any free limit runs out.', width: 'small' },
    ],
  },
  {
    id: 'system',
    group: 'System',
    items: [
      { id: 'system', label: 'Server health', icon: Activity, perm: 'analytics.view', blurb: 'The server’s health right now, the database, and owner-only upkeep.', sentence: 'The server and database right now, and owner-only upkeep.', width: 'small' },
      { id: 'audit', label: 'Audit log', icon: ListChecks, perm: 'audit.view', blurb: 'Every admin action: who, what, when, from where.', sentence: 'Every admin action: who, what, when and from where.', width: 'full' },
    ],
  },
]
const ALL = SECTIONS.flatMap((g) => g.items)

export default function AdminPage() {
  const { data: me, loading, error, refetch } = useApi(() => api.get<AdminMe>('/api/admin/me'), [], { cacheKey: 'admin:me' })
  const { section: slug, record } = useParams()
  const location = useLocation()
  const [revision, setRevision] = useState(0)
  const { previewAsMember, setPreviewAsMember, status } = useSite()
  const navigate = useNavigate()
  const ink = useInk()

  // Old links (/admin?section=x&user=y) move to the section's own address.
  const legacy = legacyTarget(location.search)
  if (legacy) return <Navigate to={`${legacy}${location.hash}`} replace />

  if (loading && !me) {
    return (
      <div className="desk grid min-h-[50vh] place-items-center">
        <MarkLoader label="Opening the admin console" />
      </div>
    )
  }
  // The API 404s for non-admins: show the ordinary not-found page.
  if (error && /not found/i.test(error)) return <NotFoundPage />
  if (error || !me) return <Failed message={error ?? 'Could not load the admin panel'} onRetry={refetch} />

  const can = (p: string) => me.isOwner || me.permissions.includes(p)
  // Each section's level comes from the server (role, permissions and Staff access).
  const levelOf = (id: SectionId) =>
    id === 'staff' ? (me.canStaff ? 'edit' : 'none') : id === 'system' ? (can('analytics.view') ? 'edit' : 'none') : (me.sections?.[id] ?? (can(ALL.find((s) => s.id === id)!.perm) ? 'edit' : 'none'))
  const shown = (s: { id: SectionId }) => levelOf(s.id) !== 'none'
  const visible = ALL.filter(shown)
  const requested = sectionOf(slug) as SectionId
  // An address that names no section this person may open: the ordinary not-found page.
  if (slug && !ALL.some((s) => s.id === requested)) return <NotFoundPage />
  // Nexora Ink: a section the person may not open says so (06 F0) instead of showing another.
  const denied = ink && !!slug && !visible.some((s) => s.id === requested)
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
  }
  const groups: ConsoleGroup[] = SECTIONS.map((g) => ({
    label: g.group,
    items: g.items.filter(shown).map((s) => ({ ...s, badge: s.id === 'moderation' ? me.counts.openReports : null })),
  })).filter((g) => g.items.length)
  const currentItem = current ? groups.flatMap((g) => g.items).find((i) => i.id === current.id) ?? null : null

  if (visible.length === 0) return <Failed message="Your permissions don't include any admin sections yet." />

  const sections = (
    <>
      {current?.id === 'overview' && (ink ? <DashboardInk key={revision} onOpenUser={setUser} onGo={go} /> : <OverviewSection key={revision} onOpenUser={setUser} onGo={go} />)}
      {current?.id === 'users' && (ink ? <UsersInk onOpenUser={setUser} revision={revision} me={me} onChanged={changed} /> : <UsersSection onOpenUser={setUser} revision={revision} me={me} onChanged={changed} />)}
      {current?.id === 'staff' && (ink ? <StaffInk /> : <StaffAccessSection />)}
      {current?.id === 'site' &&
        (ink ? (
          <SettingsInk />
        ) : (
          <div className="space-y-6">
            <SiteSettingsPanel />
            <EmailPanel />
            <DefaultStylePanel />
          </div>
        ))}
      {current?.id === 'sitemap' && (ink ? <SiteMapInk /> : <SiteMapSection />)}
      {current?.id === 'ai' && (ink ? <AiInk /> : <AiSection />)}
      {current?.id === 'voice' && (ink ? <VoiceInk /> : <VoiceSttSection />)}
      {current?.id === 'live' && (ink ? <LiveInk /> : <LiveSection />)}
      {current?.id === 'runners' && (ink ? <RunnersInk /> : <RunnersSection />)}
      {current?.id === 'sources' && (ink ? <SourcesInk /> : <SourcesSection />)}
      {current?.id === 'authored' && (ink ? <AuthoredInk /> : <AuthoredSection />)}
      {current?.id === 'announcements' && (ink ? <AnnouncementsInk me={me} /> : <AnnouncementsPanel me={me} />)}
      {current?.id === 'moderation' && (ink ? <ModerationInk me={me} onOpenUser={setUser} onChanged={refetch} /> : <ModerationSection me={me} onOpenUser={setUser} onChanged={refetch} />)}
      {current?.id === 'system' && (ink ? <SystemInk me={me} /> : <SystemSection me={me} />)}
      {current?.id === 'audit' && (ink ? <AuditInk /> : <AuditSection me={me} />)}
      {levelOf('users') !== 'none' && <UserDrawer username={openUser} me={me} onClose={() => setUser(null)} onChanged={changed} />}
    </>
  )

  if (ink) {
    const inkGroups: InkGroup[] = SECTIONS.map((g) => ({
      id: g.id,
      label: g.group,
      items: g.items.filter(shown).map((s) => ({ id: s.id, label: s.label, icon: s.icon, sentence: s.sentence, width: s.width, badge: s.id === 'moderation' ? me.counts.openReports : null })),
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
        reports={me.counts.openReports ?? 0}
        canExport={levelOf('users') !== 'none'}
        note={!denied && current && levelOf(current.id) === 'view' ? <ReadOnlyNote /> : null}
      >
        {denied ? <NoAccess onBack={() => go('overview')} /> : sections}
      </InkConsole>
    )
  }

  return (
    <AdminShell
      groups={groups}
      current={currentItem}
      onGo={go}
      me={me}
      status={status}
      onPreview={
        me.isOwner
          ? () => {
              setPreviewAsMember(!previewAsMember)
              navigate('/hub')
            }
          : undefined
      }
    >
      {current && levelOf(current.id) === 'view' && (
        <p className="desk-readonly mb-4" role="note">
          <Eye className="inline size-4" aria-hidden="true" /> You can see this section but not change it. Changes you try here are refused.
        </p>
      )}
      {sections}
    </AdminShell>
  )
}

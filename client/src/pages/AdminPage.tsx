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
import { ModerationSection } from '@/components/admin/ModerationSection'
import { AuditSection } from '@/components/admin/AuditSection'
import { SourcesSection } from '@/components/admin/SourcesSection'
import { AuthoredSection } from '@/components/admin/AuthoredSection'
import { AiSection } from '@/components/admin/AiSection'
import { LiveSection } from '@/components/admin/LiveSection'
import { VoiceSttSection } from '@/components/admin/VoiceSttSection'
import { RunnersSection } from '@/components/admin/RunnersSection'
import { EmailPanel } from '@/components/admin/EmailPanel'
import { DefaultStylePanel } from '@/components/admin/DefaultStylePanel'
import { StaffAccessSection } from '@/components/admin/StaffAccessSection'
import { SiteMapSection } from '@/components/admin/SiteMapSection'
import { SystemSection } from '@/components/admin/SystemSection'
import '@/components/admin/ai.css'
import NotFoundPage from '@/pages/NotFoundPage'
import type { AdminMe } from '@/components/admin/types'

type SectionId = 'overview' | 'users' | 'staff' | 'moderation' | 'site' | 'sitemap' | 'ai' | 'voice' | 'live' | 'runners' | 'sources' | 'authored' | 'announcements' | 'system' | 'audit'

/* The console's sections, grouped as in Shadcn Admin's sidebar (MIT). Each has
   the permission that opens it; the server decides the final level per person. */
const SECTIONS: { group: string; items: { id: SectionId; label: string; icon: typeof Users; perm: string; blurb: string }[] }[] = [
  { group: 'General', items: [{ id: 'overview', label: 'Dashboard', icon: LayoutDashboard, perm: 'analytics.view', blurb: 'How NexoraGuru is doing over the last 30 days, live.' }] },
  {
    group: 'People',
    items: [
      { id: 'users', label: 'Users', icon: Users, perm: 'users.view', blurb: 'Search accounts; change roles and permissions; verify, warn, suspend or ban; act on many at once; export as CSV.' },
      { id: 'staff', label: 'Staff access', icon: KeyRound, perm: 'staff.access', blurb: 'Who on the team can see or change each part of Admin.' },
      { id: 'moderation', label: 'Moderation', icon: Flag, perm: 'content.moderate', blurb: 'Reports from the community: remove, restore, resolve.' },
    ],
  },
  {
    group: 'Content',
    items: [
      { id: 'sources', label: 'Problem sources', icon: Database, perm: 'problems.manage', blurb: 'Which judges problems come from, kept in sync and tested live.' },
      { id: 'authored', label: 'Add a problem', icon: Code2, perm: 'problems.author', blurb: 'Coding problems we write ourselves: statement, tests, checker, editorial and solutions in five languages.' },
      { id: 'announcements', label: 'Announcements', icon: Bell, perm: 'announcements.post', blurb: 'The bar above every page, and notifications to everyone.' },
    ],
  },
  {
    group: 'Platform',
    items: [
      { id: 'site', label: 'Site', icon: Globe, perm: 'site.settings', blurb: 'Private mode, early access, sign-ups, feature flags, maintenance, email and the default look.' },
      { id: 'sitemap', label: 'Site map', icon: MapIcon, perm: 'site.settings', blurb: 'Every part of the site: who sees it, and where its code lives.' },
      { id: 'live', label: 'Live', icon: Radio, perm: 'site.settings', blurb: 'Study rooms and calls: how they connect, the video server keys, room size and the monthly limit.' },
      { id: 'runners', label: 'Code runners', icon: Server, perm: 'runners.manage', blurb: 'Our own servers that run code first, each backing up the others, with the free public runners behind them.' },
    ],
  },
  {
    group: 'AI & voice',
    items: [
      { id: 'ai', label: 'AI models', icon: Bot, perm: 'ai.manage', blurb: 'Which AI the site uses: providers, keys, a model for each feature, and the daily budget.' },
      { id: 'voice', label: 'Voice recognition', icon: Mic, perm: 'ai.manage', blurb: 'Speech-to-text services for Indian speech, switching by themselves before any free limit runs out.' },
    ],
  },
  {
    group: 'System',
    items: [
      { id: 'system', label: 'Server health', icon: Activity, perm: 'analytics.view', blurb: 'The server’s health right now, the database, and owner-only upkeep.' },
      { id: 'audit', label: 'Audit log', icon: ListChecks, perm: 'audit.view', blurb: 'Every admin action: who, what, when, from where.' },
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
      {current?.id === 'overview' && <OverviewSection key={revision} onOpenUser={setUser} onGo={go} />}
      {current?.id === 'users' && <UsersSection onOpenUser={setUser} revision={revision} me={me} onChanged={changed} />}
      {current?.id === 'staff' && <StaffAccessSection />}
      {current?.id === 'site' && (
        <div className="space-y-6">
          <SiteSettingsPanel />
          <EmailPanel />
          <DefaultStylePanel />
        </div>
      )}
      {current?.id === 'sitemap' && <SiteMapSection />}
      {current?.id === 'ai' && <AiSection />}
      {current?.id === 'voice' && <VoiceSttSection />}
      {current?.id === 'live' && <LiveSection />}
      {current?.id === 'runners' && <RunnersSection />}
      {current?.id === 'sources' && <SourcesSection />}
      {current?.id === 'authored' && <AuthoredSection />}
      {current?.id === 'announcements' && <AnnouncementsPanel me={me} />}
      {current?.id === 'moderation' && <ModerationSection me={me} onOpenUser={setUser} onChanged={refetch} />}
      {current?.id === 'system' && <SystemSection me={me} />}
      {current?.id === 'audit' && <AuditSection me={me} />}
      {levelOf('users') !== 'none' && <UserDrawer username={openUser} me={me} onClose={() => setUser(null)} onChanged={changed} />}
    </AdminShell>
  )
}

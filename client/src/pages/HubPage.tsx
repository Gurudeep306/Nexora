import { lazy, Suspense, useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import {
  Activity,
  ArrowRight,
  BarChart3,
  BookOpen,
  Check,
  Code2,
  Compass,
  Flame,
  GraduationCap,
  LayoutGrid,
  RefreshCw,
  Sparkles,
  Target,
  Trophy,
} from 'lucide-react'
import { ErrorState, RankGlyph, Skeleton, Sparkline } from '@/components/ui'
import { api } from '@/lib/api'
import { useApi } from '@/hooks/useApi'
import { useAuth } from '@/context/AuthContext'
import type { StatsResponse } from '@/components/hub/types'
import type { PlatformContest } from '@/components/contests/types'
import { useNexusWeb, progressOf } from '@/components/nexus/SubjectsHub'
import { isDone, useProgress } from '@/learn/progress'
import { DSA_TOPICS } from '@/learn/content/dsa/syllabus'
import { ResetsIn } from '@/components/today/Today'
import {
  alsoInProgress,
  findContinue,
  greeting,
  humanize,
  lastDays,
  nextSteps,
  thisWeek,
  until,
  verdictWord,
  weekSentence,
} from '@/components/today/today-data'
import { Bookshelf } from '@/components/today/Bookshelf'
import { ForYou, type TodayPicks } from '@/components/today/ForYou'
import { LiveFigure } from '@/components/today/LiveFigure'
import { Spotlight } from '@/components/today/Spotlight'
import { bumpVisit } from '@/lib/visit'
import { Discover } from '@/components/today/Discover'
import { YourPath } from '@/components/today/YourPath'
import { CountUp, LEVELS } from '@/components/landing/motifs'
import { useNotesProgress } from '@/gate/notes/progress'
import { discoverPool } from '@/lib/discover'
import { subjectHref } from '@/components/nexus/course'
import { prefetchHandlers } from '@/routes'
import { cn, timeAgo } from '@/lib/utils'
import '@/components/hub/hub-dashboard.css'
import { Sprinkles } from '@/components/effects/Sprinkles'
import { BlurFade } from '@/components/sc/blur-fade'
import { FeatureFx } from '@/components/effects/FeatureFx'
import { gateQuestions } from '@/lib/siteCounts'
import { useInk } from '@/lib/ink'
import { HomeSkeleton as InkHomeSkeleton } from './home/HomeSkeleton'

// Nexora Ink (03 §B1): the new Home, loaded only when the switch is on.
const InkHome = lazy(() => import('./home/InkHome'))

type HubTab = 'for-you' | 'library' | 'activity' | 'workspaces'

function HomeSkeleton() {
  return (
    <div className="hb-page" aria-busy="true" aria-label="Loading your home dashboard">
      <Skeleton className="h-20 w-full rounded-xl" />
      <div className="hb-grid">
        <div className="space-y-4">
          <Skeleton className="h-64 w-full rounded-xl" />
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-28 rounded-xl" />
            ))}
          </div>
          <Skeleton className="h-72 w-full rounded-xl" />
        </div>
        <div className="space-y-4">
          <Skeleton className="h-52 w-full rounded-xl" />
          <Skeleton className="h-36 w-full rounded-xl" />
          <Skeleton className="h-44 w-full rounded-xl" />
        </div>
      </div>
    </div>
  )
}

export default function HubPage() {
  const ink = useInk()
  if (ink)
    return (
      <Suspense fallback={<InkHomeSkeleton />}>
        <InkHome />
      </Suspense>
    )
  return <ClassicHub />
}

function ClassicHub() {
  const { user, refresh } = useAuth()
  const username = user?.username ?? ''
  const fullName = (typeof user?.display_name === 'string' && user.display_name) || username || 'there'
  const name = fullName.split(/\s+/)[0]

  const statsApi = useApi<StatsResponse & { fetchedAt?: number }>(
    () => api.get<StatsResponse>('/api/stats', { query: { username: username || undefined } }).then((r) => ({ ...r, fetchedAt: Date.now() })),
    [username],
    { cacheKey: `stats:${username}` },
  )
  const reviewApi = useApi<{ dueCount: number }>(() => api.get('/api/gate/me/review', { query: { limit: 1 } }), [], { cacheKey: 'gate:me:review:count' })
  const dailyApi = useApi<{ questionId: string; solvedToday?: boolean }>(() => api.get('/api/gate/daily'), [], { cacheKey: 'gate:daily' })
  const planApi = useApi<{ plan: { examDate?: string | null } | null }>(() => api.get('/api/gate/me/plan'), [], { cacheKey: 'gate:me:plan' })
  const accountsApi = useApi<{ accounts: { platform: string; verified: boolean }[]; judges: { id: string }[] }>(() => api.get('/api/accounts'), [], {
    cacheKey: 'accounts',
  })
  const settingsApi = useApi<{ settings: Record<string, string> }>(() => api.get('/api/settings'), [], { cacheKey: 'settings' })
  const dailyGoal = Math.min(Math.max(Number(settingsApi.data?.settings?.daily_goal) || 3, 1), 50)
  const contestsApi = useApi<{ contests: PlatformContest[] }>(() => api.get('/api/contests', { timeoutMs: 60000 }), [], { cacheKey: 'contests' })
  const { clusters } = useNexusWeb()
  const { items } = useProgress()
  // Each visit to Home starts the suggestions somewhere new (owner, 2026-12).
  const [visit] = useState(() => bumpVisit('home'))
  const [shuffle, setShuffle] = useState(() => visit % 997)
  const picksApi = useApi<TodayPicks & { ok: boolean }>(() => api.get(`/api/today/picks?shuffle=${shuffle}`), [shuffle], { cacheKey: `today-picks:${shuffle}` })
  const notesProgress = useNotesProgress('*')

  const [activeTab, setActiveTab] = useState<HubTab>('for-you')
  const [focusIdx, setFocusIdx] = useState(0)

  const stats = statsApi.data
  const [nowDate] = useState(() => new Date())
  const now = nowDate.getTime()
  const updatedAt = stats?.fetchedAt ?? null

  const cont = useMemo(() => findContinue(items, clusters), [items, clusters])
  const also = useMemo(() => alsoInProgress(items, clusters, cont), [items, clusters, cont])
  const focusItems = useMemo(() => (cont ? [cont, ...also].slice(0, 5) : []), [cont, also])
  const pool = useMemo(() => discoverPool({ dsa: DSA_TOPICS, clusters: clusters ?? [], links: { subject: subjectHref } }), [clusters])
  const reviewDue = reviewApi.data?.dueCount ?? 0
  const steps = useMemo(() => nextSteps({ cont, stats: stats ?? null, reviewDue, gateDaily: dailyApi.data ?? null }), [cont, stats, reviewDue, dailyApi.data])

  const days30 = useMemo(() => (stats ? lastDays(30, stats, items) : []), [stats, items])
  const week = useMemo(() => (stats ? thisWeek(stats, items) : []), [stats, items])

  const recentActivity = useMemo(() => {
    if (!stats) return []
    const out: { at: number; text: ReactNode; to: string; verdict?: ReturnType<typeof verdictWord> }[] = []
    for (const s of stats.recent ?? []) {
      const at = Date.parse(s.submitted_at)
      if (!at) continue
      const v = verdictWord(s.verdict)
      out.push({
        at,
        to: '/submissions',
        verdict: v,
        text: (
          <>
            {v.tone === 'success' ? 'Solved' : 'Attempted'} <strong>{s.title}</strong>
            {s.language ? ` · ${s.language}` : ''}
          </>
        ),
      })
    }
    for (const [k, v] of Object.entries(items)) {
      if (!k.startsWith('page:') || !isDone(v) || !v.doneAt) continue
      const [topic, page] = k.slice(5).split('/')
      const t = DSA_TOPICS.find((x) => x.id === topic)
      out.push({
        at: Date.parse(v.doneAt),
        to: `/courses/dsa/${topic}/${page}`,
        text: (
          <>
            Read <strong>{humanize(page ?? '')}</strong>
            {t ? ` in ${t.title}` : ''}
          </>
        ),
      })
    }
    return out.sort((a, b) => b.at - a.at).slice(0, 10)
  }, [stats, items])

  if (statsApi.loading && !stats) return <HomeSkeleton />
  if (statsApi.error && !stats) {
    return (
      <div className="hb-page">
        <ErrorState message={statsApi.error} onRetry={statsApi.refetch} />
      </div>
    )
  }
  if (!stats) return <HomeSkeleton />

  const activeFocus = focusItems[focusIdx % Math.max(1, focusItems.length)] ?? null
  const focusPct = activeFocus
    ? activeFocus.page
      ? activeFocus.page.of
        ? Math.round((activeFocus.page.read / activeFocus.page.of) * 100)
        : 0
      : (activeFocus.pct ?? 0)
    : 0

  const challenge = stats.dailyChallenges?.find((c) => !c.completed) ?? stats.dailyChallenges?.[0]
  const quests = [
    challenge
      ? {
          key: 'challenge',
          line: challenge.completed ? `Completed: ${challenge.title}` : `Daily challenge: ${challenge.title}`,
          meta: challenge.completed ? `+${challenge.bonus_xp} XP earned` : <><ResetsIn /> · +{challenge.bonus_xp} XP</>,
          to: `/solve/${challenge.problem_rowid}`,
          done: !!challenge.completed,
        }
      : { key: 'challenge', line: 'Solve a coding problem today', meta: 'Any difficulty', to: '/problems', done: false },
    {
      key: 'gate',
      line: dailyApi.data?.solvedToday ? 'GATE question of the day done' : 'Answer the GATE question of the day',
      meta: dailyApi.data?.solvedToday ? 'Streak protected' : <ResetsIn />,
      to: '/gate/daily',
      done: !!dailyApi.data?.solvedToday,
    },
    {
      key: 'review',
      line: reviewDue > 0 ? `Review ${reviewDue} spaced-repetition ${reviewDue === 1 ? 'card' : 'cards'}` : 'Review queue cleared',
      meta: reviewDue > 0 ? 'GATE mastery retention' : 'All caught up',
      to: '/gate/review',
      done: reviewDue === 0,
    },
  ]
  const questsDone = quests.filter((q) => q.done).length

  const nextContest = (contestsApi.data?.contests ?? [])
    .filter((c) => c.startTime && c.startTime > now && c.phase !== 'FINISHED')
    .sort((a, b) => (a.startTime ?? 0) - (b.startTime ?? 0))[0]
  const examDate = planApi.data?.plan?.examDate ? Date.parse(planApi.data.plan.examDate) : NaN
  const daysToExam = Number.isFinite(examDate) ? Math.ceil((examDate - now) / 86_400_000) : null
  const mastery = clusters?.length ? Math.round(clusters.reduce((a, c) => a + progressOf(c), 0) / clusters.length) : 0
  const linked = accountsApi.data ? accountsApi.data.accounts.filter((a) => a.verified).length : 0
  const judges = accountsApi.data?.judges.length ?? 0
  const readyChapters = DSA_TOPICS.filter((t) => t.load).length

  const lvl = stats.level
  const nextRankName = LEVELS[Math.min(LEVELS.length - 1, lvl.level)]
  const xpPct = lvl.xpForNext > 0 ? Math.min(100, Math.round((lvl.xpInLevel / lvl.xpForNext) * 100)) : 100
  const xpLeft = Math.max(0, lvl.xpForNext - lvl.xpInLevel)
  const solvesLeft = Math.max(0, lvl.probsForNext - lvl.probsInLevel)

  const workspaces = [
    {
      title: 'Lessons & GATE Prep',
      to: '/courses',
      icon: BookOpen,
      live: activeFocus ? `Active: ${activeFocus.title}` : `${readyChapters} DSA chapters & GATE prep ready.`,
      links: [
        { label: 'DSA Course', to: '/courses/dsa' },
        { label: 'GATE Prep', to: '/gate' },
        { label: 'GATE Notes', to: '/courses' },
      ],
    },
    {
      title: 'Coding Judge',
      to: '/problems',
      icon: Code2,
      live: nextContest?.startTime
        ? `Next contest in ${until(nextContest.startTime - now)}: ${nextContest.name}`
        : `${stats.solved.toLocaleString('en-IN')} solved across external & native judges.`,
      links: [
        { label: 'Contests', to: '/contests' },
        { label: 'Workshop', to: '/workshop' },
        { label: 'Bookmarks', to: '/bookmarks' },
      ],
    },
    {
      title: 'Courses map',
      to: '/courses',
      icon: Compass,
      live: clusters ? `${mastery}% mastery across ${clusters.length} CS subjects.` : 'Interactive computer science curriculum map.',
      links: [
        { label: 'Map', to: '/courses?view=map' },
        { label: 'Ranks', to: '/courses?view=ranks' },
      ],
    },
    {
      title: 'GATE Exam Desk',
      to: '/gate',
      icon: GraduationCap,
      live:
        daysToExam != null && daysToExam >= 0
          ? `${daysToExam} days until GATE${reviewDue ? ` · ${reviewDue} review due` : ''}`
          : `${gateQuestions} past questions, timed CBT mocks, and analytics.`,
      links: [
        { label: 'PYQ Bank', to: '/gate/practice' },
        { label: 'CBT Mocks', to: '/gate/cbt' },
        { label: 'Review', to: '/gate/review' },
      ],
    },
    {
      title: 'Analytics & Profile',
      to: '/analytics',
      icon: BarChart3,
      live: `${Math.round(stats.accuracy)}% accuracy over ${stats.submissions.toLocaleString('en-IN')} submissions.`,
      links: [
        { label: 'Profile', to: '/profile' },
        { label: 'Achievements', to: '/achievements' },
        { label: 'Submissions', to: '/submissions' },
      ],
    },
    {
      title: 'Connected Judges',
      to: '/settings?tab=platform',
      icon: Trophy,
      live: judges ? `${linked} of ${judges} judge accounts synced.` : 'Sync Codeforces, AtCoder, and LeetCode.',
      links: [
        { label: 'Social', to: '/social' },
        { label: 'Appearance', to: '/theme' },
        { label: 'Settings', to: '/settings' },
      ],
    },
  ]

  const dateLabel = nowDate.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })
  const primaryStep = steps[0]

  return (
    <div className="hb-page">
      {/* Compact Command Header Bar */}
      <header className="hb-topbar has-sprinkles">
        <Sprinkles quantity={50} />
        <div>
          <p className="hb-hello-meta">
            {dateLabel} · daily goal {Math.min(stats.todayStats.solved, dailyGoal)}/{dailyGoal}
          </p>
          <h1 className="hb-hello">
            {greeting(nowDate)}, {name}
          </h1>
        </div>
        <div className="hb-pills">
          <Link to="/analytics" className="hb-pill is-accent" title="Active streak">
            <Flame className="size-3.5" />
            {stats.streak.current}d streak
          </Link>
          <Link to="/courses?view=ranks" className="hb-pill" title="Current rank and XP">
            <RankGlyph level={lvl.level} size={18} />
            Lv {lvl.level} · {lvl.name}
          </Link>
          <Link to="/settings?tab=prefs" className="hb-pill" title="Daily solve target">
            <Target className="size-3.5 text-text-muted" />
            {stats.todayStats.solved}/{dailyGoal} today
          </Link>
          <button
            type="button"
            className="hb-sync-btn"
            onClick={() => {
              statsApi.refetch()
              reviewApi.refetch()
              dailyApi.refetch()
              void refresh()
            }}
            title={updatedAt ? `Last synced ${timeAgo(updatedAt)}` : 'Sync stats'}
          >
            <RefreshCw className={cn('size-3.5', statsApi.loading && 'animate-spin')} />
            {statsApi.loading ? 'Syncing' : 'Sync'}
          </button>
        </div>
      </header>

      {/* Main 2-Column Asymmetric Bento Grid */}
      <div className="hb-grid">
        <div className="hb-main">
          {/* Hero Active Focus Split Card */}
          <section className={cn('hb-hero has-sprinkles has-figure')} aria-label={activeFocus ? 'Continue learning' : 'Start learning'}>
            <FeatureFx />
            {activeFocus ? (
              <>
                <div className="min-w-0">
                  <p className="hb-kicker">Continue · {activeFocus.subject}</p>
                  <h2 className="hb-hero-title">{activeFocus.title}</h2>
                  <p className="hb-hero-sub">
                    {primaryStep?.line ?? 'Pick up right where you left off with synchronized visualizations and practice.'}
                  </p>
                  <div className="hb-bar-wrap">
                    <div className="hb-bar" role="progressbar" aria-label={`${activeFocus.title} progress`} aria-valuenow={focusPct} aria-valuemin={0} aria-valuemax={100}>
                      <span style={{ width: `${Math.max(focusPct, 4)}%` }} />
                    </div>
                    <div className="hb-bar-meta">
                      <span>
                        {activeFocus.page
                          ? `Page ${Math.min(activeFocus.page.read + 1, activeFocus.page.of)} of ${activeFocus.page.of}`
                          : `${focusPct}% subject mastery`}
                      </span>
                      <span>{focusPct}%</span>
                    </div>
                  </div>
                  <div className="hb-hero-actions">
                    <Link to={activeFocus.to} {...prefetchHandlers(activeFocus.to)} className="hb-cta-primary">
                      Resume now
                      <ArrowRight className="size-4" />
                    </Link>
                    {primaryStep && primaryStep.to !== activeFocus.to && (
                      <Link to={primaryStep.to} {...prefetchHandlers(primaryStep.to)} className="hb-cta-ghost">
                        {primaryStep.cta}
                      </Link>
                    )}
                  </div>
                  {focusItems.length > 1 && (
                    <div className="hb-switch-row" role="group" aria-label="Switch active subject">
                      {focusItems.map((it, idx) => (
                        <button
                          key={it.to}
                          type="button"
                          className={cn('hb-switch-chip', idx === focusIdx % focusItems.length && 'is-on')}
                          onClick={() => setFocusIdx(idx)}
                        >
                          {it.title}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <div className="hb-stage">
                  <LiveFigure item={activeFocus} />
                </div>
              </>
            ) : (
              <>
                <div>
                  <p className="hb-kicker">Start your journey</p>
                  <h2 className="hb-hero-title">Pick your first topic or challenge</h2>
                  <p className="hb-hero-sub">Every algorithm unfolds step by step. Start a lesson, explore the Courses map, or solve a coding problem.</p>
                  <div className="mt-4">
                    <Discover pool={pool} scope="home" visit={visit} />
                  </div>
                </div>
                <div className="hb-stage">
                  <Spotlight visit={visit} />
                </div>
              </>
            )}
          </section>

          {/* Your path: the subject's own web, the chapter, today's plan, GATE questions waiting. */}
          <YourPath focusTo={activeFocus?.to} steps={steps} />

          {/* 4-Card Live Telemetry Strip */}
          <BlurFade inView delay={0.05}>
          <section className="hb-metrics" aria-label="Performance metrics">
            <div className="hb-metric">
              <span className="hb-metric-lbl">Total XP</span>
              <span className="hb-metric-val">
                <CountUp to={stats.totalXp} />
              </span>
              <Sparkline values={days30.map((d) => d.xp)} width={120} height={22} className="text-accent-brand" />
              <span className="hb-metric-sub">{xpLeft > 0 ? `${xpLeft.toLocaleString('en-IN')} to ${nextRankName}` : 'Max rank reached'}</span>
            </div>
            <div className="hb-metric">
              <span className="hb-metric-lbl">Problems solved</span>
              <span className="hb-metric-val">
                <CountUp to={stats.solved} />
              </span>
              <Sparkline values={days30.map((d) => d.solved)} width={120} height={22} className="text-accent-brand" />
              <span className="hb-metric-sub">{Math.round(stats.accuracy)}% acceptance</span>
            </div>
            <div className="hb-metric">
              <span className="hb-metric-lbl">Curriculum mastery</span>
              <span className="hb-metric-val">{mastery}%</span>
              <div className="hb-bar my-1.5">
                <span style={{ width: `${mastery}%` }} />
              </div>
              <span className="hb-metric-sub">{clusters?.length ?? 0} CS subjects</span>
            </div>
            <div className="hb-metric">
              <span className="hb-metric-lbl">{daysToExam != null && daysToExam >= 0 ? 'GATE countdown' : 'Best streak'}</span>
              <span className="hb-metric-val">
                {daysToExam != null && daysToExam >= 0 ? `${daysToExam}d` : `${stats.streak.best}d`}
              </span>
              <span className="hb-metric-sub">
                {daysToExam != null && daysToExam >= 0
                  ? `${reviewDue} review cards due`
                  : `${stats.submissions.toLocaleString('en-IN')} total submissions`}
              </span>
            </div>
          </section>
          </BlurFade>

          {/* Tabbed Workspace Panel (Zero vertical clutter) */}
          <section className="hb-panel" aria-label="Workspace explorer">
            <div className="hb-tabs" role="tablist" aria-label="Home sections">
              {(
                [
                  { id: 'for-you', label: 'For you', icon: Sparkles },
                  { id: 'library', label: 'Reading shelf', icon: BookOpen },
                  { id: 'activity', label: 'Recent activity', icon: Activity },
                  { id: 'workspaces', label: 'All Workspaces', icon: LayoutGrid },
                ] as const
              ).map((t) => {
                const IconComp = t.icon
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === t.id}
                    onClick={() => setActiveTab(t.id)}
                    className={cn('hb-tab', activeTab === t.id && 'is-on')}
                  >
                    <IconComp className="size-3.5" />
                    {t.label}
                  </button>
                )
              })}
            </div>

            {activeTab === 'for-you' && (
              <ForYou
                picks={picksApi.data ?? null}
                items={items}
                clusters={clusters}
                notesProgress={notesProgress}
                shuffle={shuffle}
                onShuffle={() => setShuffle((n) => n + 1)}
                loading={picksApi.loading}
              />
            )}

            {activeTab === 'library' && (
              <Bookshelf
                items={items}
                homeOf={(id) => {
                  const c = clusters?.find((x) => x.gate?.notes === id)
                  return `/courses/${c ? c.id : id}`
                }}
              />
            )}

            {activeTab === 'activity' && (
              <div>
                {recentActivity.length === 0 ? (
                  <p className="m-0 py-6 text-center text-sm text-text-muted">
                    No activity recorded yet.{' '}
                    <Link to="/problems" className="text-accent-brand hover:underline">
                      Solve your first problem
                    </Link>
                    .
                  </p>
                ) : (
                  <ol className="hb-act-list">
                    {recentActivity.map((item, idx) => (
                      <li key={idx}>
                        <Link to={item.to} className="hb-act-row">
                          <span className="hb-act-time">{timeAgo(item.at)}</span>
                          <span className="hb-act-text">{item.text}</span>
                          {item.verdict && <span className={cn('hb-verdict', `is-${item.verdict.tone}`)}>{item.verdict.word}</span>}
                        </Link>
                      </li>
                    ))}
                  </ol>
                )}
                <div className="mt-3 pt-2 border-t border-border text-right">
                  <Link to="/submissions" className="text-xs font-semibold text-accent-brand hover:underline">
                    View all submissions →
                  </Link>
                </div>
              </div>
            )}

            {activeTab === 'workspaces' && (
              <div className="hb-ws-grid">
                {workspaces.map((w) => {
                  const IconComp = w.icon
                  return (
                    <article key={w.title} className="hb-ws-card">
                      <div>
                        <div className="hb-ws-head">
                          <Link to={w.to} {...prefetchHandlers(w.to)} className="hb-ws-title">
                            {w.title}
                          </Link>
                          <IconComp className="size-4 text-text-muted" aria-hidden="true" />
                        </div>
                        <p className="hb-ws-live">{w.live}</p>
                      </div>
                      <div className="hb-ws-links">
                        {w.links.map((l) => (
                          <Link key={l.to} to={l.to} {...prefetchHandlers(l.to)} className="hb-ws-link">
                            {l.label}
                          </Link>
                        ))}
                      </div>
                    </article>
                  )
                })}
              </div>
            )}
          </section>
        </div>

        {/* Right Sticky Command Rail */}
        <aside className="hb-rail" aria-label="Daily quests, streak and rank">
          {/* Today's Quests */}
          <section className="hb-rail-card" aria-label="Daily quests">
            <div className="hb-rail-head">
              <h2 className="hb-rail-title">Today&apos;s quests</h2>
              <span className="hb-rail-badge">
                {questsDone}/{quests.length}
              </span>
            </div>
            <ul className="hb-quests">
              {quests.map((q) => (
                <li key={q.key}>
                  <Link to={q.to} {...prefetchHandlers(q.to)} className={cn('hb-quest', q.done && 'is-done')}>
                    <span className="hb-quest-check" aria-hidden="true">
                      {q.done ? <Check className="size-3.5" /> : <ArrowRight className="size-3" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="hb-quest-line">{q.line}</span>
                      {q.meta && <span className="hb-quest-meta">{q.meta}</span>}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {/* 7-Day Habit & Streak Card */}
          <section className="hb-rail-card" aria-label="Weekly consistency">
            <div className="hb-rail-head">
              <h2 className="hb-rail-title">This week</h2>
              <span className="hb-rail-badge">Best {stats.streak.best}d</span>
            </div>
            <div className="hb-week-row">
              {week.map((d) => {
                const count = d.solved + d.lessons
                return (
                  <div key={d.date} className={cn('hb-day', d.today && 'is-today', count > 0 && 'is-active')} title={`${d.label}: ${d.solved} solved, ${d.lessons} pages`}>
                    <span className="hb-day-dot">{count > 0 ? count : '·'}</span>
                    <span className="hb-day-lbl">{d.label.slice(0, 2)}</span>
                  </div>
                )
              })}
            </div>
            <p className="mt-3 mb-0 text-xs text-text-secondary">{weekSentence(week)}</p>
          </section>

          {/* Rank Progression Card */}
          <section className="hb-rail-card" aria-label="Rank progression">
            <div className="hb-rail-head">
              <div className="flex items-center gap-2.5">
                <RankGlyph level={lvl.level} size={32} />
                <div>
                  <h2 className="hb-rail-title">{lvl.name}</h2>
                  <p className="m-0 text-[12.5px] text-text-muted">
                    Level {lvl.level} of {LEVELS.length}
                  </p>
                </div>
              </div>
              <Link to="/courses?view=ranks" className="text-xs font-semibold text-accent-brand hover:underline">
                Ladder →
              </Link>
            </div>
            <div className="hb-bar" role="progressbar" aria-label={`XP towards the next level`} aria-valuenow={xpPct} aria-valuemin={0} aria-valuemax={100}>
              <span style={{ width: `${xpPct}%` }} />
            </div>
            <p className="mt-2.5 mb-0 text-[12.5px] text-text-secondary tabular-nums">
              {lvl.level < LEVELS.length
                ? `${xpLeft > 0 ? `${xpLeft.toLocaleString('en-IN')} XP` : 'XP done'}${solvesLeft > 0 ? ` · ${solvesLeft} solves` : ''} to ${nextRankName}`
                : 'Top rank achieved'}
            </p>
          </section>

          {/* Quick Jump Shortcuts */}
          <section className="hb-rail-card" aria-label="Quick launch">
            <div className="hb-rail-head">
              <h2 className="hb-rail-title">Quick launch</h2>
            </div>
            <div className="hb-quick-grid">
              <Link to="/problems" className="hb-quick-btn">
                <span className="hb-quick-name">Coding Judge</span>
                <span className="hb-quick-sub">Practice problems</span>
              </Link>
              <Link to="/gate" className="hb-quick-btn">
                <span className="hb-quick-name">GATE Prep</span>
                <span className="hb-quick-sub">{reviewDue > 0 ? `${reviewDue} due` : 'Notes & PYQs'}</span>
              </Link>
              <Link to="/courses" className="hb-quick-btn">
                <span className="hb-quick-name">Courses map</span>
                <span className="hb-quick-sub">{mastery}% mastery</span>
              </Link>
              <Link to="/contests" className="hb-quick-btn">
                <span className="hb-quick-name">Contests</span>
                <span className="hb-quick-sub">{nextContest?.startTime ? `In ${until(nextContest.startTime - now)}` : 'Upcoming'}</span>
              </Link>
            </div>
          </section>
        </aside>
      </div>
    </div>
  )
}

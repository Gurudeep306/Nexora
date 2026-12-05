import { useCallback, useEffect, useMemo, useState, type CSSProperties } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowRight, Crosshair, Flame, Maximize2, RefreshCw, Search } from 'lucide-react'
import {
  Button,
  ErrorState,
  LoadingBlock,
  PageHeader,
  RankGlyph,
  Tabs,
  XpBar,
} from '@/components/ui'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import { useAgentPageContext } from '@/context/AgentContext'
import { cn, formatNumber } from '@/lib/utils'
import { TitleTrack } from '@/components/nexus/TitleTrack'
import { WebLeaderboard } from '@/components/nexus/WebLeaderboard'
import { subjectHref } from '@/components/nexus/course'
import { continueFrom, isDue, nextStep as findNextStep } from '@/components/nexus/insights'
import { NexusPalette, type PaletteCommand } from '@/components/nexus/NexusPalette'
import { RadialSkeleton, RankCardSkeleton, useCelebration, useGoal, usePaletteHotkey } from '@/components/nexus/extras'
import type {
  NexusStatsResponse,
  NexusWebState,
  NexusWebStructure,
  RiftLevel,
  RiftPlayer,
} from '@/components/nexus/types'
import { cachedState, cachedStructure, loadWeb, mergeWeb } from '@/components/nexus/data'
import { INTRO_SKIP, pickIntro } from '@/components/nexus/intro'
import { NexusTree } from '@/components/nexus/tree/NexusTree'
import type { TreeData } from '@/components/nexus/tree/engine'
import { Icon } from '@/components/icon/Icon'
import { AtlasIndex } from '@/components/nexus/AtlasIndex'
import '@/components/nexus/atlas.css'

function webTitles(stats: NexusStatsResponse | null, player: RiftPlayer, levels: RiftLevel[]): NexusStatsResponse | null {
  if (!stats || stats.allTitles.length !== levels.length) return stats
  const cur = stats.allTitles[player.level - 1]
  const next = stats.allTitles[player.level] ?? null
  if (!cur) return stats
  const solved = player.probsInLevel + (levels[player.level - 1]?.minProblems ?? 0)
  return {
    ...stats,
    title: {
      current: cur,
      next,
      xpToNext: next ? Math.max(0, next.min_xp - player.xp) : 0,
      probsToNext: next ? Math.max(0, (next.min_problems ?? 0) - solved) : 0,
    },
  }
}

export default function NexusPage() {
  const [params] = useSearchParams()
  const node = params.get('node')
  const subject = params.get('subject') ?? (node?.includes(':') ? node.split(':')[0] : null)
  const nodeId = node?.includes(':') ? node.split(':').slice(1).join(':') : node
  return subject ? <SubjectRedirect subject={subject} node={nodeId} /> : <RadialOverview />
}

function SubjectRedirect({ subject, node }: { subject: string; node: string | null }) {
  const [structure, setStructure] = useState<NexusWebStructure | null>(() => cachedStructure())
  useEffect(() => {
    if (structure?.clusters.some((c) => c.id === subject)) return
    loadWeb(false)
      .then(({ structure: s }) => setStructure(s))
      .catch(() => setStructure((s) => s))
  }, [structure, subject])
  const c = structure?.clusters.find((x) => x.id === subject)
  if (c) return <Navigate to={subjectHref(c, node)} replace />
  if (structure && !c) return <Navigate to="/nexus" replace />
  return <LoadingBlock rows={6} />
}

function RadialOverview() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const [tab, setTab] = useState<'index' | 'map' | 'ranks'>(() => {
    const asked = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('tab') : null
    return asked === 'ranks' || asked === 'map' ? asked : 'index'
  })
  const [intro] = useState(() => pickIntro(typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches))
  const [introState, setIntroState] = useState<string>(intro.mode)
  useEffect(() => {
    const on = () => setIntroState('done')
    window.addEventListener(INTRO_SKIP, on)
    return () => window.removeEventListener(INTRO_SKIP, on)
  }, [])
  const { user } = useAuth()
  const username = user?.username ?? ''

  const [structure, setStructure] = useState<NexusWebStructure | null>(() => cachedStructure())
  const [state, setState] = useState<NexusWebState | null>(() => cachedState(username))
  const [error, setError] = useState<string | null>(null)
  const [refreshing, setRefreshing] = useState(false)
  const refresh = useCallback((fresh = false) => {
    setRefreshing(true)
    loadWeb(fresh)
      .then(({ structure: s, state: st }) => {
        setStructure(s)
        setState(st)
        setError(null)
      })
      .catch((e: unknown) => setError(e instanceof Error ? e.message : 'Failed to load the nexus'))
      .finally(() => setRefreshing(false))
  }, [])
  useEffect(() => {
    refresh(false)
  }, [refresh])
  const clusters = useMemo(() => (structure ? mergeWeb(structure, state) : null), [structure, state])
  const statsApi = useApi<NexusStatsResponse>(
    () => api.get<NexusStatsResponse>('/api/stats', { query: { username: username || undefined } }),
    [username],
    { cacheKey: `stats:${username}` },
  )

  const setSel = useCallback(
    (key: string | null) => {
      if (!key) return
      const [sid, ...rest] = key.split(':')
      const c = structure?.clusters.find((x) => x.id === sid)
      navigate(c ? subjectHref(c, rest.join(':')) : `/learn/${sid}/${rest.join(':')}`)
    },
    [navigate, structure],
  )
  const openSubject = useCallback(
    (id: string, nodeId?: string) => {
      const c = structure?.clusters.find((x) => x.id === id)
      navigate(c ? subjectHref(c, nodeId) : `/learn/${id}${nodeId ? `/${nodeId}` : ''}`, { state: { fromNexus: true } })
    },
    [navigate, structure],
  )

  const { goal, plan, setGoal } = useGoal(structure?.routes ?? [], clusters)
  const due = useMemo(() => {
    const out = new Set<string>()
    for (const c of clusters ?? []) for (const n of c.nodes) if (isDue(n)) out.add(`${c.id}:${n.id}`)
    return out
  }, [clusters])
  const next = useMemo(() => (clusters ? findNextStep(clusters) : null), [clusters])
  const resume = useMemo(() => (clusters ? continueFrom(clusters) : null), [clusters])

  const nextTopicInfo = useMemo(() => {
    const key = plan?.next[0] ?? next
    if (!key || !clusters) return null
    const [sid, ...rest] = key.split(':')
    const nid = rest.join(':')
    const c = clusters.find((x) => x.id === sid)
    const n = c?.nodes.find((x) => x.id === nid)
    return c && n ? { key, subjectName: c.name, topicName: n.n } : null
  }, [plan, next, clusters])

  const dueTopicInfo = useMemo(() => {
    const first = [...due][0]
    if (!first || !clusters) return null
    const [sid, ...rest] = first.split(':')
    const nid = rest.join(':')
    const c = clusters.find((x) => x.id === sid)
    const n = c?.nodes.find((x) => x.id === nid)
    return c && n ? { key: first, subjectName: c.name, topicName: n.n, count: due.size } : null
  }, [due, clusters])

  const treeData = useMemo<TreeData>(
    () => ({
      clusters: clusters ?? [],
      streams: structure?.streams ?? [],
      routes: structure?.routes ?? [],
      due,
      next: plan?.next[0] ?? next,
      here: resume?.key ?? null,
      goal,
      planOrder: plan?.order ?? null,
    }),
    [clusters, structure, due, next, resume, goal, plan],
  )
  useCelebration(clusters, !refreshing && !!state)
  const [paletteOpen, setPaletteOpen] = useState(false)
  usePaletteHotkey(() => setPaletteOpen(true))
  const [treeCmd, setTreeCmd] = useState<string | null>(() => (params.get('focus') ? `subject:${params.get('focus')}` : null))
  const run = (cmd: string) => {
    setTab('map')
    setTreeCmd(`${cmd}#${Date.now()}`)
  }
  const commands: PaletteCommand[] = [
    { id: 'next', label: 'Jump to my next step', hint: 'command', icon: <Crosshair className="size-4" />, run: () => run('next') },
    { id: 'fit', label: 'Fit the view', hint: '0', icon: <Maximize2 className="size-4" />, run: () => run('fit') },
    ...(structure?.routes ?? []).map((r) => ({ id: `goal:${r.id}`, label: `Goal path: ${r.name}`, hint: goal === r.id ? 'active' : 'goal', icon: <Icon name="flag" className="size-4" />, run: () => setGoal(r.id) })),
    ...(goal ? [{ id: 'goal:none', label: 'Clear the goal path', hint: 'goal', icon: <Icon name="x" className="size-4" />, run: () => setGoal(null) }] : []),
    ...(structure?.streams ?? []).map((st) => ({ id: `stream:${st.id}`, label: `Show ${st.name}`, hint: 'field', icon: <span className="block size-2.5 rounded-full" style={{ background: st.hue }} />, run: () => run(`stream:${st.id}`) })),
  ]

  const allNodes = useMemo(() => (clusters ?? []).flatMap((c) => c.nodes), [clusters])
  const mastered = allNodes.filter((n) => n.s === 2).length
  const started = (clusters ?? []).filter((c) => c.nodes.some((n) => n.s === 2 || n.p > 0)).length
  const pct = allNodes.length ? Math.round((mastered / allNodes.length) * 100) : 0

  const brief = useMemo(() => {
    if (!state || !clusters) return undefined
    const p = state.player
    return [
      `Web rank: level ${p.level} (${p.name}), ${p.xp} web XP across every subject; ${p.xpInLevel}/${p.xpForNext} XP toward the next level.`,
      `Nexus curriculum: ${clusters.length} subjects across CS domains; ${mastered}/${allNodes.length} topics mastered (${pct}%).`,
    ].join('\n')
  }, [state, clusters, mastered, allNodes.length, pct])
  useAgentPageContext({ label: 'Nexus', visibleText: brief })

  const header = (
    <PageHeader
      icon="nexus"
      eyebrow="Nexus Curriculum"
      title="Computer Science Skill Map"
      subtitle={
        clusters
          ? `${mastered} of ${allNodes.length} topics mastered (${pct}%) · ${started} of ${clusters.length} subjects active.`
          : 'Structured domain-to-subject roadmap and interactive dependency tree.'
      }
      actions={
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setPaletteOpen(true)} aria-label="Jump: search the curriculum">
            <Search className="size-3.5" />
            Jump
          </Button>
          <Button variant="outline" size="sm" onClick={() => refresh(true)} aria-label="Refresh nexus data">
            <RefreshCw className={cn('size-3.5', refreshing && 'animate-spin')} />
            Refresh
          </Button>
        </div>
      }
    />
  )

  if (!state || !clusters) {
    return (
      <div>
        {header}
        {error ? (
          <ErrorState message={error} onRetry={() => refresh(true)} />
        ) : (
          <>
            <RankCardSkeleton />
            <div className="mb-4 h-9" />
            <div className="grid grid-cols-[minmax(0,1fr)] gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
              <RadialSkeleton />
            </div>
          </>
        )}
      </div>
    )
  }

  const player = state.player
  const week = state.week
  const hud = (d: number) => ({ '--nx-hud-d': `${d}ms` }) as CSSProperties

  return (
    <div data-intro={introState === 'done' ? 'done' : 'fade'}>
      <div className="nx-hud" style={hud(0)}>
        {header}
      </div>

      {/* Executive Telemetry Bento Strip */}
      <section className="nx-hud nx-telemetry" style={hud(60)} aria-label="Curriculum progress">
        <div className="nx-stat-card">
          <div className="flex items-center gap-3">
            <RankGlyph level={player.level} size={36} />
            <div className="min-w-0 flex-1">
              <p className="nx-stat-kicker">Web Rank · Level {player.level}</p>
              <p className="m-0 font-display text-base font-semibold tracking-tight text-text-primary">{player.name}</p>
            </div>
            <span className="font-mono text-xs font-semibold text-accent-brand tabular-nums">{formatNumber(player.xp)} XP</span>
          </div>
          <div className="mt-2">
            <XpBar xp={player.xpInLevel} nextLevelXp={player.xpForNext} levelName={`Level ${player.level}`} />
          </div>
          <p className="nx-stat-sub">
            {player.xpToNext ? `~${player.conceptsToNext} topics (${formatNumber(player.xpToNext)} XP) to next rank` : 'Maximum web rank achieved'}
          </p>
        </div>

        <div className="nx-stat-card">
          <p className="nx-stat-kicker">Topics Mastered</p>
          <p className="nx-stat-big">
            {mastered} <span className="text-sm font-normal text-text-muted">/ {allNodes.length}</span>
          </p>
          <p className="nx-stat-sub">{pct}% of full CS curriculum</p>
        </div>

        <div className="nx-stat-card">
          <p className="nx-stat-kicker">This Week</p>
          <p className="nx-stat-big">+{week ? week.concepts : 0}</p>
          <p className="nx-stat-sub">+{formatNumber(week ? week.xp : 0)} XP earned</p>
        </div>

        <div className="nx-stat-card">
          <p className="nx-stat-kicker">Streak &amp; Scope</p>
          <p className="nx-stat-big flex items-center gap-1.5">
            <Flame className="size-5 text-accent-brand" aria-hidden="true" />
            {statsApi.data?.streak.current ?? 0}d
          </p>
          <p className="nx-stat-sub">
            {started}/{clusters.length} subjects active
          </p>
        </div>
      </section>

      {/* Next-Step Action Strip */}
      {(resume || nextTopicInfo || dueTopicInfo) && (
        <section className="nx-hud nx-next-strip" style={hud(100)} aria-label="Recommended next steps">
          {resume && (
            <button
              type="button"
              className="nx-next-card is-primary"
              onClick={() => openSubject(resume.subject, resume.key.split(':').slice(1).join(':'))}
            >
              <div className="min-w-0">
                <span className="nx-stat-kicker text-accent-brand">Resume Lesson</span>
                <span className="nx-next-title">{resume.name}</span>
                <span className="nx-next-why">{resume.subjectName}</span>
              </div>
              <ArrowRight className="size-4 shrink-0 text-accent-brand" />
            </button>
          )}
          {nextTopicInfo && nextTopicInfo.key !== resume?.key && (
            <button type="button" className="nx-next-card" onClick={() => setSel(nextTopicInfo.key)}>
              <div className="min-w-0">
                <span className="nx-stat-kicker">Recommended Next</span>
                <span className="nx-next-title">{nextTopicInfo.topicName}</span>
                <span className="nx-next-why">{nextTopicInfo.subjectName}</span>
              </div>
              <ArrowRight className="size-4 shrink-0 text-text-muted" />
            </button>
          )}
          {dueTopicInfo && (
            <button type="button" className="nx-next-card" onClick={() => setSel(dueTopicInfo.key)}>
              <div className="min-w-0">
                <span className="nx-stat-kicker">Due for Review ({dueTopicInfo.count})</span>
                <span className="nx-next-title">{dueTopicInfo.topicName}</span>
                <span className="nx-next-why">{dueTopicInfo.subjectName}</span>
              </div>
              <ArrowRight className="size-4 shrink-0 text-text-muted" />
            </button>
          )}
        </section>
      )}

      <div className="nx-hud mb-5 flex flex-wrap items-center justify-between gap-3" style={hud(140)}>
        <Tabs
          variant="pills"
          items={[
            { id: 'index', label: 'Skill Map', icon: <Icon name="book" className="size-3.5" aria-hidden="true" /> },
            { id: 'map', label: 'Interactive Tree', icon: <Icon name="map" className="size-3.5" aria-hidden="true" /> },
            { id: 'ranks', label: 'Ranks & Leaderboard', icon: <Icon name="trophy" className="size-3.5" aria-hidden="true" />, badge: statsApi.data ? statsApi.data.allTitles.length : undefined },
          ]}
          active={tab}
          onChange={(id) => setTab(id as 'index' | 'map' | 'ranks')}
        />
      </div>

      <NexusPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        clusters={clusters}
        streams={structure?.streams ?? []}
        commands={commands}
        onSubject={(id) => openSubject(id)}
        onConcept={(k) => setSel(k)}
      />

      {tab === 'index' ? (
        <AtlasIndex
          clusters={clusters}
          streams={structure?.streams ?? []}
          onOpen={(id) => openSubject(id)}
          onShow={(id) => {
            setTab('map')
            navigate(`/nexus?focus=${encodeURIComponent(id)}`, { replace: true })
          }}
        />
      ) : tab === 'ranks' ? (
        <div className="space-y-4">
          <WebLeaderboard />
          {statsApi.loading && !statsApi.data ? (
            <LoadingBlock rows={5} />
          ) : statsApi.error && !statsApi.data ? (
            <ErrorState message={statsApi.error} onRetry={statsApi.refetch} />
          ) : (
            <TitleTrack stats={webTitles(statsApi.data, player, state.riftLevels)} />
          )}
        </div>
      ) : (
        <NexusTree data={treeData} onTopic={(k) => setSel(k)} onSubject={(id) => openSubject(id)} onGoal={setGoal} command={treeCmd} />
      )}
    </div>
  )
}

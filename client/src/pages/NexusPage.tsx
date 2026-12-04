import { useTheme } from '@/context/ThemeContext'
import { useCallback, useEffect, useMemo, useState, type CSSProperties } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { RefreshCw } from 'lucide-react'
import {
  Button,
  Card,
  CardContent,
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
import { ContinueChip, RadialSkeleton, RankCardSkeleton, useCelebration, useGoal, usePaletteHotkey } from '@/components/nexus/extras'
import { Crosshair, Maximize2 } from 'lucide-react'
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
import { AtlasIndex, AtlasLedger } from '@/components/nexus/AtlasIndex'
import { dependents } from '@/components/nexus/atlas-data'
import '@/components/nexus/atlas.css'
import { isJournalKit } from '@/theme/styles'

/*
 * The Nexus.
 *   /nexus              all of computer science as one tree: field → subject
 *                       → chapter → topic, with your path drawn through it
 *                       (components/nexus/tree).
 * A subject's own page lives at /learn/<id>; old /nexus?subject= links
 * redirect there.
 */

/**
 * The rank ladder shown under /ranks on the overview, placed by the web
 * rank: same ladder (names, badges, XP and solve gates), across subjects.
 */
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
  // Older links: ?subject=x[&node=y] and ?node=x:y open the subject's page.
  const node = params.get('node')
  const subject = params.get('subject') ?? (node?.includes(':') ? node.split(':')[0] : null)
  const nodeId = node?.includes(':') ? node.split(':').slice(1).join(':') : node
  return subject ? <SubjectRedirect subject={subject} node={nodeId} /> : <RadialOverview />
}

/** Old links (/nexus?subject=x&node=y) open the subject's own page. */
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

/* ── every subject in one radial tree ── */

function RadialOverview() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  // The tree opens first everywhere (phones get its list layout).
  const [tab, setTab] = useState<'index' | 'map' | 'ranks'>(() => {
    const asked = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('tab') : null
    return asked === 'ranks' || asked === 'map' ? asked : 'index'
  })
  // The opening animation: full on the first open this session, short after.
  const [intro] = useState(() => pickIntro(typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches))
  const [introState, setIntroState] = useState<string>(intro.mode)
  useEffect(() => {
    const on = () => setIntroState('done')
    window.addEventListener(INTRO_SKIP, on)
    return () => window.removeEventListener(INTRO_SKIP, on)
  }, [])
  const { user } = useAuth()
  const username = user?.username ?? ''

  // From the device at once, then fresh in the background.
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

  // A concept opens its lesson, in place on its subject's page.
  const setSel = useCallback(
    (key: string | null) => {
      if (!key) return
      const [sid, ...rest] = key.split(':')
      const c = structure?.clusters.find((x) => x.id === sid)
      navigate(c ? subjectHref(c, rest.join(':')) : `/learn/${sid}/${rest.join(':')}`)
    },
    [navigate, structure],
  )
  // A subject opens its own page (with its tree); a node lands on it there.
  const openSubject = useCallback(
    (id: string, nodeId?: string) => {
      const c = structure?.clusters.find((x) => x.id === id)
      navigate(c ? subjectHref(c, nodeId) : `/learn/${id}${nodeId ? `/${nodeId}` : ''}`, { state: { fromNexus: true } })
    },
    [navigate, structure],
  )

  // Goal path, review hints, the next step, where you left off, celebrations.
  const { goal, plan, setGoal } = useGoal(structure?.routes ?? [], clusters)
  const due = useMemo(() => {
    const out = new Set<string>()
    for (const c of clusters ?? []) for (const n of c.nodes) if (isDue(n)) out.add(`${c.id}:${n.id}`)
    return out
  }, [clusters])
  const next = useMemo(() => (clusters ? findNextStep(clusters) : null), [clusters])
  const resume = useMemo(() => (clusters ? continueFrom(clusters) : null), [clusters])
  // What the tree draws: the merged web plus where you are and your goal.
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
  // Palette commands for the tree; the counter makes a repeat run again.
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
  const brief = useMemo(() => {
    if (!state || !clusters) return undefined
    const p = state.player
    return [
      `Web rank: level ${p.level} (${p.name}), ${p.xp} web XP across every subject; ${p.xpInLevel}/${p.xpForNext} XP toward the next level.`,
      `The Nexus tree: computer science as fields, ${clusters.length} subjects, chapters and topics; ${mastered}/${allNodes.length} topics learned.`,
    ]
      .filter(Boolean)
      .join('\n')
  }, [state, clusters, mastered, allNodes.length])
  useAgentPageContext({ label: 'Nexus', visibleText: brief })

  // The Field Journal calls the web "The Atlas": every subject a
  // constellation, every skill a star. Other styles keep "The Nexus".
  const atlas = isJournalKit(useTheme().shown.style)
  const deps = useMemo(() => dependents(clusters ?? []), [clusters])
  // A constellation is started once one of its stars is lit or begun (open alone isn't started).
  const started = (clusters ?? []).filter((c) => c.nodes.some((n) => n.s === 2 || n.p > 0)).length
  const pct = allNodes.length ? Math.round((mastered / allNodes.length) * 100) : 0
  const header = (
    <PageHeader
      icon="nexus"
      eyebrow="The Nexus"
      title="The tree of computer science"
      subtitle={
        clusters
          ? `Every field, subject, chapter and topic in one tree, with your path drawn through it. ${mastered} of ${allNodes.length} topics learned · ${started} of ${clusters.length} subjects started · ${pct}%.`
          : 'Every field, subject, chapter and topic in one tree, with your path drawn through it.'
      }
      actions={
        <Button variant="outline" size="sm" onClick={() => refresh(true)} aria-label="Refresh nexus data">
          <RefreshCw className={cn('size-3.5', refreshing && 'animate-spin')} />
          Refresh
        </Button>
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
    // The header fades in; the tree unfolds by itself.
    <div data-intro={introState === 'done' ? 'done' : 'fade'}>
      <div className="nx-hud" style={hud(0)}>
        {header}
      </div>
      {atlas ? (
        <div className="nx-hud" style={hud(70)}>
          <AtlasLedger
            level={player.level}
            name={player.name}
            xpInLevel={player.xpInLevel}
            xpForNext={player.xpForNext}
            toNext={player.xpToNext ? `about ${player.conceptsToNext} more ${player.conceptsToNext === 1 ? 'star' : 'stars'} to the next level` : 'top rank reached'}
            mastered={mastered}
            total={allNodes.length}
            week={week}
            streak={statsApi.data?.streak.current}
          />
        </div>
      ) : (
      /* The web rank telemetry strip. */
      <Card className="nx-hud mb-5 border-border bg-bg-surface" style={hud(70)}>
        <CardContent className="grid gap-5 p-4 sm:p-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
          <div className="min-w-0 space-y-2.5">
            <div className="flex flex-wrap items-center gap-3">
              <RankGlyph level={player.level} size={38} />
              <div className="min-w-0">
                <p className="font-display text-base font-semibold tracking-tight text-text-primary">
                  Level {player.level} · {player.name}
                </p>
                <p className="font-mono text-[11.5px] text-text-muted tabular-nums">
                  {mastered}/{allNodes.length} topics mastered · {formatNumber(player.xp)} web XP
                </p>
              </div>
            </div>
            <XpBar xp={player.xpInLevel} nextLevelXp={player.xpForNext} levelName={`Web ${player.name}`} />
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-secondary">
              {player.xpToNext ? (
                <span>
                  Next rank in{' '}
                  <span className="font-mono font-medium text-text-primary tabular-nums">
                    ~{player.conceptsToNext} topic{player.conceptsToNext === 1 ? '' : 's'}
                  </span>{' '}
                  · <span className="font-mono font-medium text-accent-brand tabular-nums">{formatNumber(player.xpToNext)} XP</span>
                </span>
              ) : (
                <span>Top web rank reached.</span>
              )}
              {week && (
                <span className="inline-flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-text-muted" aria-label="This week">
                  <span className="font-mono text-[10.5px] font-semibold tracking-wider uppercase text-text-muted">This week</span>
                  <span>
                    <span className="font-mono font-medium text-text-primary tabular-nums">{week.concepts}</span> mastered
                  </span>
                  <span>
                    <span className="font-mono font-medium text-text-primary tabular-nums">+{formatNumber(week.xp)}</span> XP
                  </span>
                  {statsApi.data && (
                    <span>
                      <span className="font-mono font-medium text-text-primary tabular-nums">{statsApi.data.streak.current}</span>d streak
                    </span>
                  )}
                </span>
              )}
            </div>
          </div>
          <div className="grid grid-cols-3 divide-x divide-border rounded-[8px] border border-border bg-bg-app/50">
            <div className="px-4 py-2.5 text-center">
              <p className="font-display text-xl font-semibold tracking-tight text-text-primary tabular-nums">{player.level}</p>
              <p className="mt-0.5 font-mono text-[10px] font-medium tracking-wider text-text-muted uppercase">Web Rank</p>
            </div>
            <div className="px-4 py-2.5 text-center">
              <p className="flex items-center justify-center gap-1 font-display text-xl font-semibold tracking-tight text-text-primary tabular-nums">
                <Icon name="flame" className="size-3.5 text-text-muted" aria-hidden="true" />
                {statsApi.data?.streak.current ?? '—'}
              </p>
              <p className="mt-0.5 font-mono text-[10px] font-medium tracking-wider text-text-muted uppercase">
                Streak{statsApi.data ? ` · ${statsApi.data.streak.best}` : ''}
              </p>
            </div>
            <div className="px-4 py-2.5 text-center">
              <p className="font-display text-xl font-semibold tracking-tight text-text-primary tabular-nums">{clusters.length}</p>
              <p className="mt-0.5 font-mono text-[10px] font-medium tracking-wider text-text-muted uppercase">Subjects</p>
            </div>
          </div>
        </CardContent>
      </Card>
      )}

      <div className="nx-hud mb-5 flex flex-wrap items-center justify-between gap-3" style={hud(140)}>
        <Tabs
          variant="pills"
          items={[
            { id: 'index', label: 'Skill Map', icon: <Icon name="book" className="size-3.5" aria-hidden="true" /> },
            { id: 'map', label: 'Tree View', icon: <Icon name="map" className="size-3.5" aria-hidden="true" /> },
            { id: 'ranks', label: 'Ranks', icon: <Icon name="trophy" className="size-3.5" aria-hidden="true" />, badge: statsApi.data ? statsApi.data.allTitles.length : undefined },
          ]}
          active={tab}
          onChange={(id) => setTab(id as 'index' | 'map' | 'ranks')}
        />
        {(tab === 'index' || tab === 'map') && resume && (
          <div className="flex min-w-0 flex-wrap items-center gap-3">
            <ContinueChip name={resume.name} subjectName={resume.subjectName} onClick={() => openSubject(resume.subject, resume.key.split(':').slice(1).join(':'))} />
          </div>
        )}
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
          deps={deps}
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

import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { QuestionBank } from '@/gate/notes/QuestionBank'
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ArrowRight, ChevronRight } from 'lucide-react'
import { ErrorState, RankGlyph, SubjectRankGlyph, Tabs } from '@/components/ui'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import { useAgentPageContext } from '@/context/AgentContext'
import { cn, formatNumber } from '@/lib/utils'
import { WebLeaderboard } from '@/components/nexus/WebLeaderboard'
import { useNotesSubjects } from '@/gate/notes/api'
import { loadProgress, loadTree, progressNow, quickNexus, treeNow } from '@/components/nexus/subjectTree'
import { NexusPalette } from '@/components/nexus/NexusPalette'
import { useGoal, usePaletteHotkey } from '@/components/nexus/extras'
import { HistorySpark, StudyPlanView } from '@/components/nexus/SubjectExtras'
import { SubjectContents } from '@/components/nexus/SubjectContents'
import { DsaBook, NotesBook } from '@/components/nexus/SubjectBook'
import { fmtMinutes, nextLesson, studyPlan } from '@/components/nexus/insights'
import type { NodeInsight } from '@/components/nexus/NodeExtras'
import { subjectHref } from '@/components/nexus/course'
import { SubjectWeb } from '@/components/courses/SubjectWeb'
import { useCourseTree } from '@/components/courses/tree'
import { progressOf, useNotesProgress } from '@/gate/notes/progress'
import { cachedState, cachedStructure, fetchNexusPath, loadWeb, mergeWeb, nexusPathKey } from '@/components/nexus/data'
import type { CrossLink, NexusNode, NexusWebStructure } from '@/components/nexus/types'
import { useInk } from '@/lib/ink'
import { SubjectSkeleton as InkSubjectSkeleton } from './subject/SubjectSkeleton'

// Nexora Ink (03 §D, §F): the new subject and skill pages, loaded only when the switch is on.
const InkSubject = lazy(() => import('./subject/InkSubject'))

/*
 * A subject's one page — its course tree: /learn/<id> (/learn/dsa for DSA).
 * The hero (name, stream, rank, Continue), the tree with its zones, goal
 * steps and review rings, a chapter overview and what it needs from other
 * subjects. Opening a node "blooms" its lesson in place: the camera flies
 * into the node, the tree folds into a path rail and the lesson fills the
 * page (/learn/<id>/<node>, /learn/dsa/skill/<node>).
 */

/* The lesson (notes reader, KaTeX, Markdown) is its own chunk: the tree never waits for it. */
const loadLesson = () => import('@/components/nexus/CourseLesson')
const CourseLesson = lazy(() => loadLesson().then((m) => ({ default: m.CourseLesson })))

/** The last bloom: which node opened, from where (to zoom back out to it). */
const bloom: { subject: string | null; node: string | null; origin: string } = { subject: null, node: null, origin: '50% 30%' }

/** The subject and node from the route (/learn/dsa has no subject: it is DSA). */
function useSubjectRoute() {
  const { subject, node } = useParams()
  const { pathname } = useLocation()
  return { subject: subject ?? (pathname.startsWith('/courses/dsa') ? 'dsa' : ''), node: node ?? null }
}

type Tab = 'lessons' | 'questions' | 'contents' | 'tree' | 'plan' | 'board'
const VIEWS: Tab[] = ['lessons', 'questions', 'contents', 'tree', 'plan', 'board']

export default function SubjectPage() {
  const ink = useInk()
  if (ink)
    return (
      <Suspense fallback={<InkSubjectSkeleton />}>
        <InkSubject />
      </Suspense>
    )
  return <ClassicSubject />
}

function ClassicSubject() {
  const { subject, node: nodeParam } = useSubjectRoute()
  const reduce = useReducedMotion()
  const location = useLocation()
  const navigate = useNavigate()
  const { user } = useAuth()
  const username = user?.username ?? ''
  // The written lessons by default (the skill list where a subject has none);
  // ?view=contents opens the skills (?view=tree, the old skill tree, lands on the lessons).
  // The tab follows the address (?view=…), so the Dock, Back and links that change
  // the address always change the tab, and opening another subject starts on its lessons.
  const urlTab = (() => {
    // Your rank lives once, in Courses → Ranks; an old ?view=ranks here opens the subject's leaderboard.
    const raw = new URLSearchParams(location.search).get('view')
    const v = (raw === 'ranks' ? 'board' : raw) as Tab
    return VIEWS.includes(v) ? v : 'lessons'
  })()
  const [tabPick, setTabState] = useState<Tab>(urlTab)
  useEffect(() => setTabState(urlTab), [urlTab, subject])
  const setTab = (t: Tab) => {
    setTabState(t)
    const q = new URLSearchParams(location.search)
    if (t === 'lessons') q.delete('view')
    else q.set('view', t)
    const next = q.toString()
    navigate({ search: next ? `?${next}` : '' }, { replace: true })
  }
  const [descOpen, setDescOpen] = useState(false)

  // The structure (streams, colours, cross links, goal routes): device first.
  const [structure, setStructure] = useState<NexusWebStructure | null>(() => cachedStructure())
  useEffect(() => {
    loadWeb(false)
      .then(({ structure: s }) => setStructure(s))
      .catch(() => {})
  }, [])
  const cluster = structure?.clusters.find((c) => c.id === subject) ?? null
  // Two courses from one subject: the GATE syllabus only, or the complete
  // university course (content/syllabus; nodes marked g are on the syllabus).
  const scoped = !!cluster?.gate?.syllabus
  const gateIds = useMemo(() => new Set((cluster?.nodes ?? []).filter((n) => n.g).map((n) => n.id)), [cluster])
  const [scopePick, setScopePick] = useState<'gate' | 'all'>(() => (new URLSearchParams(location.search).get('scope') === 'gate' ? 'gate' : 'all'))
  const setScope = (v: 'gate' | 'all') => {
    setScopePick(v)
    const url = new URL(window.location.href)
    if (v === 'gate') url.searchParams.set('scope', 'gate')
    else url.searchParams.delete('scope')
    window.history.replaceState(window.history.state, '', url)
  }
  const stream = structure?.streams?.find((s) => s.id === (cluster?.stream ?? cluster?.domain))
  const hueOf = useMemo(() => {
    const hue = new Map((structure?.streams ?? []).map((x) => [x.id, x.hue]))
    const of = new Map((structure?.clusters ?? []).map((c) => [c.id, hue.get(c.stream ?? c.domain)]))
    return (id: string) => of.get(id)
  }, [structure])

  // The tree paints at once from the device (memory, the cached structure,
  // IndexedDB), the reader's numbers fill the rings from a tiny request, and
  // the full response (lesson metrics, review memory, cross links) follows.
  const [treeTick, setTreeTick] = useState(0)
  const tree = useMemo(() => (subject ? treeNow(subject) : null), [subject, treeTick]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!subject) return
    let live = true
    loadTree(subject).then((t) => live && t && setTreeTick((x) => x + 1))
    return () => {
      live = false
    }
  }, [subject])
  const progApi = useApi(() => loadProgress(subject), [subject], { cacheKey: `nexus:progress:${subject}`, skip: !subject })
  const prog = progApi.data ?? (subject ? progressNow(subject, username) : null)
  const quick = useMemo(() => (tree && tree.subject.id === subject ? quickNexus(tree, prog) : null), [tree, prog, subject])
  const { data: raw, loading, error, refetch } = useApi(() => fetchNexusPath(subject), [subject], { cacheKey: nexusPathKey(subject), skip: !subject })
  // The next written lesson to read (Courses tree + reading progress): "Continue" opens it.
  const courseTree = useCourseTree()
  const notesProgress = useNotesProgress()
  const nextRead = useMemo(() => {
    const s = courseTree.data?.subjects.find((x) => x.id === subject)
    if (!s) return null
    const all = s.chapters.flatMap((c) => c.lessons)
    const written = all.filter((l) => /^\/courses\/(?!dsa\/)[^/]+\/(?!skill(?:\/|$))[^/?#]+/.test(l.href))
    if (!written.length) return null
    const at = (l: (typeof all)[number]) => {
      const m = /^\/courses\/([^/]+)\/([^/?#]+)/.exec(l.href)!
      return progressOf(notesProgress, m[1], m[2]).completed
    }
    return written.find((l) => !at(l)) ?? null
  }, [courseTree.data, notesProgress, subject])
  // A subject taught as written lessons measures progress in lessons (owner, 2026-12:
  // one structure per subject); skills stay in their own tab.
  const lessonCount = useMemo(() => {
    const s = courseTree.data?.subjects.find((x) => x.id === subject)
    if (!s) return null
    const written = s.chapters.flatMap((c) => c.lessons).filter((l) => /^\/courses\/(?!dsa\/)[^/]+\/(?!skill(?:\/|$))[^/?#]+/.test(l.href))
    if (!written.length) return null
    const done = written.filter((l) => {
      const m = /^\/courses\/([^/]+)\/([^/?#]+)/.exec(l.href)!
      return progressOf(notesProgress, m[1], m[2]).completed
    }).length
    return { done, total: written.length }
  }, [courseTree.data, notesProgress, subject])
  // Only this subject's own skills and links: other subjects are "Needs · X".
  const full = useMemo(() => {
    if (!raw || raw.subject?.id !== subject) return null
    const own = raw.nodes.filter((n) => !n.subject || n.subject === subject)
    const ids = new Set(own.map((n) => n.id))
    return { ...raw, nodes: own.map((n) => ({ ...n, requires: n.requires.filter((r) => ids.has(r)) })) }
  }, [raw, subject])
  const nexus = full ?? quick
  // Warm the lesson chunk once the tree is up.
  useEffect(() => {
    const idle = (cb: () => void) => ('requestIdleCallback' in window ? window.requestIdleCallback(cb, { timeout: 2500 }) : setTimeout(cb, 800))
    idle(() => void loadLesson().catch(() => {}))
  }, [])
  const isDsa = (nexus?.subject?.engine ?? (subject === 'dsa' ? 'dsa' : null)) === 'dsa'
  // Insights (time, weightage, peers, your notes, history) and the exam date.
  const insightsApi = useApi<{ ok: boolean; nodes: Record<string, NodeInsight>; zones: Record<string, number>; remainingMin: number; notes: Record<string, { note: string; bookmarked: boolean }>; history: { day: string; p: number }[] }>(
    () => api.get(`/api/nexus/insights/${subject}`),
    [subject],
    { cacheKey: `nexus:insights:${subject}`, skip: !subject },
  )
  const ins = insightsApi.data
  const planApi = useApi<{ ok: boolean; plan: { examDate?: string | null } | null }>(() => api.get('/api/gate/me/plan'), [], { cacheKey: 'gate:me:plan' })
  const examDate = planApi.data?.plan?.examDate ?? null
  const notesOpen = useNotesSubjects()
  const [notesLocal, setNotesLocal] = useState<Record<string, { note: string; bookmarked: boolean }>>({})

  // The open node lives in the path (/learn/<id>/<node>).
  const selectedId = nodeParam
  const subjRef = useMemo(() => ({ id: subject, engine: isDsa ? ('dsa' as const) : null }), [subject, isDsa])
  // The bloom: the camera flies into the node it opens — the tree zooms in
  // on it and fades as the lesson unfolds — and back out to it on return.
  const treeRef = useRef<HTMLDivElement>(null)
  const [returning] = useState(() => (bloom.subject === subject && bloom.node ? bloom : null))
  const setSelectedId = useCallback(
    (id: string | null) => {
      const to = subjectHref(subjRef, id)
      const el = id ? document.getElementById(`nx-node-${id}`) : null
      const tree = treeRef.current
      if (!el || !tree) return navigate(to)
      const r = el.getBoundingClientRect()
      const t = tree.getBoundingClientRect()
      const origin = `${Math.round(r.left + r.width / 2 - t.left)}px ${Math.round(r.top + 32 - t.top)}px`
      Object.assign(bloom, { subject, node: id, origin })
      if (reduce || typeof tree.animate !== 'function') return navigate(to)
      tree.style.transformOrigin = origin
      const a = tree.animate(
        [
          { transform: 'scale(1)', opacity: 1, filter: 'blur(0px)' },
          { transform: 'scale(1.7)', opacity: 0, filter: 'blur(2px)' },
        ],
        { duration: 320, easing: 'cubic-bezier(0.55, 0, 0.3, 1)', fill: 'forwards' },
      )
      let gone = false
      const go = () => {
        if (gone) return
        gone = true
        navigate(to)
      }
      a.onfinish = go
      window.setTimeout(go, 420)
    },
    [navigate, subjRef, subject, reduce],
  )
  const selectedNode = useMemo(() => nexus?.nodes.find((n) => n.id === selectedId) ?? null, [nexus, selectedId])
  useEffect(() => {
    if (selectedId) {
      Object.assign(bloom, { subject, node: selectedId })
      return
    }
    // Back on the tree: the node you came from, in view.
    const id = returning?.node
    if (!id) return
    const t = window.setTimeout(() => document.getElementById(`nx-node-${id}`)?.scrollIntoView({ block: 'center', behavior: 'auto' }), 30)
    return () => window.clearTimeout(t)
  }, [selectedId, subject, returning])

  // Goal steps, review rings (due or marked), ⌘K.
  const webClusters = useMemo(() => (structure ? mergeWeb(structure, cachedState(username)) : null), [structure, username])
  const { goal, plan, setGoal } = useGoal(structure?.routes ?? [], webClusters)
  const own = useCallback((k: string) => (k.startsWith(`${subject}:`) ? k.slice(subject.length + 1) : null), [subject])
  const steps = useMemo(() => {
    if (!plan || !nexus) return undefined
    const st = new Map(nexus.nodes.map((n) => [n.id, n]))
    const mine = plan.order.map(own).filter((x): x is string => !!x && !st.get(x)?.completed)
    return [...mine.filter((id) => st.get(id)?.unlocked), ...mine.filter((id) => !st.get(id)?.unlocked)].slice(0, 5)
  }, [plan, nexus, own])
  const [paletteOpen, setPaletteOpen] = useState(false)
  usePaletteHotkey(() => setPaletteOpen(true))

  // Continue: the open skill you are furthest into (nearest the start).
  const nextNode = useMemo(() => {
    let best: NexusNode | null = null
    for (const n of nexus?.nodes ?? []) {
      if (!n.unlocked || n.completed) continue
      if (!best || n.progress > best.progress || (n.progress === best.progress && n.zone < best.zone)) best = n
    }
    return best
  }, [nexus])


  const refreshAll = useCallback(() => {
    refetch()
    progApi.refetch()
    insightsApi.refetch()
    loadWeb(true)
      .then(({ structure: s }) => setStructure(s))
      .catch(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refetch])
  const onJump = useCallback(
    (l: CrossLink) => {
      if (l.subject === subject) setSelectedId(l.id)
      else {
        const c = structure?.clusters.find((x) => x.id === l.subject)
        navigate(c ? subjectHref(c, l.id) : `/courses/${l.subject}#${l.id}`)
      }
    },
    [subject, setSelectedId, structure, navigate],
  )

  useAgentPageContext({
    label: selectedNode ? `${nexus?.subject?.short ?? subject} · ${selectedNode.name}` : (nexus?.subject?.name ?? 'Subject'),
    visibleText: nexus
      ? [
          `Subject page: ${nexus.subject?.name}. ${nexus.subjectRank ? `Rank ${nexus.subjectRank.tier} (${nexus.subjectRank.title}), ${nexus.subjectRank.progress}%.` : ''}`,
          `Zones: ${nexus.zones.map((z) => `${z.level}. ${z.name} ${z.zoneProgress}%`).join('; ')}`,
          selectedNode ? `Open node: ${selectedNode.name} — ${selectedNode.progress}% (${selectedNode.completed ? 'mastered' : selectedNode.unlocked ? 'open' : 'locked'}).` : '',
        ]
          .filter(Boolean)
          .join('\n')
      : undefined,
  })

  if (!subject) return <Navigate to="/courses" replace />
  const legacy = !nodeParam && location.hash.length > 1 ? decodeURIComponent(location.hash.slice(1)) : null
  if (legacy && !legacy.startsWith('n-')) return <Navigate to={subjectHref(subjRef, legacy)} replace />
  if (structure && !cluster && !loading) return <Navigate to="/courses" replace />

  const loadingView = (
    <div aria-busy="true">
      <div className="mb-6 space-y-3">
        <div className="nx-skel h-4 w-40 rounded" />
        <div className="nx-skel h-9 w-72 max-w-full rounded" />
        <div className="nx-skel h-4 w-[32rem] max-w-full rounded" />
      </div>
      <div className="nx-skel h-[520px] rounded-2xl" />
    </div>
  )
  if (!nexus) return error ? <ErrorState message={error} onRetry={refetch} /> : loadingView

  const { player, zones, nodes: allNodes } = nexus
  const scope = scoped ? scopePick : 'all'
  const nodes = scope === 'gate' ? allNodes.filter((n) => gateIds.has(n.id)) : allNodes
  const beyondIds = scoped ? new Set(allNodes.filter((n) => !gateIds.has(n.id)).map((n) => n.id)) : undefined
  const rank = nexus.subjectRank
  const done = nodes.filter((n) => n.completed).length
  const pct = isDsa ? Math.round((done / Math.max(1, nodes.length)) * 100) : (rank?.progress ?? 0)
  const selZone = selectedNode ? zones.find((z) => z.level === selectedNode.zone) : null
  const notesHref = cluster?.gate?.notes && notesOpen.data?.some((x) => x.id === cluster.gate!.notes) ? `/courses/${cluster.gate.notes}` : null
  const notesId = notesHref ? cluster!.gate!.notes! : null
  const hasBook = isDsa || !!notesId
  // The old skill tree is now the chapter web at the top of the page: ?view=tree lands on the lessons.
  const tab: Tab = tabPick === 'tree' ? (hasBook ? 'lessons' : 'contents') : (tabPick === 'lessons' && !hasBook) || (tabPick === 'questions' && !notesId) ? 'contents' : tabPick
  const minutes = Object.fromEntries(Object.entries(ins?.nodes ?? {}).map(([id, x]) => [id, x.min]))
  const weight = Object.fromEntries(Object.entries(ins?.nodes ?? {}).map(([id, x]) => [id, x.w?.marks ?? 0]))
  const names = Object.fromEntries(nodes.map((n) => [n.id, n.name]))
  const planNodes = nodes.map((n) => ({ id: n.id, requires: n.requires, completed: n.completed, progress: n.progress }))
  const todayFirst = ins ? studyPlan(planNodes, minutes, weight, new Date(), 60).days[0]?.items[0]?.id ?? null : null

  const lessonView = selectedNode ? (
    <motion.div
      key={`lesson:${selectedNode.id}`}
      initial={reduce ? false : { opacity: 0.6, scale: 0.985, y: 6 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.985 }}
      transition={{ type: 'spring', stiffness: 240, damping: 30 }}
    >
      {/* Courses › Stream › Subject › Chapter */}
      <nav aria-label="Where you are" className="mb-5 flex flex-wrap items-center gap-1 text-[12px] text-text-muted">
        <Link to="/courses" className="hover:text-text-primary">
          Courses
        </Link>
        <ChevronRight className="size-3" aria-hidden="true" />
        <span className="font-medium text-text-secondary">
          {stream?.name ?? 'Stream'}
        </span>
        <ChevronRight className="size-3" aria-hidden="true" />
        <Link to={subjectHref(subjRef)} className="text-text-primary hover:underline">
          {nexus.subject?.name}
        </Link>
        <ChevronRight className="size-3" aria-hidden="true" />
        <span>{selZone?.name ?? `Zone ${selectedNode.zone}`}</span>
      </nav>
      <Suspense fallback={<div className="nx-skel h-[60vh] rounded-2xl" aria-busy="true" />}>
      <CourseLesson
        key={selectedNode.id}
        subject={subject}
        subjectName={nexus.subject?.name ?? subject}
        subjectHref={subjectHref(subjRef)}
        nodeHref={(id) => subjectHref(subjRef, id)}
        node={selectedNode}
        nodes={nodes}
        zoneName={selZone?.name ?? `Zone ${selectedNode.zone}`}
        zoneColor={selZone?.color ?? 'var(--color-primary)'}
        isDsa={isDsa}
        isGate={!!cluster?.gate}
        insight={ins?.nodes[selectedNode.id] ?? null}
        minutes={minutes}
        note={notesLocal[selectedNode.id] ?? ins?.notes[selectedNode.id] ?? null}
        onNoteSaved={(v) => setNotesLocal((m) => ({ ...m, [selectedNode.id]: v }))}
        nextId={nextLesson(nodes, selectedNode.id, steps ?? [])}
        onMastered={refreshAll}
        onJump={onJump}
        hueOf={hueOf}
        goTo={(id) => setSelectedId(id)}
      />
      </Suspense>
    </motion.div>
  ) : null

  return (
    <>
    <AnimatePresence mode="wait">
    {lessonView ?? (
    <motion.div
      key="tree"
      ref={treeRef}
      style={{ transformOrigin: returning?.origin ?? '50% 30%' }}
      initial={reduce ? false : returning ? { opacity: 0.5, scale: 1.25 } : (location.state as { fromNexus?: boolean } | null)?.fromNexus ? { scale: 0.94, opacity: 0.85 } : false}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.6 }}
      transition={{ duration: reduce ? 0.15 : 0.34, ease: [0.4, 0, 0.2, 1] }}
    >
      {/* Courses › Stream › Subject */}
      <nav aria-label="Where you are" className="ed-ui-sm ed-muted mb-8 flex flex-wrap items-center gap-1.5">
        <Link to="/courses" className="ed-link">
          Courses
        </Link>
        <ChevronRight className="size-3" aria-hidden="true" />
        <span>{stream?.name ?? 'Stream'}</span>
        <ChevronRight className="size-3" aria-hidden="true" />
        <span className="ed-ink" aria-current="page">
          {nexus.subject?.name}
        </span>
      </nav>

      {/* Header: kicker, serif title, lead, progress, the one clay action */}
      <header className="mb-12 grid gap-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
        <div className="min-w-0">
          <p className="ed-label ed-muted m-0">{stream?.name ?? (isDsa ? 'The DSA course' : 'Subject')}</p>
          <h1 className="ed-title mt-3 mb-0">{nexus.subject?.name}</h1>
          {nexus.subject?.description && (
            <div className="mt-3 max-w-[68ch]">
              <p id="subject-desc" className={cn('ed-lead mb-0', !descOpen && 'line-clamp-2')}>
                {nexus.subject.description}
              </p>
              {nexus.subject.description.length > 150 && (
                <button
                  type="button"
                  className="ed-link ed-ui-sm mt-1.5 cursor-pointer border-0 bg-transparent p-0"
                  aria-expanded={descOpen}
                  aria-controls="subject-desc"
                  onClick={() => setDescOpen((v) => !v)}
                >
                  {descOpen ? 'Less' : 'More'}
                </button>
              )}
            </div>
          )}
          <div className="mt-6">
            {lessonCount ? (
              <>
                <span className={cn('sx-progress', lessonCount.done >= lessonCount.total && 'is-done')} aria-hidden="true">
                  <span style={{ width: `${Math.round((lessonCount.done / lessonCount.total) * 100)}%` }} />
                </span>
                <p className="ed-caption ed-muted mt-2 mb-0 tabular-nums">
                  {lessonCount.done} of {lessonCount.total} lessons done · {Math.round((lessonCount.done / lessonCount.total) * 100)}%
                  {` · ${done} of ${nodes.length} skills mastered`}
                </p>
              </>
            ) : (
              <>
                <span className={cn('sx-progress', pct >= 100 && 'is-done')} aria-hidden="true">
                  <span style={{ width: `${pct}%` }} />
                </span>
                <p className="ed-caption ed-muted mt-2 mb-0 tabular-nums">
                  {done} of {nodes.length} skills mastered · {pct}%
                  {ins ? ` · about ${fmtMinutes(ins.remainingMin)} left` : ''}
                </p>
              </>
            )}
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            {nextRead ? (
              <Link to={nextRead.href} className="ed-btn ed-btn-clay nx-press">
                Continue · {nextRead.title} <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            ) : nextNode ? (
              <button type="button" className="ed-btn ed-btn-clay nx-press" onClick={() => setSelectedId(nextNode.id)}>
                Continue · {nextNode.name} <ArrowRight className="size-4" aria-hidden="true" />
              </button>
            ) : (
              <span className="ed-ui ed-ink-2">Every skill mastered.</span>
            )}
            {notesId && (
              <button type="button" className="ed-link ed-ui cursor-pointer" onClick={() => setTab('questions')}>
                Search questions
              </button>
            )}
            {cluster?.gate?.pyq && (
              <Link to={`/gate/practice?subject=${encodeURIComponent(cluster.gate.pyq)}`} className="ed-link ed-ui">
                Past GATE questions
              </Link>
            )}
            {isDsa && (
              <Link to="/problems" className="ed-link ed-ui">
                Practice
              </Link>
            )}
            {todayFirst && todayFirst !== nextNode?.id && (
              <button type="button" className="ed-link ed-ui cursor-pointer" onClick={() => setSelectedId(todayFirst)}>
                Today’s plan
              </button>
            )}
          </div>
        </div>
        {/* The subject rank: an ink seal and one line */}
        <div className="flex items-center gap-4 lg:max-w-xs lg:justify-end" aria-label="Subject rank">
          {isDsa ? <RankGlyph level={player.level} size={48} animated={false} /> : <SubjectRankGlyph tier={rank?.tierIndex ?? 0} size={48} />}
          <div className="min-w-0">
            <p className="ed-ui m-0 font-medium">
              {isDsa ? `Level ${player.level} · ${player.name}` : rank ? `${rank.tier} · ${rank.title}` : nexus.subject?.short}
            </p>
            <p className="ed-caption ed-muted mt-1 mb-0">
              {isDsa ? (
                player.xpGated || player.probGated ? (
                  <>Next rift: {player.xpGated ? `${formatNumber(Math.max(0, player.xpForNext - player.xpInLevel))} XP` : ''}{player.xpGated && player.probGated ? ' and ' : ''}{player.probGated ? `${Math.max(0, player.probsForNext - player.probsInLevel)} solves` : ''}</>
                ) : (
                  'Top rift reached.'
                )
              ) : rank?.toNext ? (
                <>
                  Next: {rank.toNext.tier} at {rank.toNext.at}% · about {rank.toNext.concepts} concept{rank.toNext.concepts === 1 ? '' : 's'}
                </>
              ) : rank?.coreDone ? (
                'Master: every core skill done.'
              ) : (
                'Top rank reached.'
              )}
            </p>
            {ins && ins.history.length > 1 && (
              <div className="mt-2">
                <HistorySpark points={ins.history} />
              </div>
            )}
          </div>
        </div>
      </header>

      {/* The subject's own web of chapters (the same shape as on the Courses map), lit as you finish them. */}
      <SubjectWeb subjectId={subject} />

      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <Tabs
          items={[
            ...(hasBook ? [{ id: 'lessons', label: 'Lessons' }] : []),
            ...(notesId ? [{ id: 'questions', label: 'Questions' }] : []),
            { id: 'contents', label: hasBook ? 'Skills' : 'Contents' },
            { id: 'plan', label: 'Plan' },
            { id: 'board', label: 'Leaderboard' },
          ]}
          active={tab}
          onChange={(id) => setTab(id as Tab)}
        />
        {scoped && (tab === 'contents' || tab === 'plan') && (
          <div className="flex flex-wrap items-center gap-3">
            <Tabs
              variant="pill"
              items={[
                { id: 'gate', label: 'GATE syllabus' },
                { id: 'all', label: 'Complete course' },
              ]}
              active={scope}
              onChange={(id) => setScope(id as 'gate' | 'all')}
            />
            <span className="ed-mono ed-muted text-[12px]">
              {scope === 'gate' ? `${nodes.length} of ${allNodes.length} lessons are on the GATE syllabus` : `${allNodes.length - gateIds.size} lessons go beyond GATE`}
            </span>
          </div>
        )}
      </div>

      {tab === 'lessons' ? (
        isDsa ? (
          <DsaBook aside={undefined} />
        ) : (
          <NotesBook notesId={notesId!} aside={undefined} />
        )
      ) : tab === 'questions' && notesId ? (
        <QuestionBank subject={notesId} />
      ) : tab === 'contents' ? (
        <SubjectContents
          zones={zones}
          nodes={nodes}
          minutes={minutes}
          zoneWord={isDsa ? 'Zone' : 'Chapter'}
          nextId={nextNode?.id ?? null}
          onOpen={(id) => setSelectedId(id)}
          aside={undefined}
          beyond={scope === 'all' ? beyondIds : undefined}
        />
      ) : tab === 'plan' ? (
        <StudyPlanView subject={subject} nodes={planNodes} names={names} minutes={minutes} weight={weight} examDate={examDate} onPick={(id) => setSelectedId(id)} />
      ) : (
        <WebLeaderboard subject={subject} subjectName={nexus.subject?.name} />
      )}


    </motion.div>
    )}
    </AnimatePresence>
      <NexusPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        clusters={webClusters ?? []}
        streams={structure?.streams ?? []}
        commands={[
          ...(structure?.routes ?? []).map((r) => ({ id: `goal:${r.id}`, label: `Goal path: ${r.name}`, hint: goal === r.id ? 'active' : 'goal', run: () => setGoal(r.id) })),
          ...(goal ? [{ id: 'goal:none', label: 'Clear the goal path', hint: 'goal', run: () => setGoal(null) }] : []),
          { id: 'courses', label: 'All courses', hint: 'page', run: () => navigate('/courses') },
        ]}
        onSubject={(id) => {
          const c = structure?.clusters.find((x) => x.id === id)
          if (c) navigate(subjectHref(c))
        }}
        onConcept={(k) => {
          const [s2, ...rest] = k.split(':')
          if (s2 === subject) setSelectedId(rest.join(':'))
          else {
            const c = structure?.clusters.find((x) => x.id === s2)
            if (c) navigate(subjectHref(c, rest.join(':')))
          }
        }}
      />
    </>
  )
}

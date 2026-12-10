/*
  The Courses map (PLAN §3.2–3.5): every subject as a solid box with its own
  small web of chapters, linked by its real prerequisites, on one bounded plane.

  Built on React Flow (@xyflow/react, MIT; the "custom nodes", "custom edges",
  MiniMap, Controls and translateExtent/nodeExtent pieces from its docs):
  - boxes can be dragged, but never off the plane (nodeExtent), and the view
    can never be panned into nothing (translateExtent);
  - hovering or focusing a box keeps its prerequisites and what it unlocks
    sharp and fades the rest (lineage focus);
  - links are calm: a faint underlay, the line, a solid dart head; only the
    path out of the subject you are on moves (CSS, still under reduced motion);
  - no layout in the browser: positions come from the build;
  - related subjects sit in clusters (their streams): an outlined area with the
    cluster's name and one line on what it covers. The outline shows only
    while all of its subjects are in their places (owner, 2026-12): drag one
    away and that cluster's outline fades; Reset brings everything back;
  - Reset puts every box and the view back where they started; zoom buttons
    sit at the top right, clear of the Dock.
*/
import { memo, useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import {
  Background,
  BaseEdge,
  Handle,
  MiniMap,
  Panel,
  Position,
  ReactFlow,
  ReactFlowProvider,
  getBezierPath,
  useNodesInitialized,
  useNodesState,
  useReactFlow,
  type Edge,
  type EdgeProps,
  type Node,
  type NodeProps,
} from '@xyflow/react'
import '@xyflow/react/dist/base.css'
import { useNavigate } from 'react-router-dom'
import { Crosshair, Maximize, Minimize, Minus, Plus, RotateCcw, Scan } from 'lucide-react'
import { useTheme } from '@/context/ThemeContext'
import { MiniWeb } from './MiniWeb'
import { subjectPage, type CourseTree, type SubjectProgress, type TreeSubject } from './tree'
import './courses.css'

type SubjectData = { subject: TreeSubject; progress?: SubjectProgress; stream: string; state: 'done' | 'going' | 'new'; dim: boolean }
type SubjectNodeT = Node<SubjectData, 'subject'>
type ClusterData = { name: string; line: string; hue: string; count: number; dim: boolean; away?: boolean }
type ClusterNodeT = Node<ClusterData, 'cluster'>
type MapNode = SubjectNodeT | ClusterNodeT
type LinkData = { dim: boolean; next: boolean; lit: boolean }
type LinkEdgeT = Edge<LinkData, 'link'>

const pct = (n: number) => `${Math.round(n * 100)}%`

const SubjectBox = memo(function SubjectBox({ data, selected }: NodeProps<SubjectNodeT>) {
  const { subject: s, progress, stream, state, dim } = data
  const doneChapters = s.chapters.filter((c) => (progress?.chapters[c.id] ?? 0) >= 1).length
  const tone = s.color || 'var(--color-accent-brand)'
  return (
    <div
      className="cm-subject ui-solid"
      data-state={state}
      data-dim={dim || undefined}
      data-selected={selected || undefined}
      style={{ ['--cm-tone' as string]: tone }}
    >
      <Handle type="target" position={Position.Left} isConnectable={false} className="cm-port" />
      <div className="cm-subject-top">
        <span className="cm-stream">{stream}</span>
        <span className="cm-pip" aria-hidden="true" />
      </div>
      <div className="cm-subject-mid">
        <span className="cm-title">{s.name}</span>
        <MiniWeb subject={s} progress={progress?.chapters} className="cm-web" />
      </div>
      <div className="cm-status">
        {s.soon
          ? `${s.chapters.length} modules · coming soon`
          : state === 'new'
          ? `${s.chapters.length} chapters · ${s.pyqs ? `${s.pyqs} GATE questions` : `${s.lessons} lessons`}`
          : `${doneChapters} of ${s.chapters.length} chapters · ${pct(progress?.done ?? 0)}`}
      </div>
      <div className="cm-bar" aria-hidden="true">
        <span style={{ width: pct(progress?.done ?? 0) }} />
      </div>
      <Handle type="source" position={Position.Right} isConnectable={false} className="cm-port" />
    </div>
  )
})

const LinkLine = memo(function LinkLine(p: EdgeProps<LinkEdgeT>) {
  const [d] = getBezierPath({
    sourceX: p.sourceX,
    sourceY: p.sourceY,
    targetX: p.targetX - 8,
    targetY: p.targetY,
    sourcePosition: p.sourcePosition,
    targetPosition: p.targetPosition,
  })
  const cls = ['cm-link', p.data?.dim && 'is-dim', p.data?.next && 'is-next', p.data?.lit && 'is-lit'].filter(Boolean).join(' ')
  return (
    <g className={cls}>
      <path d={d} className="cm-link-under" />
      <BaseEdge id={p.id} path={d} className="cm-link-core" markerEnd="url(#cm-dart)" />
      {p.data?.next && <path d={d} className="cm-link-comet" />}
    </g>
  )
})

/** A cluster of related subjects: an outlined area, its name and one line. */
const ClusterBox = memo(function ClusterBox({ data }: NodeProps<ClusterNodeT>) {
  return (
    <section className="cm-cluster" data-dim={data.dim || undefined} data-away={data.away || undefined} aria-hidden={data.away || undefined} style={{ ['--cm-hue' as string]: data.hue }} aria-label={`${data.name}: ${data.line}`}>
      <header className="cm-cluster-head">
        <span className="cm-cluster-name">
          <i className="cm-cluster-dot" aria-hidden="true" />
          {data.name}
          <span className="cm-cluster-count">{data.count} subjects</span>
        </span>
        <span className="cm-cluster-line">{data.line}</span>
      </header>
    </section>
  )
})

const nodeTypes = { subject: SubjectBox, cluster: ClusterBox }
const edgeTypes = { link: LinkLine }

/** Everything a subject needs (before it) and unlocks (after it). */
function lineage(id: string, links: [string, string][]): Set<string> {
  const out = new Set([id])
  const walk = (from: string, dir: 0 | 1) => {
    for (const l of links)
      if (l[dir] === from && !out.has(l[1 - dir])) {
        out.add(l[1 - dir])
        walk(l[1 - dir], dir)
      }
  }
  walk(id, 0)
  walk(id, 1)
  return out
}

function CourseCanvas({
  tree,
  progress,
  only,
  full,
  onFull,
}: {
  tree: CourseTree
  progress: Record<string, SubjectProgress>
  only: Set<string> | null
  full: boolean
  onFull: () => void
}) {
  const navigate = useNavigate()
  const { mode } = useTheme()
  const rf = useReactFlow()
  const [hover, setHover] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const streamName = useMemo(() => Object.fromEntries(tree.streams.map((s) => [s.id, s.name])), [tree])
  const box = tree.box.subject

  // The subject you are on: the furthest along that is not finished yet.
  const current = useMemo(() => {
    let best: string | null = null
    let at = 0
    for (const s of tree.subjects) {
      const d = progress[s.id]?.done ?? 0
      if (d > at && d < 1) {
        best = s.id
        at = d
      }
    }
    return best
  }, [tree, progress])

  const focus = useMemo(() => (hover ? lineage(hover, tree.links) : null), [hover, tree.links])

  // Clusters first (React Flow needs a parent before its children); a subject's
  // position is relative to its cluster. Boxes keep where you dragged them until Reset.
  const clusterOf = useMemo(() => {
    const m = new Map<string, NonNullable<CourseTree['clusters']>[number]>()
    for (const c of tree.clusters ?? []) m.set(c.id, c)
    return m
  }, [tree.clusters])
  const build = useCallback(
    (moved: Map<string, { x: number; y: number }>): MapNode[] => {
      const out: MapNode[] = []
      for (const c of tree.clusters ?? []) {
        const members = tree.subjects.filter((s) => s.stream === c.id)
        out.push({
          id: `cluster:${c.id}`,
          type: 'cluster',
          position: { x: c.x, y: c.y },
          width: c.w,
          height: c.h,
          draggable: false,
          selectable: false,
          focusable: false,
          zIndex: -1,
          data: { name: c.name, line: c.line, hue: c.hue, count: c.members, dim: !!focus && !members.some((m) => focus.has(m.id)) },
        })
      }
      for (const s of tree.subjects) {
        const d = progress[s.id]?.done ?? 0
        out.push({
          id: s.id,
          type: 'subject',
          position: moved.get(s.id) ?? { x: s.at[0] - box.w / 2, y: s.at[1] - box.h / 2 },
          width: box.w,
          height: box.h,
          data: { subject: s, progress: progress[s.id], stream: streamName[s.stream] ?? s.stream, state: d >= 1 ? 'done' : d > 0 ? 'going' : 'new', dim: (!!focus && !focus.has(s.id)) || (!!only && !only.has(s.id)) },
          ariaLabel: `${s.name}: ${pct(d)} done. Open`,
        })
      }
      return out
    },
    [tree, progress, focus, streamName, box.w, box.h, only],
  )
  const [nodes, setNodes, onNodesChange] = useNodesState<MapNode>([])
  useEffect(() => {
    setNodes((prev) => build(new Map(prev.map((n) => [n.id, n.position]))))
  }, [build, setNodes])
  // A cluster's outline is drawn only while every subject of it is still inside it.
  const shown = useMemo<MapNode[]>(() => {
    const at = new Map(nodes.filter((n) => n.type === 'subject').map((n) => [n.id, n.position]))
    return nodes.map((n) => {
      if (n.type !== 'cluster') return n
      const c = clusterOf.get(n.id.slice('cluster:'.length))
      if (!c) return n
      const inside = tree.subjects
        .filter((s) => s.stream === c.id)
        .every((s) => {
          const p = at.get(s.id)
          return !!p && p.x >= c.x - 2 && p.y >= c.y - 2 && p.x + box.w <= c.x + c.w + 2 && p.y + box.h <= c.y + c.h + 2
        })
      return inside === !n.data.away ? n : { ...n, data: { ...n.data, away: !inside } }
    })
  }, [nodes, clusterOf, tree.subjects, box.w, box.h])

  const edges = useMemo<LinkEdgeT[]>(
    () =>
      tree.links.map(([a, b]) => ({
        id: `${a}>${b}`,
        source: a,
        target: b,
        type: 'link',
        focusable: false,
        data: {
          dim: !!focus && !(focus.has(a) && focus.has(b)),
          next: a === current,
          lit: (progress[a]?.done ?? 0) >= 1,
        },
      })),
    [tree.links, focus, current, progress],
  )

  // The plane: the drawing plus a margin; boxes and the view both stay inside.
  const M = 320
  const extent: [[number, number], [number, number]] = [
    [-M, -M],
    [tree.size.w + M, tree.size.h + M],
  ]

  const goTo = useCallback(
    (id: string) => {
      const s = tree.subjects.find((x) => x.id === id)
      if (!s) return
      void rf.setCenter(s.at[0], s.at[1], { zoom: 1, duration: 450 })
      setHover(id)
    },
    [rf, tree.subjects],
  )

  // Where the map opens (owner, 2026-12: wide, from the top-left cluster): as
  // much of the board as stays readable. Reset comes back here too.
  const home = useCallback(
    (duration: number) => {
      // A part of the map on its own (GATE's syllabus, no clusters) opens showing all of it.
      if (!tree.clusters?.length) {
        void rf.fitView({ padding: { top: '72px', bottom: '56px', left: '24px', right: '24px' }, duration, maxZoom: 1 })
        return
      }
      const paneW = (document.querySelector('.cm-flow') as HTMLElement | null)?.clientWidth ?? 1200
      const z = Math.max(0.55, Math.min(0.85, (paneW - 48) / (tree.size.w + 40)))
      const fits = tree.size.w * z <= paneW - 48
      const x = fits ? (paneW - tree.size.w * z) / 2 : 16
      // Below the search and view tools, so the first cluster's heading is clear.
      void rf.setViewport({ x, y: paneW < 620 ? 108 : 64, zoom: z }, { duration })
    },
    [rf, tree.size.w, tree.clusters],
  )
  const reset = useCallback(() => {
    setHover(null)
    setNodes(build(new Map()))
    home(400)
  }, [build, setNodes, home])

  // A part of the map on its own fits once React Flow has measured every box
  // (fitting before that leaves the edges cut off).
  const measured = useNodesInitialized()
  useEffect(() => {
    if (measured && !tree.clusters?.length) home(0)
  }, [measured, tree.clusters, home])

  // Entering or leaving full screen resizes the pane: open the wide view again
  // for the new size (after the browser has laid it out).
  const firstFull = useRef(true)
  useEffect(() => {
    if (firstFull.current) {
      firstFull.current = false
      return
    }
    const t = window.setTimeout(() => home(300), 120)
    return () => window.clearTimeout(t)
  }, [full, home])

  // Keys (PLAN §3.4): F fits the whole map, Esc clears the focus.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return
      if (e.key === 'f' || e.key === 'F') void rf.fitView({ padding: 0.06, duration: 400 })
      if (e.key === 'Escape') setHover(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [rf])

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    return tree.subjects
      .filter((s) => s.name.toLowerCase().includes(q) || s.short?.toLowerCase() === q || s.chapters.some((c) => c.title.toLowerCase().includes(q)))
      .slice(0, 6)
  }, [query, tree.subjects])

  return (
    <ReactFlow
      nodes={shown}
      edges={edges}
      nodeTypes={nodeTypes}
      edgeTypes={edgeTypes}
      onNodesChange={onNodesChange}
      onNodeClick={(_, n) => n.type === 'subject' && navigate(subjectPage(n.id))}
      onNodeMouseEnter={(_, n) => n.type === 'subject' && setHover(n.id)}
      onNodeMouseLeave={() => setHover(null)}
      forceColorMode={mode === 'dark' ? 'dark' : 'light'}
      translateExtent={extent}
      nodeExtent={extent}
      minZoom={tree.clusters?.length ? 0.3 : 0.15}
      maxZoom={1.4}
      onInit={() => home(0)}
      nodesConnectable={false}
      elementsSelectable
      proOptions={{ hideAttribution: true }}
      className="cm-flow"
      aria-label="Courses map"
    >
      <svg width="0" height="0" className="cm-defs" aria-hidden="true">
        <defs>
          {/* A solid dart: two wings meeting a notch behind the tip. */}
          <marker id="cm-dart" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="9" markerHeight="9" orient="auto-start-reverse">
            <path d="M1 1.5 L11 6 L1 10.5 L4 6 Z" fill="context-stroke" className="cm-dart" />
          </marker>
        </defs>
      </svg>
      <Background gap={28} size={1} className="cm-dots" />
      <Panel position="top-right" className="cm-zoom" aria-label="View">
        <button type="button" className="cm-tool cm-tool--icon" onClick={() => void rf.zoomIn({ duration: 200 })} aria-label="Zoom in" title="Zoom in">
          <Plus className="size-4" aria-hidden="true" />
        </button>
        <button type="button" className="cm-tool cm-tool--icon" onClick={() => void rf.zoomOut({ duration: 200 })} aria-label="Zoom out" title="Zoom out">
          <Minus className="size-4" aria-hidden="true" />
        </button>
        <button type="button" className="cm-tool cm-tool--icon" onClick={() => void rf.fitView({ padding: 0.04, duration: 400 })} aria-label="Fit the whole map" title="Fit the whole map (F)">
          <Scan className="size-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          className="cm-tool cm-tool--icon"
          onClick={onFull}
          aria-label={full ? 'Leave full screen' : 'Full screen'}
          aria-pressed={full}
          title={full ? 'Leave full screen (Esc)' : 'Full screen'}
        >
          {full ? <Minimize className="size-4" aria-hidden="true" /> : <Maximize className="size-4" aria-hidden="true" />}
        </button>
        <button type="button" className="cm-tool" onClick={reset} aria-label="Reset" title="Put every box and the view back">
          <RotateCcw className="size-4" aria-hidden="true" />
          <span className="cm-tool-label">Reset</span>
        </button>
      </Panel>
      <MiniMap
        pannable
        zoomable
        position="bottom-right"
        nodeBorderRadius={8}
        nodeColor={(n) => (n.type === 'cluster' ? 'var(--cm-mini-cluster)' : (n.data as SubjectData).state === 'done' ? 'var(--cm-mini-done)' : (n.data as SubjectData).state === 'going' ? 'var(--cm-mini-going)' : 'var(--cm-mini-new)')}
        maskColor="var(--cm-mini-mask)"
        ariaLabel="Overview of the map"
      />
      <Panel position="top-left" className="cm-tools">
        <div className="cm-find">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && matches[0]) goTo(matches[0].id)
            }}
            placeholder="Find a subject or chapter"
            aria-label="Find a subject or chapter"
          />
          {matches.length > 0 && (
            <ul className="cm-find-list ui-solid" role="listbox">
              {matches.map((s) => (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => {
                      goTo(s.id)
                      setQuery('')
                    }}
                  >
                    {s.name}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        {current && (
          <button type="button" className="cm-tool" onClick={() => goTo(current)} aria-label="Where am I" title="Where am I">
            <Crosshair className="size-4" aria-hidden="true" />
            <span className="cm-tool-label">Where am I</span>
          </button>
        )}
      </Panel>
      <Panel position="bottom-left" className="cm-legend" aria-label="Legend">
        <span>
          <i data-k="done" /> Finished
        </span>
        <span>
          <i data-k="going" /> Under way
        </span>
        <span>
          <i data-k="new" /> Not started
        </span>
      </Panel>
    </ReactFlow>
  )
}

/*
  Full screen: the browser's own full screen where it exists (Fullscreen API on
  the map's frame), else the frame covers the window (iPhone Safari has no
  element full screen). Esc leaves either way.
*/
function useFullScreen(ref: RefObject<HTMLDivElement | null>) {
  const [full, setFull] = useState(false)
  useEffect(() => {
    const onChange = () => setFull(document.fullscreenElement === ref.current && !!ref.current)
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [ref])
  // The window-covering fallback: Esc leaves, and the page behind does not scroll.
  const covering = full && !document.fullscreenElement
  useEffect(() => {
    if (!covering) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setFull(false)
    window.addEventListener('keydown', onKey)
    const html = document.documentElement
    const was = html.style.overflow
    html.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      html.style.overflow = was
    }
  }, [covering])
  const toggle = useCallback(() => {
    const el = ref.current
    if (!el) return
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => setFull(false))
      return
    }
    if (full) {
      setFull(false)
      return
    }
    if (typeof el.requestFullscreen === 'function' && document.fullscreenEnabled) {
      el.requestFullscreen({ navigationUI: 'hide' }).catch(() => setFull(true))
    } else setFull(true)
  }, [ref, full])
  return { full, covering, toggle }
}

export default function CourseMap(props: { tree: CourseTree; progress: Record<string, SubjectProgress>; only?: Set<string> | null }) {
  const frame = useRef<HTMLDivElement>(null)
  const { full, covering, toggle } = useFullScreen(frame)
  return (
    <div ref={frame} className="cm-frame ui-solid" data-full={full ? '' : undefined} data-cover={covering ? '' : undefined}>
      <ReactFlowProvider>
        <CourseCanvas {...props} only={props.only ?? null} full={full} onFull={toggle} />
      </ReactFlowProvider>
    </div>
  )
}

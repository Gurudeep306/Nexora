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
  - no layout in the browser: positions come from the build.
*/
import { memo, useCallback, useEffect, useMemo, useState } from 'react'
import {
  Background,
  BaseEdge,
  Controls,
  Handle,
  MiniMap,
  Panel,
  Position,
  ReactFlow,
  ReactFlowProvider,
  getBezierPath,
  useNodesState,
  useReactFlow,
  type Edge,
  type EdgeProps,
  type Node,
  type NodeProps,
} from '@xyflow/react'
import '@xyflow/react/dist/base.css'
import { useNavigate } from 'react-router-dom'
import { Crosshair } from 'lucide-react'
import { useTheme } from '@/context/ThemeContext'
import { MiniWeb } from './MiniWeb'
import { subjectPage, type CourseTree, type SubjectProgress, type TreeSubject } from './tree'
import './courses.css'

type SubjectData = { subject: TreeSubject; progress?: SubjectProgress; stream: string; state: 'done' | 'going' | 'new'; dim: boolean }
type SubjectNodeT = Node<SubjectData, 'subject'>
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
        {state === 'new'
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

const nodeTypes = { subject: SubjectBox }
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

function CourseCanvas({ tree, progress }: { tree: CourseTree; progress: Record<string, SubjectProgress> }) {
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

  const [nodes, setNodes, onNodesChange] = useNodesState<SubjectNodeT>([])
  useEffect(() => {
    setNodes((prev) => {
      const moved = new Map(prev.map((n) => [n.id, n.position]))
      return tree.subjects.map((s) => {
        const d = progress[s.id]?.done ?? 0
        return {
          id: s.id,
          type: 'subject',
          position: moved.get(s.id) ?? { x: s.at[0] - box.w / 2, y: s.at[1] - box.h / 2 },
          width: box.w,
          height: box.h,
          data: { subject: s, progress: progress[s.id], stream: streamName[s.stream] ?? s.stream, state: d >= 1 ? 'done' : d > 0 ? 'going' : 'new', dim: !!focus && !focus.has(s.id) },
          ariaLabel: `${s.name}: ${pct(d)} done. Open`,
        }
      })
    })
  }, [tree, progress, focus, streamName, box.w, box.h, setNodes])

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
      nodes={nodes}
      edges={edges}
      nodeTypes={nodeTypes}
      edgeTypes={edgeTypes}
      onNodesChange={onNodesChange}
      onNodeClick={(_, n) => navigate(subjectPage(n.id))}
      onNodeMouseEnter={(_, n) => setHover(n.id)}
      onNodeMouseLeave={() => setHover(null)}
      forceColorMode={mode === 'dark' ? 'dark' : 'light'}
      translateExtent={extent}
      nodeExtent={extent}
      minZoom={0.3}
      maxZoom={1.4}
      // Open at a readable size on where you are (else on DSA), not the whole plane at once:
      // the whole map is one "fit" (F, or the controls) away.
      onInit={(inst) => {
        const start = tree.subjects.find((x) => x.id === (current ?? 'dsa')) ?? tree.subjects[0]
        // The start sits in the upper left (clear of the search box), with what it
        // unlocks to the right and below: as much of the map as stays readable.
        const z = 0.8
        const bw = tree.box.subject.w
        const bh = tree.box.subject.h
        void inst.setViewport({ x: 28 - (start.at[0] - bw / 2) * z, y: 76 - (start.at[1] - bh / 2) * z, zoom: z })
      }}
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
      <Controls showInteractive={false} position="bottom-left" />
      <MiniMap
        pannable
        zoomable
        position="bottom-right"
        nodeBorderRadius={8}
        nodeColor={(n) => ((n.data as SubjectData).state === 'done' ? 'var(--cm-mini-done)' : (n.data as SubjectData).state === 'going' ? 'var(--cm-mini-going)' : 'var(--cm-mini-new)')}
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
          <button type="button" className="cm-tool" onClick={() => goTo(current)}>
            <Crosshair className="size-4" aria-hidden="true" /> Where am I
          </button>
        )}
      </Panel>
      <Panel position="top-right" className="cm-legend" aria-label="Legend">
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

export default function CourseMap(props: { tree: CourseTree; progress: Record<string, SubjectProgress> }) {
  return (
    <div className="cm-frame ui-solid">
      <ReactFlowProvider>
        <CourseCanvas {...props} />
      </ReactFlowProvider>
    </div>
  )
}

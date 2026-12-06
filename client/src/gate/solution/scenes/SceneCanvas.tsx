import { useId, useState } from 'react'
import { AnimatePresence, LayoutGroup, MotionConfig, motion } from 'motion/react'
import { Inline } from '@/learn/md'
import type { Frame } from '../types'
import { ArrayScene, QueueScene, StackScene } from './sequences'
import { BitsScene, CacheScene, KmapScene, MatrixScene, PagingScene, PipelineScene, TableScene } from './grids'
import { AutomatonScene, GraphScene, TreeScene } from './graphs'
import { GanttScene, SequenceScene } from './timelines'
import { BarsScene, EquationScene, NumberLineScene, VennScene } from './math'
import { CircuitScene, CodeScene } from './code'
import { Pop } from './common'
import './scenes.css'

const KIND_LABELS: Record<Frame['kind'], string> = {
  array: 'Array',
  stack: 'Stack',
  queue: 'Queue',
  table: 'Table',
  matrix: 'Matrix',
  graph: 'Graph',
  tree: 'Tree',
  automaton: 'Automaton',
  gantt: 'Gantt',
  pipeline: 'Pipeline',
  paging: 'Paging',
  cache: 'Cache',
  bits: 'Bits',
  numberline: 'Number Line',
  venn: 'Venn',
  bars: 'Chart',
  equation: 'Equation',
  code: 'Code Trace',
  sequence: 'Sequence',
  circuit: 'Circuit',
  kmap: 'K-Map',
  panels: 'Panels',
}

function Body({ f }: { f: Frame }) {
  switch (f.kind) {
    case 'array':
      return <ArrayScene f={f} />
    case 'stack':
      return <StackScene f={f} />
    case 'queue':
      return <QueueScene f={f} />
    case 'table':
      return <TableScene f={f} />
    case 'matrix':
      return <MatrixScene f={f} />
    case 'graph':
      return <GraphScene f={f} />
    case 'tree':
      return <TreeScene f={f} />
    case 'automaton':
      return <AutomatonScene f={f} />
    case 'gantt':
      return <GanttScene f={f} />
    case 'pipeline':
      return <PipelineScene f={f} />
    case 'paging':
      return <PagingScene f={f} />
    case 'cache':
      return <CacheScene f={f} />
    case 'bits':
      return <BitsScene f={f} />
    case 'numberline':
      return <NumberLineScene f={f} />
    case 'venn':
      return <VennScene f={f} />
    case 'bars':
      return <BarsScene f={f} />
    case 'equation':
      return <EquationScene f={f} />
    case 'code':
      return <CodeScene f={f} />
    case 'sequence':
      return <SequenceScene f={f} />
    case 'circuit':
      return <CircuitScene f={f} />
    case 'kmap':
      return <KmapScene f={f} />
    case 'panels':
      return (
        <div className={f.dir === 'col' ? 'flex flex-col gap-3' : 'grid gap-3 @2xl:grid-flow-col @2xl:auto-cols-fr'}>
          {f.panels.map((p, i) => (
            <FrameView key={i} frame={p} nested />
          ))}
        </div>
      )
  }
}

/** Value chips; a chip whose value changed since the previous frame glows. */
function Vars({ vars }: { vars: Record<string, string | number> }) {
  const [prev, setPrev] = useState(vars)
  const [changed, setChanged] = useState<Set<string>>(() => new Set())
  if (prev !== vars) {
    setChanged(new Set(Object.keys(vars).filter((k) => prev[k] !== undefined && prev[k] !== vars[k])))
    setPrev(vars)
  }
  return (
    <div className="sc-vars">
      {Object.entries(vars).map(([k, v]) => (
        <span key={k} className="sc-var" data-changed={changed.has(k) ? 'true' : undefined}>
          <span className="sc-var-k">{k}</span>
          <Pop value={v} />
        </span>
      ))}
    </div>
  )
}

export function FrameView({ frame, nested }: { frame: Frame; nested?: boolean }) {
  const hasVars = Boolean(frame.vars && Object.keys(frame.vars).length > 0)
  const hasFooter = hasVars || Boolean(frame.caption)
  const showHeader = Boolean(frame.title) || (!nested && frame.kind !== 'panels')

  return (
    <div className={nested ? 'sc sc-stage-nested' : 'sc sc-stage'}>
      {showHeader && (
        <div className="sc-header">
          <div className="sc-title">{frame.title ? <Inline text={frame.title} /> : KIND_LABELS[frame.kind]}</div>
          {!nested && frame.title && <span className="sc-kind-tag">{KIND_LABELS[frame.kind]}</span>}
        </div>
      )}
      <div className="sc-body">
        <Body f={frame} />
      </div>
      {hasFooter && (
        <div className="sc-footer">
          {hasVars && frame.vars && <Vars vars={frame.vars} />}
          {frame.caption && (
            <div className="sc-caption">
              <Inline text={frame.caption} />
            </div>
          )}
        </div>
      )}
    </div>
  )
}

/**
 * Renders one frame; consecutive frames of the same kind animate into each
 * other (stable ids glide, colours cross-fade), a change of kind cross-fades
 * the whole canvas. Honours prefers-reduced-motion.
 */
export function SceneCanvas({ frame }: { frame: Frame }) {
  const id = useId()
  return (
    <MotionConfig reducedMotion="user">
      <LayoutGroup id={id}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={frame.kind}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16, ease: [0.2, 0, 0, 1] }}
            className="@container min-w-0"
          >
            <FrameView frame={frame} />
          </motion.div>
        </AnimatePresence>
      </LayoutGroup>
    </MotionConfig>
  )
}

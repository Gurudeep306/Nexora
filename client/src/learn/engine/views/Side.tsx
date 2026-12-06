/*
  The panels beside the code in every trace player: variables (with what
  each held a step ago), the call stack and the program's output. The data
  structures themselves are drawn on the stage by Nexora Motion
  (client/src/motion, adapt/trace.ts).
*/
import { AnimatePresence, motion } from 'motion/react'
import type { CallsState, OutputState, VarsState } from '../types'
import { cn } from '@/lib/utils'
import { fmt } from './format'

const spring = { type: 'spring', stiffness: 380, damping: 32 } as const

export function VarsView({ s }: { s: VarsState }) {
  const entries = Object.entries(s.vars)
  if (!entries.length) return null
  return (
    <div className="viz-vars">
      <p className="viz-label">Variables</p>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(96px,1fr))] gap-1.5">
        {entries.map(([k, v]) => {
          const changed = s.changed?.includes(k)
          const was = s.prev && k in s.prev ? s.prev[k] : undefined
          return (
            <div key={k} className={cn('viz-var relative overflow-hidden rounded-lg px-2.5 py-1.5', changed && 'viz-var-changed')}>
              <span className="viz-var-name">{k}</span>
              <motion.span key={String(v)} initial={{ y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="viz-var-value block truncate">
                {v === null ? '—' : fmt(v)}
              </motion.span>
              {changed && was !== undefined && (
                <span className="viz-var-was" title="Value before this step">
                  was {was === null ? '—' : fmt(was)}
                </span>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function OutputView({ s }: { s: OutputState }) {
  return (
    <div className="viz-output">
      <p className="viz-label">{s.label ?? 'Output'}</p>
      <pre className="viz-console rounded-lg px-3 py-2">
        {s.lines.map((l, i) => (
          <motion.div key={i} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }}>
            {l}
          </motion.div>
        ))}
      </pre>
    </div>
  )
}

/**
 * The call stack: one card per active call, the newest on top. A call that
 * is returning shows its value; a new call drops in from above.
 */
export function CallsView({ s }: { s: CallsState }) {
  const frames = [...s.frames].reverse()
  return (
    <div className="viz-calls">
      <p className="viz-label">{s.label ?? 'Call stack'}</p>
      <ol className="viz-calls-list m-0 flex list-none flex-col gap-1.5 p-0">
        <AnimatePresence initial={false}>
          {frames.map((f, i) => (
            <motion.li
              key={f.id}
              layout
              initial={{ opacity: 0, y: -14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={spring}
              className={cn('viz-call rounded-lg px-2.5 py-1.5', i === 0 && 'viz-call-top')}
            >
              <span className="viz-call-name">
                {f.name}
                <span className="viz-call-args">({f.args ?? ''})</span>
              </span>
              {f.ret !== undefined ? (
                <span className="viz-call-ret">returns {f.ret}</span>
              ) : (
                f.line != null && <span className="viz-call-line">line {f.line}</span>
              )}
            </motion.li>
          ))}
        </AnimatePresence>
      </ol>
    </div>
  )
}

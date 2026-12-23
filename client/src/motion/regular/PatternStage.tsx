/*
  Nexora Motion, regular or not: the stage. Draws the panels of one step:
  strings cut into named parts, a memory meter, bins, a table of endings, and
  machines (through the automata stage). Panels keep their place from step to
  step, so only what changed moves. The figure grammar holds: ink for what is,
  one accent for what this step is about, green and red only for a verdict.
*/
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { usePrefersReduced } from '../MotionStage.tsx'
import type { MachineFrame } from '../automata/frames.ts'
import { MachineStage, useBox } from '../automata/MachineStage.tsx'
import type { Panel, PatternFrame, Span } from './frames.ts'
import '../automata/automata.css'
import './pattern.css'

const v = (o: Record<string, string | number>) => o as CSSProperties
const IN = { yes: 'in', no: 'out' } as const

function Spans({ spans }: { spans: Span[] }) {
  return (
    <div className="rg-spans">
      {spans.filter((s) => s.to > s.from).map((s, i) => (
        <span key={i} className="rg-span" data-hot={s.hot || undefined} style={v({ '--from': s.from, '--len': s.to - s.from })}>
          {s.label}
        </span>
      ))}
    </div>
  )
}

function StringRow({ p }: { p: Extract<Panel, { kind: 'string' }> }) {
  const part = (i: number) => p.spans?.find((s) => i >= s.from && i < s.to)
  return (
    <div className="rg-row" data-named={p.name !== undefined || !!p.marks || undefined} data-long={(p.name?.length ?? 0) > 6 || undefined} style={v({ '--n': Math.max(1, p.size ?? p.cells.length) })}>
      {(p.name !== undefined || p.marks) && <span className="rg-name">{p.name}</span>}
      <div className="rg-cells">
        <div className="rg-line">
          {[...p.cells].map((c, i) => (
            <span
              key={i}
              className="am-cell rg-cell"
              data-read={(p.read !== undefined && i < p.read) || undefined}
              data-hot={(p.hot && i >= p.hot[0] && i < p.hot[1]) || part(i)?.hot || undefined}
              data-bad={p.bad?.includes(i) || undefined}
            >
              {c}
            </span>
          ))}
          {p.cells === '' && p.verdict && <span className="am-cell am-cell-empty">ε</span>}
        </div>
        {p.lanes ? <Spans spans={p.spans ?? []} /> : null}
        {p.marks?.map((m) => (
          <div key={m.name} className="rg-marks">
            <span className="rg-mark-name">{m.name}</span>
            {m.at.map((i) => (
              <span key={i} className="rg-mark" data-hot={m.hot === i || undefined} style={v({ '--from': i })} />
            ))}
          </div>
        ))}
      </div>
      <span className="rg-verdict" data-verdict={p.verdict}>
        {p.verdict ? IN[p.verdict] : ''}
      </span>
    </div>
  )
}

function Plot({ p }: { p: Extract<Panel, { kind: 'plot' }> }) {
  const [ref, w] = useBox<HTMLDivElement>()
  const h = Math.min(170, Math.max(96, (p.high - p.low + 1) * 22))
  const x = (i: number) => 26 + (i * (w - 40)) / Math.max(1, p.length)
  const y = (n: number) => 10 + ((p.high - n) * (h - 20)) / (p.high - p.low || 1)
  const pts = p.values.map((n, i) => [x(i), y(n)] as const)
  const last = p.values.length - 1
  const off = (n: number) => !!p.band && (n > p.band[1] || n < p.band[0])
  const ticks = p.band ? [...new Set([p.band[0], 0, p.band[1]])] : [p.low, 0, p.high]
  return (
    <div className="rg-plot" ref={ref}>
      <p className="rg-label">
        {p.name}
        {p.note && <span>{p.note}</span>}
      </p>
      {w > 0 && (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
          {p.band && <rect className="rg-band" x={x(0) - 8} width={x(p.length) - x(0) + 16} y={y(p.band[1]) - 6} height={y(p.band[0]) - y(p.band[1]) + 12} rx={4} />}
          {ticks.map((n) => (
            <text key={n} className="rg-tick" x={12} y={y(n)}>
              {String(n).replace('-', '−')}
            </text>
          ))}
          <polyline className="rg-trail" points={pts.map((q) => q.join()).join(' ')} />
          {pts.map(([a, b], i) => (
            <circle key={i} className="rg-dot" data-now={i === last || undefined} data-out={off(p.values[i]) || undefined} cx={a} cy={b} r={i === last ? 6 : 3} />
          ))}
        </svg>
      )}
    </div>
  )
}

function Dots({ p }: { p: Extract<Panel, { kind: 'dots' }> }) {
  return (
    <div className="rg-dots">
      <p className="rg-label">
        {p.name}
        {p.note && <span>{p.note}</span>}
      </p>
      <div className="rg-dotline" data-long={p.upto > 24 || undefined} style={v({ '--n': p.upto + 1 })}>
        {Array.from({ length: p.upto + 1 }, (_, n) => {
          const on = p.lit.includes(n)
          return (
            <span key={n} className="rg-len" data-on={on || undefined} data-hot={n === p.hot || undefined} data-bad={n === p.bad || undefined} data-early={(p.from !== undefined && n < p.from) || undefined} data-p={n === p.from || undefined}>
              <i />
              {(on || (n === 0 && !p.lit.includes(1))) && <b>{n}</b>}
            </span>
          )
        })}
      </div>
    </div>
  )
}

/** aaa as a³, so that a row of endings fits a phone. */
const power = (w: string) => w.replace(/([a-z01])\1+/g, (run) => run[0] + [...String(run.length)].map((d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]).join('')) || 'ε'

function View({ p }: { p: Panel }) {
  switch (p.kind) {
    case 'string':
      return <StringRow p={p} />
    case 'plot':
      return <Plot p={p} />
    case 'dots':
      return <Dots p={p} />
    case 'chips':
      return (
        <div className="rg-chips">
          <p className="rg-label">{p.name}</p>
          <div>
            {p.items.map((w) => (
              <span key={w} className="rg-chip" data-on={p.on.includes(w) || undefined}>
                {w || 'ε'}
              </span>
            ))}
          </div>
        </div>
      )
    case 'facts':
      return (
        <dl className="rg-facts">
          {p.items.map((f) => (
            <div key={f.label}>
              <dt>{f.label}</dt>
              <dd data-verdict={f.verdict}>{f.value}</dd>
            </div>
          ))}
        </dl>
      )
    case 'bins':
      return (
        <div className="rg-bins">
          {p.bins.map((b, i) => (
            <div key={i} className="rg-bin" data-hot={i === p.hot || undefined}>
              <p>{b.name}</p>
              <div>
                {b.items.map((w) => (
                  <span key={w} className="rg-chip" data-on data-hot={(i === p.hot && w === p.fresh) || undefined}>
                    {w || 'ε'}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )
    case 'grid':
      return (
        <table className="rg-grid">
          <thead>
            <tr>
              <td />
              {p.cols.map((c) => (
                <th key={c}>{power(c)}</th>
              ))}
              <th className="rg-binname">{p.last ?? 'bin'}</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: p.slots }, (_, i) => (
              <tr key={i} data-hot={i === p.hot || undefined} data-off={i >= p.rows.length || undefined}>
                <th>{i < p.rows.length ? power(p.rows[i]) : ''}</th>
                {p.cols.map((c, j) => (
                  <td key={c} data-in={p.cells[i]?.[j] || undefined}>
                    {p.cells[i]?.[j] ? '✓' : ''}
                  </td>
                ))}
                <td className="rg-binname">{p.bins[i] ?? ''}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )
    case 'regions': {
      const chips = (at: 'in' | 'ring' | 'out') => (
        <span className="rg-inside">
          {p.strings.filter((s) => s.at === at).map((s) => (
            <span key={s.w} className="rg-chip" data-on>
              {s.w}
            </span>
          ))}
        </span>
      )
      const lit = (at: 'in' | 'ring' | 'out') => p.shade.includes(at) || undefined
      return (
        <div className="rg-region" data-lit={lit('out')}>
          <p>All strings {chips('out')}</p>
          <div className="rg-region" data-lit={lit('ring')} data-dark={(!lit('ring') && lit('out')) || undefined}>
            <p>
              {p.outer} {chips('ring')}
            </p>
            <div className="rg-region" data-lit={lit('in')} data-dark={(!lit('in') && lit('ring')) || undefined}>
              <p>
                {p.inner} {chips('in')}
              </p>
            </div>
          </div>
        </div>
      )
    }
    default:
      return null
  }
}

/** Steps in a row that draw the same machine play as one run on the automata stage. */
function machineRun(frames: PatternFrame[], step: number, slot: number): { list: MachineFrame[]; from: number } | null {
  const at = (i: number) => {
    const p = frames[i]?.panels[slot]
    return p?.kind === 'machine' ? p : null
  }
  const here = at(step)
  if (!here) return null
  let a = step
  let b = step
  while (at(a - 1)?.machine === here.machine) a--
  while (at(b + 1)?.machine === here.machine) b++
  const list: MachineFrame[] = []
  for (let i = a; i <= b; i++) list.push(at(i)!.frame)
  return { list, from: a }
}

export interface PatternStageProps {
  frames: PatternFrame[]
  index: number
  speed?: number
  still?: boolean
  label: string
  onSettled?: () => void
}

export function PatternStage({ frames, index, speed = 1, still = false, label, onSettled }: PatternStageProps) {
  const reduced = usePrefersReduced()
  const step = Math.max(0, Math.min(frames.length - 1, index))
  const f = frames[step]
  const runs = useMemo(() => {
    const seen = new Map<string, MachineFrame[]>()
    return frames.map((fr, i) =>
      fr.panels.map((_, slot) => {
        const r = machineRun(frames, i, slot)
        if (!r) return null
        const key = `${slot}:${r.from}`
        if (!seen.has(key)) seen.set(key, r.list)
        return { list: seen.get(key)!, at: i - r.from }
      }),
    )
  }, [frames])

  const done = useRef(onSettled)
  useLayoutEffect(() => {
    done.current = onSettled
  })
  useEffect(() => {
    const id = window.setTimeout(() => done.current?.(), reduced || still ? 0 : 800 / speed)
    return () => window.clearTimeout(id)
  }, [step, frames, reduced, still, speed])

  // The stage never shrinks while a figure plays, so the page under it stays still.
  const box = useRef<HTMLDivElement>(null)
  const [tall, setTall] = useState({ frames, h: 0 })
  useLayoutEffect(() => {
    const h = box.current?.offsetHeight ?? 0
    setTall((t) => (t.frames !== frames ? { frames, h } : h > t.h ? { frames, h } : t))
  }, [step, frames])

  return (
    <div className="rg-stage" style={{ minHeight: tall.frames === frames && tall.h ? tall.h : undefined }}>
      <div ref={box} className="rg-panels" role="img" aria-label={label}>
        {f.panels.map((p, i) => {
          const run = runs[step][i]
          if (p.kind === 'machine' && run) return <MachineStage key={i} machine={p.machine} frames={run.list} index={run.at} speed={speed} still={still} label={label} />
          return <View key={i} p={p} />
        })}
      </div>
    </div>
  )
}

/*
  ROM, PLA and PAL as a chip the reader programs (docs/ui/chip-figures.md):
  every crossing can be joined or blown, every signal shows at once, and from
  near a crossing is what it is on the chip, a diode with its fuse.
*/
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useInView } from '../inView.ts'
import { usePrefersReduced } from '../MotionStage.tsx'
import { useFigureNumber } from '../figureNumber.ts'
import { useFigureSpeed, useFiguresPaused } from '../figurePrefs.ts'
import { Icon } from '@/components/icon/Icon'
import { ChevronRight, Maximize, Minus, Plus } from '@/components/icon/lucide'
import { blank, crossings, free, literals, programOf, run, sayArray, sayCross, termOf, TYPE, wrong, type ArraySpec, type Cross, type Program, type Type } from './array.ts'
import '../figure.css'
import './chip.css'

/** One crossing on the drawing, and the room between the planes for the AND gates. */
const U = 24
const GATE = 40
const TOP = 62
const NEAR = 3
interface View { x: number; y: number; w: number }

export function ArrayFigure({ spec }: { spec: ArraySpec }) {
  const number = useFigureNumber(undefined)
  const reduced = usePrefersReduced()
  const pausedAll = useFiguresPaused()
  const speed = useFigureSpeed()
  const [type, setType] = useState<Type>(spec.types[0])
  const [made, setMade] = useState<Partial<Record<Type, Program>>>({})
  const [at, setAt] = useState(spec.want[0][0] ?? 0)
  const [touched, setTouched] = useState(false)
  const [near, setNear] = useState<Cross | null>(null)
  const p = made[type] ?? programOf(spec, type)
  const may = free(type)
  const lits = literals(spec.ins)
  const now = useMemo(() => run(spec, p, at), [spec, p, at])
  const off = useMemo(() => wrong(spec, p), [spec, p])
  const right = off.every((r) => !r.length)
  const n = 2 ** spec.ins.length

  const label = type === 'rom' ? 26 : 44
  const X = (c: number) => label + U * (c + 0.5)
  const between = label + U * lits.length
  const Z = (k: number) => between + GATE + U * (k + 0.5)
  const Y = (r: number) => TOP + U * (r + 0.5)
  const W = between + GATE + U * spec.outs.length + 12
  const H = TOP + U * p.and.length + 74
  const low = TOP + U * p.and.length

  /* ---- the camera */
  const stage = useRef<HTMLDivElement>(null)
  const svg = useRef<SVGSVGElement>(null)
  const root = useRef<HTMLElement>(null)
  const { seen, on: onScreen } = useInView(stage)
  const still = reduced || pausedAll
  const whole = useMemo<View>(() => ({ x: 0, y: 0, w: W }), [W])
  const view = useRef<View>(whole)
  const raf = useRef(0)
  const draw = useCallback(() => { const v = view.current; svg.current?.setAttribute('viewBox', `${v.x} ${v.y} ${v.w} ${(v.w * H) / W}`) }, [H, W])
  const fly = useCallback((to: View) => {
    cancelAnimationFrame(raf.current)
    const from = view.current
    if (still) { view.current = to; draw(); return }
    const t0 = performance.now()
    const step = (t: number) => {
      const u = Math.min(1, Math.max(0, t - t0) / 700)
      const e = u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2
      const w = from.w * (to.w / from.w) ** e
      const m = Math.abs(to.w / from.w - 1) < 0.02 ? e : (from.w - w) / (from.w - to.w)
      view.current = { w, x: from.x + (to.x - from.x) * m, y: from.y + (to.y - from.y) * m }
      draw()
      if (u < 1) raf.current = requestAnimationFrame(step)
    }
    raf.current = requestAnimationFrame(step)
  }, [draw, still])
  useEffect(() => { cancelAnimationFrame(raf.current); view.current = whole; draw(); return () => cancelAnimationFrame(raf.current) }, [whole, draw])
  const go = (x: Cross | null) => {
    setTouched(true)
    setNear(x)
    if (!x) { fly(whole); return }
    const w = U * ((stage.current?.clientWidth ?? 0) < 420 ? 2 : NEAR)
    fly({ w, x: (x.plane === 'and' ? X(x.col) : Z(x.col)) - w / 2, y: Y(x.row) - (w * H) / W / 2 })
  }
  /** From one crossing to the one beside it. */
  const move = (dc: number, dr: number) => {
    if (!near) return
    const col = (near.plane === 'and' ? 0 : lits.length) + near.col + dc
    const row = near.row + dr
    if (col < 0 || col >= lits.length + spec.outs.length || row < 0 || row >= p.and.length) return
    go(col < lits.length ? { plane: 'and', row, col } : { plane: 'or', row, col: col - lits.length })
  }

  /* ---- plays by itself until the reader takes over */
  const auto = seen && onScreen && !touched && !still
  useEffect(() => {
    if (!auto) return
    const id = window.setInterval(() => { if (!document.hidden) setAt((a) => (a + 1) % n) }, 2400 / speed)
    return () => window.clearInterval(id)
  }, [auto, speed, n])

  const flip = (plane: 'and' | 'or', row: number, col: number) => {
    if (!may[plane]) return
    setTouched(true)
    setMade({ ...made, [type]: { ...p, [plane]: p[plane].map((r, i) => (i === row ? r.map((v, k) => (k === col ? !v : v)) : r)) } })
  }
  const cross = (plane: 'and' | 'or', row: number, col: number) => {
    const [x, y] = [plane === 'and' ? X(col) : Z(col), Y(row)]
    const joined = p[plane][row][col]
    const set = may[plane]
    const [from, to] = plane === 'and' ? [now.cols[col], now.rows[row]] : [now.rows[row], now.outs[col]]
    // What carries the signal now: a column at 0 that pulls down, or a row at 1 that lifts.
    const works = joined && (plane === 'and' ? !from : !!from)
    const name = `${plane === 'and' ? lits[col] : spec.outs[col]} and row ${row + 1}`
    const here = near?.plane === plane && near.row === row && near.col === col
    return (
      <g key={`${plane}${row}-${col}`} className="arr-x" data-set={set || undefined} data-on={joined || undefined} data-works={works || undefined}
        {...(set ? { role: 'button', tabIndex: 0, 'aria-pressed': joined, 'aria-label': `Join ${name}`, onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(plane, row, col) } } } : {})}
        onClick={() => { if (near && !here) go({ plane, row, col }); else flip(plane, row, col) }}>
        <rect x={x - U / 2} y={y - U / 2} width={U} height={U} className="arr-hit" />
        {!near && (joined ? (set ? <path d={`M${x - 4.6} ${y - 4.6}l9.2 9.2m0 -9.2l-9.2 9.2`} className="arr-mark" /> : <circle cx={x} cy={y} r={3.4} className="arr-dot" />) : set ? <circle cx={x} cy={y} r={2} className="arr-hole" /> : null)}
        {here && <rect x={x - U / 2 + 0.8} y={y - U / 2 + 0.6} width={U - 1.6} height={U - 1.2} rx={1.4} className="arr-here" />}
        {near && (
          <g className="arr-near" transform={`translate(${x} ${y})`}>
            {/* In both planes the way leads from the row through the fuse and the diode to the column. */}
            {(joined || set) && <><path d="M-8 0V-1.6M-8 -5.2V-8H-4.6M0 -8H-1" className="arr-lead" /><path d="M-4.4 -9.7V-6.3L-1.4 -8Z M-1.2 -9.8V-6.2" className="arr-diode" /></>}
            {(joined || set) && (joined ? <path d="M-8 -1.6c-1.6 -.6 -1.6 -1.2 0 -1.8s1.6 -1.2 0 -1.8" className="arr-fuse" /> : <path d="M-8 -1.6v-.7M-8 -4.5v-.7" className="arr-fuse" />)}
            {(joined || set) && <><circle cx={-8} cy={0} r={0.7} className="arr-pad" /><circle cx={0} cy={-8} r={0.7} className="arr-pad" /></>}
            {(joined || set) && <text x={-6.4} y={-2.7} className="arr-tiny">fuse</text>}
            {(joined || set) && <text x={-1.4} y={-10.7} textAnchor="end" className="arr-tiny">diode</text>}
            <text x={2} y={3.2} className="arr-tiny">{plane === 'and' ? `row: ${to}` : `row: ${from}`}</text>
            <text x={2} y={9} className="arr-tiny">{plane === 'and' ? `${lits[col]}: ${from}` : `${spec.outs[col]}: ${to}`}</text>
          </g>
        )}
      </g>
    )
  }
  const said = near ? sayCross(spec, type, p, at, near) : sayArray(spec, type, p, at)
  const bit = (i: number) => (at >> (spec.ins.length - 1 - i)) & 1

  return (
    <figure ref={root} className="nm fig chip arr" data-width="wide" aria-label={spec.title}>
      {spec.types.length > 1 && (
        <div className="chip-top">
          <div className="chip-seg" role="group" aria-label="Kind of chip">
            {spec.types.map((t) => <button key={t} type="button" aria-pressed={type === t} onClick={() => { setTouched(true); setNear(null); setType(t) }}>{TYPE[t]}</button>)}
          </div>
        </div>
      )}
      <div className="chip-desk">
        <div className="chip-bar">
          <nav aria-label="Where you are in the chip">
            <span><button type="button" aria-current={near ? undefined : 'location'} onClick={() => go(null)}>{TYPE[type]}</button></span>
            {near && <span><Icon icon={ChevronRight} size={16} /><button type="button" aria-current="location">Crossing</button></span>}
          </nav>
          <span className="chip-tools">
            <button type="button" aria-label="Zoom out" disabled={!near} onClick={() => go(null)}><Icon icon={Minus} size={16} /></button>
            <button type="button" aria-label="Look into a crossing" disabled={!!near} onClick={() => go(may.or ? { plane: 'or', row: Math.max(0, now.rows.indexOf(1)), col: 0 } : { plane: 'and', row: 0, col: 0 })}><Icon icon={Plus} size={16} /></button>
            <button type="button" aria-label="Full screen" onClick={() => { if (document.fullscreenElement) void document.exitFullscreen(); else void root.current?.requestFullscreen?.() }}><Icon icon={Maximize} size={16} /></button>
          </span>
        </div>
        <div className="chip-body" data-table>
          <div>
            <div ref={stage} className="chip-stage" data-zoom-skip>
              <svg ref={svg} role="group" aria-label={`${said.title} ${said.text}`} preserveAspectRatio="xMidYMid meet" data-near={!!near || undefined}>
                <rect x={label - 2} y={TOP - 2} width={U * lits.length + 4} height={low - TOP + 4} rx={5} className="arr-plane" />
                <rect x={between + GATE - 2} y={TOP - 2} width={U * spec.outs.length + 4} height={low - TOP + 4} rx={5} className="arr-plane" />
                {lits.map((l, c) => (
                  <g key={l} data-one={now.cols[c] || undefined} className="arr-col">
                    <path d={c % 2 ? `M${X(c)} 47V${low}` : `M${X(c)} 22V${low}`} className="arr-line" data-one={now.cols[c] || undefined} />
                    {c % 2 === 1 && <><path d={`M${X(c - 1)} 33H${X(c)}V37`} className="arr-line" data-one={now.cols[c - 1] || undefined} /><path d={`M${X(c) - 4.5} 37h9l-4.5 7.5z`} className="arr-gate" /><circle cx={X(c)} cy={46} r={1.6} className="arr-gate" /></>}
                    <text x={X(c) + (c % 2 ? 7 : -6)} y={56} textAnchor="middle" className="arr-name">{l}</text>
                  </g>
                ))}
                {[...spec.ins].map((l, i) => (
                  <g key={l} className="arr-key" data-one={bit(i) || undefined} onClick={() => { setTouched(true); setAt(at ^ (1 << (spec.ins.length - 1 - i))) }}>
                    <rect x={X(2 * i) - 11} y={2} width={22} height={20} rx={5} />
                    <text x={X(2 * i)} y={16.2} textAnchor="middle">{bit(i)}</text>
                  </g>
                ))}
                {p.and.map((r, i) => {
                  const g = between + 6
                  return (
                    <g key={i}>
                      <path d={`M${label} ${Y(i)}H${g}`} className="arr-line" data-one={now.rows[i] || undefined} />
                      <path d={`M${g + 22} ${Y(i)}H${W - 12}`} className="arr-line" data-one={now.rows[i] || undefined} />
                      {/* From near there is no gate: the diodes themselves are the AND. */}
                      {!near && <path d={`M${g} ${Y(i) - 8}h10a8 8 0 0 1 0 16h-10z`} className="arr-gate" />}<path d={near ? `M${g} ${Y(i)}h22` : `M${g + 18} ${Y(i)}h4`} className="arr-line" data-one={now.rows[i] || undefined} />
                      <text x={label - 6} y={Y(i) + 3.4} textAnchor="end" className="arr-name" data-one={now.rows[i] || undefined}>{type === 'rom' ? i : termOf(spec, r)}</text>
                    </g>
                  )
                })}
                {spec.outs.map((o, k) => (
                  <g key={o}>
                    <path d={`M${Z(k)} ${TOP}V${low + 42}`} className="arr-line" data-one={now.outs[k] || undefined} />
                    <path d={`M${Z(k) - 8.5} ${low + 8}q8.5 5 17 0q0 12 -8.5 18q-8.5 -6 -8.5 -18z`} className="arr-gate" />
                    <circle cx={Z(k)} cy={low + 50} r={10} className="arr-lamp" data-one={now.outs[k] || undefined} />
                    <text x={Z(k)} y={low + 53.6} textAnchor="middle" className="arr-bit" data-one={now.outs[k] || undefined}>{now.outs[k]}</text>
                    <text x={Z(k)} y={low + 71} textAnchor="middle" className="arr-name">{o}</text>
                  </g>
                ))}
                <text x={label} y={low + 18} className="arr-name">{may.and ? 'AND plane: yours to set' : 'AND plane: fixed'}</text>
                <text x={label} y={low + 33} className="arr-name">{may.or ? 'OR plane: yours to set' : 'OR plane: fixed'}</text>
                {p.and.map((r, i) => r.map((_, c) => cross('and', i, c)))}
                {p.or.map((r, i) => r.map((_, k) => cross('or', i, k)))}
              </svg>
            </div>
            {near && <div className="chip-tries" role="group" aria-label="Other crossings">{([['Left', -1, 0], ['Up', 0, -1], ['Down', 0, 1], ['Right', 1, 0]] as const).map(([t, c, r]) => <button key={t} type="button" onClick={() => move(c, r)}>{t}</button>)}</div>}
            <div className="chip-keys" role="group" aria-label="Switches">
              <div className="chip-loose">{[...spec.ins].map((l, i) => <button key={l} type="button" aria-pressed={!!bit(i)} onClick={() => { setTouched(true); setAt(at ^ (1 << (spec.ins.length - 1 - i))) }}>{l} = {bit(i)}</button>)}</div>
            </div>
            <div className="chip-tries" role="group" aria-label="The program">
              <button type="button" onClick={() => { setTouched(true); setMade({ ...made, [type]: blank(spec, type) }) }}>Blank chip</button>
              <button type="button" onClick={() => { setTouched(true); setMade({ ...made, [type]: undefined }) }}>Set it for me</button>
            </div>
          </div>
          <div className="chip-table">
            <table>
              <thead><tr>{[...spec.ins].map((l) => <th key={l} scope="col">{l}</th>)}{spec.outs.map((o) => <th key={o} scope="col" className="is-out">{o}</th>)}</tr></thead>
              <tbody>
                {Array.from({ length: n }, (_, r) => {
                  const got = run(spec, p, r).outs
                  const go = () => { setTouched(true); setAt(r) }
                  return (
                    <tr key={r} data-now={r === at || undefined} onClick={go}>
                      {[...spec.ins].map((l, i) => { const v = (r >> (spec.ins.length - 1 - i)) & 1; return <td key={l}>{i ? v : <button type="button" aria-label={`Set ${[...spec.ins].map((m, k) => `${m} = ${(r >> (spec.ins.length - 1 - k)) & 1}`).join(', ')}`} onClick={(e) => { e.stopPropagation(); go() }}>{v}</button>}</td> })}
                      {got.map((b, k) => <td key={k} className="is-out" data-one={b || undefined} data-bad={off[k].includes(r) || undefined} title={off[k].includes(r) ? `should be ${1 - b}` : undefined}>{b}</td>)}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <figcaption className="fig-caption">
        <p className="fig-title">
          {number && <span className="fig-num">Fig. {number}</span>}
          <span className="fig-cap-text">{spec.title}</span>
          {spec.hint && <span className="fig-legend"> {spec.hint}</span>}
        </p>
      </figcaption>
      <p className="chip-say" aria-live={touched ? 'polite' : 'off'}><b>{said.title}</b> {said.text}</p>
      <p className="chip-size">
        <span>{type === 'rom' ? `${n} words of ${spec.outs.length} bits` : `${p.and.length} rows for ${spec.outs.length} outputs`}, {crossings(spec, type)} crossings to set</span>
        <span data-good={right || undefined}>{right ? 'Every output is as asked' : `${off.flat().length} ${off.flat().length === 1 ? 'place' : 'places'} of the table not as asked yet, shown in red`}</span>
      </p>
    </figure>
  )
}

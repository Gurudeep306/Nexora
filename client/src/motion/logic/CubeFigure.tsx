/*
  The eight worlds of p, q and r as the corners of a cube the reader turns. A clause forbids a whole face, an edge or a
  corner; a function is a choice of corners, and its two normal forms are read off it.
*/
import { useMemo, useRef, useState } from 'react'
import { Shell, usePlay } from '../chip/shell.tsx'
import { usePrefersReduced } from '../MotionStage.tsx'
import { Desk, Own, Pick } from './kit.tsx'
import { holds, letters, read, same, write, type Clause } from './rules/clauses.ts'
import { CORNERS, forms, forbidden } from './rules/cube.ts'
import type { Of } from './spec.ts'

const W = 340
const H = 330
const tf = (e: Record<string, boolean>) => ['p', 'q', 'r'].map((v) => (e[v] ? 'T' : 'F')).join('')
export function CubeFigure({ spec }: { spec: Of<'cube'> }) {
  const reduced = usePrefersReduced()
  const [touched, setTouched] = useState(false)
  const [which, setWhich] = useState(0)
  const item = spec.items[which]
  const [cuts, setCuts] = useState<Clause[]>(() => (spec.items[0].clauses ?? []).map(read))
  const [on, setOn] = useState<boolean[]>(() => (spec.items[0].clauses ?? []).map(() => false))
  const [ones, setOnes] = useState(spec.items[0].ones ?? '')
  const [at, setAt] = useState<number | null>(null)
  const [turn, setTurn] = useState({ yaw: -0.55, pitch: 0.36 })
  const drag = useRef<{ x: number; y: number; yaw: number; pitch: number; far: number } | null>(null)
  const paint = !item.clauses
  const active = cuts.filter((_, i) => on[i])
  const dead = CORNERS.map((e) => active.filter((c) => !holds(c, e)))
  const lit = CORNERS.map((_, i) => (paint ? ones[i] === '1' : !dead[i].length))
  const left = lit.filter(Boolean).length
  const { dnf, cnf } = useMemo(() => forms(lit.map((x) => (x ? '1' : '0')).join('')), [lit])
  const mine = (f: () => void) => { setTouched(true); f() }
  const open = (i: number) => { const s = spec.items[i]; const cs = (s.clauses ?? []).map(read); setWhich(i); setCuts(cs); setOn(cs.map(() => false)); setOnes(s.ones ?? ''); setAt(null) }
  const flipOne = (i: number) => { setAt(i); if (paint) setOnes([...ones].map((x, k) => (k === i ? (x === '1' ? '0' : '1') : x)).join('')) }
  const box = usePlay(touched, 2300, () => {
    if (!reduced) setTurn((t) => ({ ...t, yaw: t.yaw + 0.22 }))
    if (paint) { flipOne(((at ?? -1) + 1) % 8); return }
    const k = on.indexOf(false)
    if (k < 0) open((which + 1) % spec.items.length)
    else setOn(on.map((x, i) => x || i === k))
  })

  const [cy, sy, cp, sp] = [Math.cos(turn.yaw), Math.sin(turn.yaw), Math.cos(turn.pitch), Math.sin(turn.pitch)]
  const place = (x: number, y: number, z: number) => {
    const [a, b] = [x * cy + z * sy, z * cy - x * sy]
    const [v, d] = [y * cp - b * sp, y * sp + b * cp]
    const k = 5.6 / (5.6 - d)
    return { x: W / 2 + a * 78 * k, y: H / 2 - v * 78 * k, d, k }
  }
  const spot = CORNERS.map((e) => place(e.p ? 1 : -1, e.q ? 1 : -1, e.r ? 1 : -1))
  const edges = CORNERS.flatMap((_, i) => [1, 2, 4].filter((b) => !(i & b)).map((b) => [i, i | b, b] as const))
  const hull = (c: Clause) => {
    const f = forbidden(c)
    if (f.length !== 4) return f
    // Round the face, not across it.
    return [f[0], f[1], f[3], f[2]]
  }
  const down = (e: React.PointerEvent) => { drag.current = { x: e.clientX, y: e.clientY, ...turn, far: 0 } }
  const move = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d) return
    const [dx, dy] = [e.clientX - d.x, e.clientY - d.y]
    d.far = Math.max(d.far, Math.hypot(dx, dy))
    if (d.far < 5) return
    e.currentTarget.setPointerCapture(e.pointerId)
    setTouched(true)
    setTurn({ yaw: d.yaw + dx * 0.011, pitch: Math.max(-1.2, Math.min(1.2, d.pitch + dy * 0.011)) })
  }
  const tap = (i: number) => { if ((drag.current?.far ?? 0) < 5) mine(() => flipOne(i)) }
  const size = ['', 'face', 'edge', 'corner']
  const newest = active.at(-1)
  const says = at !== null && !paint ? { title: `World ${tf(CORNERS[at])}: ${lit[at] ? 'still possible' : 'cut away'}.`, text: lit[at] ? 'Every clause that is switched on is true here.' : `Here ${dead[at].map(write).join(' and ')} is false.` }
    : paint ? { title: at === null ? `${left} corners are true.` : `World ${tf(CORNERS[at])} is now ${lit[at] ? 'true' : 'false'}.`, text: !left ? 'Nothing is true: a contradiction. Its DNF has no term.' : left === 8 ? 'Everything is true: a tautology. Its CNF has no clause.' : 'Each true corner gives one term of the DNF, each false corner one clause of the CNF.' }
      : !newest ? { title: 'All eight worlds are possible.', text: 'Switch on a clause and see what it cuts away.' }
        : !left ? { title: 'Nothing is left: not satisfiable.', text: 'Every corner is cut away by some clause, so no world keeps all of them.' }
          : { title: `${write(newest)} cuts away ${size[newest.length] === 'edge' ? 'an' : 'a'} ${size[newest.length]}.`, text: `It is false only where ${newest.map((l) => `${l.replace('¬', '')} is ${l[0] === '¬' ? 'true' : 'false'}`).join(' and ')}. The more letters a clause has, the less it forbids.` }
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says}
      facts={<><span>{left} of 8 {paint ? 'true' : 'worlds left'}</span>{!paint && active.length > 0 && <span data-good={left > 0 || undefined}>{left ? 'Satisfiable so far' : 'Unsatisfiable'}</span>}</>}
      top={<>
        <Pick label="Example" names={spec.items.map((i) => i.name)} now={which} onPick={(i) => mine(() => open(i))} />
        {!paint && <Own hint="Your own clause: p ∨ ¬q" label="Your own clause" button="Add" keys={['¬', '∨']} max={20} use={(t) => {
          const c = read(t)
          if (letters([c]).some((l) => !'pqr'.includes(l))) throw new Error('This cube has only p, q and r.')
          if (cuts.some((x) => same(x, c))) throw new Error('This clause is already there.')
          if (cuts.length >= 8) throw new Error('That is enough for one cube. Pick an example to start again.')
          mine(() => { setCuts([...cuts, c]); setOn([...on, true]); setAt(null) })
        }} />}
      </>}>
      <Desk box={box} two>
        <svg className="lg-cube" viewBox={`0 0 ${W} ${H}`} role="group" aria-label="A cube whose corners are the eight worlds. Drag to turn it." onPointerDown={down} onPointerMove={move} onPointerUp={() => setTimeout(() => { drag.current = null })} onPointerCancel={() => { drag.current = null }}>
          <defs>
            <radialGradient id={`lit-${which}`} cx="0.36" cy="0.3" r="0.8"><stop offset="0" stopColor="#ffe9b0" /><stop offset="0.5" stopColor="#f7b733" /><stop offset="1" stopColor="#a86c0c" /></radialGradient>
            <radialGradient id={`off-${which}`} cx="0.36" cy="0.3" r="0.8"><stop offset="0" stopColor="#5b6a73" /><stop offset="0.6" stopColor="#33404a" /><stop offset="1" stopColor="#1c262c" /></radialGradient>
          </defs>
          {active.map((c) => { const f = hull(c); return f.length === 4 && <polygon key={write(c)} className="lg-cut" points={f.map((i) => `${spot[i].x},${spot[i].y}`).join(' ')} /> })}
          {[...edges].sort((a, b) => spot[a[0]].d + spot[a[1]].d - spot[b[0]].d - spot[b[1]].d).map(([i, j]) => <line key={`${i}${j}`} className="lg-rod" x1={spot[i].x} y1={spot[i].y} x2={spot[j].x} y2={spot[j].y} strokeWidth={2.4 * (spot[i].k + spot[j].k) / 2} opacity={0.5 + 0.25 * (1 + (spot[i].d + spot[j].d) / 3.5)} data-cut={active.some((c) => { const f = forbidden(c); return f.includes(i) && f.includes(j) }) || undefined} />)}
          {[['p', 1.55, 0, 0], ['q', 0, 1.62, 0], ['r', 0, 0, 1.6]].map(([n, x, y, z]) => { const a = place(x as number, y as number, z as number); return <text key={n} className="lg-axis" x={a.x} y={a.y}>{n} = T</text> })}
          {CORNERS.map((e, i) => ({ e, i, s: spot[i] })).sort((a, b) => a.s.d - b.s.d).map(({ e, i, s }) => (
            <g key={i} className="lg-corner" transform={`translate(${s.x} ${s.y}) scale(${0.62 + 0.38 * s.k})`} role="button" tabIndex={0} aria-pressed={paint ? lit[i] : at === i} aria-label={`${tf(e)}: p ${e.p}, q ${e.q}, r ${e.r}: ${paint ? (lit[i] ? 'true' : 'false') : lit[i] ? 'possible' : 'cut away'}`} data-lit={lit[i] || undefined} data-now={at === i || undefined} onClick={() => tap(i)} onKeyDown={(k) => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); mine(() => flipOne(i)) } }}>
              <circle r={24} className="lg-hit" /><circle r={19} className="lg-ball" fill={`url(#${lit[i] ? 'lit' : 'off'}-${which})`} /><text aria-hidden="true">{tf(e)}</text>
            </g>
          ))}
        </svg>
        <div className="lg-side">
          {paint ? <div className="lg-forms"><div className="lg-head">DNF: one term for each true corner</div><div>{dnf.length ? dnf.map((t, k) => <span key={t}>{k > 0 && '∨ '}{dnf.length > 1 ? `(${t})` : t}</span>) : <span>F</span>}</div><div className="lg-head">CNF: one clause for each false corner</div><div>{cnf.length ? cnf.map((t, k) => <span key={t}>{k > 0 && '∧ '}{cnf.length > 1 ? `(${t})` : t}</span>) : <span>T</span>}</div></div>
            : <>
              <div className="lg-head">Clauses, all to be kept</div>
              <div className="lg-list">{cuts.map((c, i) => <button key={write(c)} type="button" className="lg-line" role="switch" aria-checked={on[i]} data-on={on[i] || undefined} onClick={() => mine(() => { setAt(null); setOn(on.map((x, k) => (k === i ? !x : x))) })}><em aria-hidden="true" /><span>{write(c)}</span></button>)}</div>
            </>}
          <div className="chip-tries lg-left">{paint ? <button type="button" onClick={() => mine(() => { setAt(null); setOnes([...ones].map((x) => (x === '1' ? '0' : '1')).join('')) })}>Turn every corner round</button> : <button type="button" onClick={() => mine(() => { setAt(null); setOn(cuts.map(() => !on.every(Boolean))) })}>{on.every(Boolean) ? 'All off' : 'All on'}</button>}<span className="lg-note">Drag to turn.</span></div>
        </div>
      </Desk>
    </Shell>
  )
}

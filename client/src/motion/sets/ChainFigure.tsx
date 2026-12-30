/* Two relations, or two functions, one after the other: a and c are related when a middle point joins them. */
import { useMemo, useState } from 'react'
import { Shell, usePlay } from '../chip/shell.tsx'
import { Desk, Pick } from '../logic/kit.tsx'
import { after, clash, missed } from './rules/map.ts'
import { compose, middle, pairsOf, readPairs, type Pair } from './rules/relation.ts'
import type { ChainItem, SetsOf } from './spec.ts'

const [W, H] = [340, 250]
const X = [42, 170, 298]
const row = (i: number, n: number) => H / 2 + 8 + (i - (n - 1) / 2) * Math.min(54, 184 / Math.max(1, n - 1))
export const factsOf = (f: number[], g: number[], nb: number, nc: number): Record<string, boolean> => { const h = after(f, g); return { 'f one-to-one': !clash(f), 'f onto': !missed(f, nb).length, 'g one-to-one': !clash(g), 'g onto': !missed(g, nc).length, 'g∘f one-to-one': !clash(h), 'g∘f onto': !missed(h, nc).length } }
const begin = (i: ChainItem) => ({ r: readPairs(i.first, i.a.length, i.b.length), s: readPairs(i.second, i.b.length, i.c.length) })
export function ChainFigure({ spec }: { spec: SetsOf<'chain'> }) {
  const [touched, setTouched] = useState(false)
  const [which, setWhich] = useState(0)
  const item = spec.items[which]
  const [{ r, s }, setBoth] = useState(() => begin(spec.items[0]))
  /** A pair of the result that is being looked at. */
  const [look, setLook] = useState(0)
  const [from, setFrom] = useState<{ col: 0 | 1; i: number } | null>(null)
  const t = useMemo(() => compose(r, s), [r, s])
  const pairs = pairsOf(t)
  const now: Pair | undefined = from ? undefined : pairs[Math.min(look, pairs.length - 1)]
  const via = now ? middle(r, s, ...now) : []
  const fn = item.functions
  const pick = (i: number) => { setWhich(i); setBoth(begin(spec.items[i])); setLook(0); setFrom(null) }
  const box = usePlay(touched, 1800, () => { if (look < pairs.length - 1) setLook(look + 1); else pick((which + 1) % spec.items.length) })
  const mine = (f: () => void) => { setTouched(true); f() }
  const cols = [item.a, item.b, item.c]
  const tap = (col: number, i: number) => mine(() => {
    if (from && col === from.col + 1) {
      const m = (from.col ? s : r).map((l, a) => (a !== from.i ? l : fn ? l.map((_, b) => b === i) : l.map((x, b) => (b === i ? !x : x))))
      setBoth(from.col ? { r, s: m } : { r: m, s })
      setFrom(null); setLook(0)
    } else setFrom(col < 2 ? { col: col as 0 | 1, i } : null)
  })
  const [f, g] = [r.map((l) => l.indexOf(true)), s.map((l) => l.indexOf(true))]
  const facts = fn ? factsOf(f, g, item.b.length, item.c.length) : null
  const want = item.want && Object.entries(item.want)
  const done = facts && want?.every(([k, v]) => facts[k] === v)
  const line = (col: 0 | 1, [i, j]: Pair) => {
    const [y1, y2] = [row(i, cols[col].length), row(j, cols[col + 1].length)]
    const [x1, x2] = [X[col] + 19, X[col + 1] - 21]
    const on = now && (col ? now[1] === j && via.includes(i) : now[0] === i && via.includes(j))
    const [dx, dy] = [x2 - x1, y2 - y1]
    const l = Math.hypot(dx, dy)
    const [ux, uy] = [dx / l, dy / l]
    return <g key={`${col}${i}>${j}`} className="dz-arrow" data-tone={on ? 'now' : from?.col === col && from.i === i ? 'blue' : undefined}><path d={`M${x1} ${y1}L${x2 - ux * 6} ${y2 - uy * 6}`} /><path className="dz-tip" d={`M${x2} ${y2}L${x2 - ux * 11 - uy * 5.5} ${y2 - uy * 11 + ux * 5.5}L${x2 - ux * 11 + uy * 5.5} ${y2 - uy * 11 - ux * 5.5}Z`} /></g>
  }
  const [R, S] = fn ? ['f', 'g'] : ['R', 'S']
  const says = from ? { title: `From ${cols[from.col][from.i]}.`, text: `Tap a point in the next column.${fn ? ' A function sends it to exactly one place, so the old arrow goes.' : ' An arrow that is there already goes away.'}` }
    : now ? { title: fn ? `(g∘f)(${item.a[now[0]]}) = ${item.c[now[1]]}.` : `(${item.a[now[0]]}, ${item.c[now[1]]}) is in the composition.`, text: fn ? `First f sends ${item.a[now[0]]} to ${item.b[via[0]]}, then g sends ${item.b[via[0]]} to ${item.c[now[1]]}.` : `The way goes through ${via.map((b) => item.b[b]).join(' and through ')}. One way is enough.` }
      : { title: 'The composition is empty.', text: 'No arrow of R ends where an arrow of S begins.' }
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says}
      facts={!fn ? <><span>{R}: {pairsOf(r).length} pairs</span><span>{S}: {pairsOf(s).length} pairs</span><span>One after the other: {pairs.length} pairs</span></> : undefined}
      top={<Pick label="Example" names={spec.items.map((i) => i.name)} now={which} onPick={(i) => mine(() => pick(i))} />}>
      <Desk box={box} two>
        <svg className="dz-graph" viewBox={`0 0 ${W} ${H + 14}`} role="group" aria-label="Three columns of points with arrows from left to right">
          <text className="dz-label" x={106} y={16}>{R}</text><text className="dz-label" x={234} y={16}>{S}</text>
          {pairsOf(r).map((p) => line(0, p))}{pairsOf(s).map((p) => line(1, p))}
          {cols.map((c, k) => c.map((name, i) => (
            <g key={`${k}${i}`} className="dz-node" data-tone={from?.col === k && from.i === i ? 'pick' : now && ((k === 0 && now[0] === i) || (k === 2 && now[1] === i) || (k === 1 && via.includes(i))) ? 'now' : undefined} transform={`translate(${X[k]} ${row(i, c.length)})`} role="button" tabIndex={0} aria-label={`${name}, column ${k + 1}`} onClick={() => tap(k, i)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(k, i) } }}>
              <circle className="dz-touch" r={23} /><circle r={16} /><text>{name}</text>
            </g>
          )))}
        </svg>
        <div className="lg-side">
          {item.task && <div className="wd-task" data-good={done || undefined}>{done ? 'Done. ' : ''}{item.task}</div>}
          <div className="lg-head">{fn ? <>g∘f, first <b>f</b>, then <b>g</b></> : <>First <b>R</b>, then <b>S</b></>}</div>
          <div className="chip-tries lg-left">
            {pairs.map(([a, c], i) => <button key={`${a}${c}`} type="button" aria-pressed={!from && i === Math.min(look, pairs.length - 1)} onClick={() => mine(() => { setFrom(null); setLook(i) })}>{fn ? `${item.a[a]} → ${item.c[c]}` : `(${item.a[a]}, ${item.c[c]})`}</button>)}
          </div>
          {facts && <div className="dz-props">{Object.entries(facts).map(([k, v]) => <div key={k} className="lg-line" data-one={v || undefined}><span>{k}</span><i>{v ? '✓' : '✕'}</i></div>)}</div>}
          <div className="lg-note">Tap a point, then a point in the next column, to draw or remove an arrow.</div>
          <div className="chip-tries lg-left"><button type="button" onClick={() => mine(() => pick(which))}>Start again</button></div>
          {item.why && <details className="dz-why"><summary>Can it be done?</summary>{item.why}</details>}
        </div>
      </Desk>
    </Shell>
  )
}

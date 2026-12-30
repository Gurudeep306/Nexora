/* The table of a group that is only half known. Each row and column holds every element once, so cells fill each other. */
import { useMemo, useState } from 'react'
import { Shell, usePlay } from '../chip/shell.tsx'
import { Desk, Pick } from '../logic/kit.tsx'
import { cell, Grid, type Tints } from './Grid.tsx'
import { forced, free, inverse, one, outside, readOp, spoilt, stuck } from './rules/group.ts'
import type { GroupOf } from './spec.ts'

export function LatinFigure({ spec }: { spec: GroupOf<'latin'> }) {
  const [touched, setTouched] = useState(false)
  const [which, setWhich] = useState(0)
  const item = spec.items[which]
  const op = useMemo(() => readOp(item), [item])
  /** The cells that were filled, in order. */
  const [put, setPut] = useState<{ a: number; b: number; x: number; how: string }[]>([])
  const [at, setAt] = useState<[number, number] | null>(null)
  const t = useMemo(() => { const m = op.t.map((r) => [...r]); put.forEach((p) => { m[p.a][p.b] = p.x }); return m }, [op, put])
  const next = forced(t)
  const dead = stuck(t)
  const done = !outside(t)
  const pick = (i: number) => { setWhich(i); setPut([]); setAt(null) }
  const N = (k: number) => op.names[k]
  const list = (l: number[]) => l.map(N).join(', ')
  const why = (a: number, b: number, x: number, w: 'cell' | 'row' | 'column') => (w === 'cell' ? `Row ${N(a)} already holds ${list(t[a].filter((k) => k >= 0)) || 'nothing'}, column ${N(b)} holds ${list(t.map((r) => r[b]).filter((k) => k >= 0)) || 'nothing'}. Only ${N(x)} is left.` : `In ${w} ${N(w === 'row' ? a : b)}, ${N(x)} fits nowhere else.`)
  const go = () => { if (next) { setPut([...put, { ...next, how: why(next.a, next.b, next.x, next.why) }]); setAt(null) } }
  const box = usePlay(touched, 2400, () => { if (next && !done) go(); else pick((which + 1) % spec.items.length) })
  const mine = (f: () => void) => { setTouched(true); f() }
  const last = put[put.length - 1]
  const tints: Tints = {}
  put.forEach((p) => { tints[cell(p.a, p.b)] = 'new' })
  if (last && !at) { t.forEach((_, k) => { if (k !== last.b && t[last.a][k] >= 0) tints[cell(last.a, k)] = 'blue'; if (k !== last.a && t[k][last.b] >= 0) tints[cell(k, last.b)] = 'blue' }); tints[cell(last.a, last.b)] = 'now' }
  if (at) tints[cell(...at)] = 'now'
  if (dead) tints[cell(...dead)] = 'bad'
  const bad = done ? spoilt(t) : []
  const e = one(t)
  const own = done && e !== null ? t.map((_, a) => a).filter((a) => inverse(t, a) === a) : []
  const says = dead ? { title: `Nothing fits into ${N(dead[0])} · ${N(dead[1])}.`, text: 'A choice before it was wrong. Take one back.' }
    : done ? (bad.length ? { title: 'Every row and column is right, but it is no group.', text: `(${N(bad[0][0])} · ${N(bad[0][1])}) · ${N(bad[0][2])} = ${N(t[t[bad[0][0]][bad[0][1]]][bad[0][2]])}, and ${N(bad[0][0])} · (${N(bad[0][1])} · ${N(bad[0][2])}) = ${N(t[bad[0][0]][t[bad[0][1]][bad[0][2]]])}. Each element once is needed, and not enough.` } : { title: 'The table is complete, and it is a group.', text: `All ${t.length ** 3} triples pass. Their own inverses: ${list(own)}.` })
    : at ? { title: `${N(at[0])} · ${N(at[1])} can be ${list(free(t, ...at))}.`, text: 'These stand neither in its row nor in its column. Choose one.' }
      : last ? { title: `${N(last.a)} · ${N(last.b)} = ${N(last.x)}.`, text: last.how } : { title: item.about, text: next ? 'Each row and each column holds every element exactly once. Some cells have only one choice.' : 'No cell is forced. Tap one and choose.' }
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says}
      facts={<><span>Empty cells: {t.flat().filter((x) => x < 0).length}</span>{done && <span data-good={!bad.length || undefined} data-bad={!!bad.length || undefined}>{bad.length ? 'Not associative' : 'A group'}</span>}{!done && !dead && <span>{next ? 'A cell is forced' : 'No cell is forced: there are several ways'}</span>}</>}
      top={<Pick label="Table" names={spec.items.map((i) => i.name)} now={which} onPick={(i) => mine(() => pick(i))} />}>
      <Desk box={box} two>
        <div className="gp-stage"><Grid names={op.names} t={t} tints={tints} label="The table. Tap an empty cell." onCell={(a, b) => mine(() => { if (t[a][b] < 0) setAt([a, b]) })} /></div>
        <div className="lg-side">
          <div className="lg-head">{at ? `What can ${N(at[0])} · ${N(at[1])} be?` : 'Tap an empty cell, or take the forced one.'}</div>
          <div className="lg-kit gp-kit">{op.names.map((n, x) => <button key={n} type="button" disabled={!at || !free(t, ...at).includes(x)} onClick={() => at && mine(() => { setPut([...put, { a: at[0], b: at[1], x, how: 'This was your choice.' }]); setAt(null) })}>{n}</button>)}</div>
          <div className="chip-tries lg-left">
            <button type="button" disabled={!next || !!dead} onClick={() => mine(go)}>Next forced cell</button>
            <button type="button" disabled={!put.length} onClick={() => mine(() => { setPut(put.slice(0, -1)); setAt(null) })}>Take one back</button>
            <button type="button" disabled={!put.length} onClick={() => mine(() => pick(which))}>Start again</button>
          </div>
        </div>
      </Desk>
    </Shell>
  )
}

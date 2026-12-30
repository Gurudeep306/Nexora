/* A graph and the powers of its matrix. Every number is a number of walks, and the reader can see each of them. */
import { useMemo } from 'react'
import { Shell, usePlay } from '../chip/shell.tsx'
import { Desk, Pick } from '../logic/kit.tsx'
import { Net, plural, Steps, toggled, useDesk } from './Net.tsx'
import { cycles, degrees, matrix, power, readNet, walks, type Edge } from './rules/net.ts'
import type { GraphOf, MatrixItem } from './spec.ts'

const up = (k: number) => (k === 1 ? 'A' : `A${'⁰¹²³⁴'[k]}`)
export function MatrixFigure({ spec }: { spec: GraphOf<'matrix'> }) {
  const { which, s, set, pick, next, touched, mine, move } = useDesk(spec.items, (i: MatrixItem) => ({ ...readNet(i), k: i.k ?? 2, cell: i.pick, walk: 0, held: null as number | null }))
  const { names, at, edges, k, cell, held } = s
  const n = names.length
  const m = useMemo(() => power(matrix(n, edges), k), [n, edges, k])
  const all = useMemo(() => walks(n, edges, cell[0], cell[1], k), [n, edges, cell, k])
  const walk = all[Math.min(s.walk, all.length - 1)]
  const box = usePlay(touched, 1300, () => { if (s.walk < Math.min(all.length, 5) - 1) set({ walk: s.walk + 1 }); else next() })
  const tags: string[][] = edges.map(() => [])
  walk?.slice(1).forEach((v, i) => { const e = edges.findIndex((x: Edge) => x.includes(v) && x.includes(walk[i])); tags[e].push(`${i + 1}`) })
  const trace = m.reduce((t, r, i) => t + r[i], 0)
  const deg = degrees(n, edges)
  const [a, b] = cell
  const word = (w: number[]) => w.map((v) => names[v]).join('')
  const extra = k === 2 && a === b ? `Out along an edge and back again: that is the degree of ${names[a]}, ${deg[a]}.` : k === 3 && a === b ? `Each triangle at ${names[a]} is walked in two directions.` : k === 1 ? 'One step is one edge.' : 'A walk may use an edge again.'
  const says = held !== null ? { title: `${names[held]} is held.`, text: 'Tap a second vertex to join the two, or to cut the edge between them.' }
    : { title: `${up(k)} has ${m[a][b]} at ${names[a]}, ${names[b]}: ${plural(all.length, 'walk')} of length ${k}.`, text: `${walk ? `Shown: ${word(walk)}. ` : ''}${extra}` }
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says}
      facts={<><span>Diagonal of {up(k)} adds up to {trace}</span>{k === 2 && <span>= 2 · {edges.length} edges</span>}{k === 3 && <span>= 6 · {plural(cycles(n, edges, 3).length, 'triangle')}</span>}</>}
      top={<Pick label="Graph" names={spec.items.map((i) => i.name)} now={which} onPick={(i) => mine(() => pick(i))} />}>
      <Desk box={box} two>
        <Net names={names} at={at} edges={edges} picked={held} nodes={names.map((_, v) => (v === a || v === b ? 'now' : walk?.includes(v) ? 'blue' : undefined))} lines={tags.map((t) => (t.length ? 'now' : undefined))} tags={tags.map((t) => t.join('·') || undefined)} label="The graph. Tap two vertices to join or cut them." onNode={(v) => mine(() => (held === null ? set({ held: v }) : set({ held: null, walk: 0, ...(held !== v && { edges: toggled(edges, held, v) }) })))} onMove={move} />
        <div className="lg-side">
          <Steps>{[1, 2, 3, 4].map((x) => <button key={x} type="button" aria-pressed={k === x} onClick={() => mine(() => set({ k: x, walk: 0 }))}>{up(x)}</button>)}</Steps>
          <div className="gr-matrix" role="group" aria-label={`${up(k)}: rows are where a walk starts, columns where it ends`} style={{ gridTemplateColumns: `22px repeat(${n}, minmax(0, 42px))` }}>
            <i />{names.map((x) => <i key={x}>{x}</i>)}
            {m.map((r, i) => [<i key={`r${i}`}>{names[i]}</i>, ...r.map((x, j) => <button key={`${i}${j}`} type="button" data-on={x > 0 || undefined} data-main={i === j || undefined} aria-pressed={a === i && b === j} aria-label={`${x}: from ${names[i]} to ${names[j]}`} onClick={() => mine(() => set({ cell: [i, j], walk: 0 }))}>{x}</button>)])}
          </div>
          <div className="gr-words" role="group" aria-label="The walks">{all.slice(0, 9).map((w, i) => <button key={i} type="button" aria-pressed={w === walk} onClick={() => mine(() => set({ walk: i }))}>{word(w)}</button>)}{all.length > 9 && <button type="button" disabled>and {all.length - 9} more</button>}{!all.length && <button type="button" disabled>no walk</button>}</div>
        </div>
      </Desk>
    </Shell>
  )
}

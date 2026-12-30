/* A graph must stay in k pieces. How many edges can it have? The reader moves vertices from piece to piece, every piece is complete. */
import { Shell, usePlay } from '../chip/shell.tsx'
import { Desk, Pick } from '../logic/kit.tsx'
import { colour, list, Net, plural, Steps, useDesk } from './Net.tsx'
import { TALL, WIDE, type Edge, type Spot } from './rules/net.ts'
import type { GraphOf, SplitItem } from './spec.ts'

const pairs = (k: number) => (k * (k - 1)) / 2
const homes = (k: number): Spot[] => (k === 2 ? [[88, TALL / 2], [WIDE - 88, TALL / 2]] : [[84, 74], [WIDE - 84, 74], [84, TALL - 74], [WIDE - 84, TALL - 74]].slice(0, k) as Spot[])
const room = (k: number) => (k === 2 ? 70 : 60)
export const placesOf = (part: number[], k: number): Spot[] => part.map((c, v) => { const l = part.flatMap((x, w) => (x === c ? [w] : [])); const [x, y] = homes(k)[c]; if (l.length === 1) return [x, y]; const t = (l.indexOf(v) / l.length) * 2 * Math.PI - Math.PI / 2; const r = l.length < 4 ? 32 : room(k) - 16; return [x + r * Math.cos(t), y + r * Math.sin(t)] })
export function SplitFigure({ spec }: { spec: GraphOf<'split'> }) {
  const { which, s, set, pick, next, touched, mine, glide } = useDesk(spec.items, (i: SplitItem) => { const part = i.sizes.flatMap((z, c) => Array<number>(z).fill(c)); return { part, held: null as number | null, k: i.sizes.length, at: placesOf(part, i.sizes.length) } })
  const { part, held, k } = s
  const n = part.length
  const sizes = Array.from({ length: k }, (_, c) => part.filter((x) => x === c).length)
  const edges = part.flatMap((c, a) => part.flatMap((d, b): Edge[] => (a < b && c === d ? [[a, b]] : [])))
  const most = pairs(n - k + 1)
  const move = (v: number, c: number) => { const p = part.map((x, w) => (w === v ? c : x)); set({ part: p, held: null }); glide(placesOf(p, k)) }
  const big = sizes.indexOf(Math.max(...sizes))
  const from = sizes.findIndex((z, c) => c !== big && z > 1)
  const box = usePlay(touched, 1300, () => { if (from >= 0) move(part.lastIndexOf(from), big); else next() })
  const names = part.map(() => '')
  const c = held === null ? -1 : part[held]
  const says = held !== null ? (sizes[c] === 1 ? { title: 'It is the last of its piece.', text: `If it leaves, only ${k - 1} pieces are left. Choose another one.` } : { title: `Here it has ${sizes[c] - 1} neighbours.`, text: `In a piece of ${list([...new Set(sizes.filter((_, x) => x !== c))])} it would have as many as the piece is large. Tap a piece to move it there.` })
    : edges.length === most ? { title: `${plural(most, 'edge')}: more cannot be.`, text: `One large piece of ${n - k + 1}, and ${k - 1} single ${k === 2 ? 'vertex' : 'vertices'}.` }
      : { title: `${sizes.map((z) => pairs(z)).join(' + ')} = ${plural(edges.length, 'edge')}.`, text: 'A vertex that moves to a larger piece loses fewer edges than it gains.' }
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says}
      facts={<><span>n = {n}, k = {k}</span><span>Largest possible: (n − k)(n − k + 1) / 2 = {most}</span></>}
      top={<Pick label="Case" names={spec.items.map((i) => i.name)} now={which} onPick={(i) => mine(() => pick(i))} />}>
      <Desk box={box} two>
        <Net names={names} at={s.at} edges={edges} r={12} picked={held} nodes={part.map((x) => colour(x))} lines={edges.map(([a]) => colour(part[a]))} label="The pieces. Tap a vertex, then the piece it shall move to." say={(v) => `a vertex of piece ${part[v] + 1}`} onNode={(v) => mine(() => (held !== null && part[held] !== part[v] && sizes[c] > 1 ? move(held, part[v]) : set({ held: held === v ? null : v })))}
          under={homes(k).map(([x, y], i) => <g key={i}><circle className="gr-ring" data-aim={(held !== null && c !== i && sizes[c] > 1) || undefined} cx={x} cy={y} r={room(k)} />{held !== null && c !== i && sizes[c] > 1 && <circle className="gr-zone" cx={x} cy={y} r={room(k)} onClick={() => mine(() => move(held, i))} />}</g>)} />
        <div className="lg-side">
          <ul className="dz-parts">{sizes.map((z, i) => <li key={i} data-tone={`c${i + 1}`}>{plural(z, 'vertex', 'vertices')}: {plural(pairs(z), 'edge')}</li>)}</ul>
          <Steps>
            <button type="button" disabled={from < 0} onClick={() => mine(() => move(part.lastIndexOf(from), big))}>Move one to the largest</button>
            <button type="button" onClick={() => mine(() => pick(which))}>Start again</button>
          </Steps>
        </div>
      </Desk>
    </Shell>
  )
}

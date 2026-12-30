/* A graph that is not drawn but told: "two subsets are joined when …". The figure draws it, for as many things as the reader wants. */
import { useMemo } from 'react'
import { Shell, usePlay } from '../chip/shell.tsx'
import { Desk, Pick } from '../logic/kit.tsx'
import { colour, Count, list, Net, plural, Steps, useDesk } from './Net.tsx'
import { byRule, count, degrees, near, pieces } from './rules/net.ts'
import type { GraphOf, RuleItem } from './spec.ts'

const start = (i: RuleItem, n: number) => { const g = byRule(i.rule, n, i.k, i.steps); return { ...g, n, one: Math.max(0, g.names.indexOf(i.pick)), show: 'one' as 'one' | 'pieces' } }
export function RuleFigure({ spec }: { spec: GraphOf<'rule'> }) {
  const { item, which, s, set, pick, next, touched, mine } = useDesk(spec.items, (i: RuleItem) => start(i, i.n))
  const { names, at, edges, one, show } = s
  const size = names.length
  const box = usePlay(touched, 1900, () => { if (show === 'one') set({ show: 'pieces' }); else next() })
  const [d, p] = useMemo(() => [degrees(size, edges), pieces(size, edges)], [size, edges])
  const parts = count(p)
  const mates = near(size, edges)[one] ?? []
  const lonely = d.filter((x) => !x).length
  const kinds = [...new Set(d)].sort((a, b) => a - b)
  const curly = (x: string) => (item.rule === 'differ' || item.rule === 'share' ? (x === '∅' ? '∅' : `{${[...x].join(', ')}}`) : item.rule === 'king' ? `(${x[0]}, ${x[1]})` : x)
  const crowd = size > 18
  const sizes = Array.from({ length: parts }, (_, i) => p.filter((x) => x === i).length)
  const says = show === 'pieces' ? { title: `The graph has ${plural(parts, 'piece')}.`, text: `${lonely ? `${lonely} vertices have no neighbour at all. ` : ''}${parts > 1 ? `Sizes: ${list([...new Set(sizes)].map((z) => { const c = sizes.filter((y) => y === z).length; return c > 1 ? `${c} times ${z}` : `${z}` }))}.` : 'From every vertex there is a way to every other.'}` }
    : { title: `${curly(names[one])} has ${plural(mates.length, 'neighbour')}.`, text: mates.length ? `${mates.length > 8 ? 'Among them ' : ''}${list(mates.slice(0, 8).map((v) => curly(names[v])))}.` : 'Nobody fulfils the rule with it.' }
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says}
      facts={<><span>{plural(size, 'vertex', 'vertices')}, {plural(edges.length, 'edge')}</span><span>{kinds.length === 1 ? `Every degree is ${kinds[0]}` : `Degrees ${list(kinds)}`}</span><span>{plural(parts, 'component')}</span></>}
      top={<Pick label="Rule" names={spec.items.map((i) => i.name)} now={which} onPick={(i) => mine(() => pick(i))} />}>
      <Desk box={box} two>
        <Net names={names} at={at} edges={edges} r={crowd ? 8 : size > 12 ? 13 : 15} label="The graph of the rule. Tap a vertex to see its neighbours."
          nodes={names.map((_, v) => (show === 'pieces' ? (d[v] ? colour(p[v]) : 'dim') : v === one ? 'now' : mates.includes(v) ? 'blue' : undefined))} lines={edges.map((e) => (show === 'pieces' ? colour(p[e[0]]) : e.includes(one) ? 'blue' : 'dim'))}
          say={(v) => `${curly(names[v]) === names[v] ? '' : `${names[v]}: `}${curly(names[v])}, degree ${d[v]}`} onNode={(v) => mine(() => set({ one: v, show: 'one' }))} />
        <div className="lg-side">
          <div className="wd-task">{item.about}</div>
          {item.to > item.from && <Count label="Size n" n={s.n} min={item.from} max={item.to} onSet={(n) => mine(() => set({ ...start(item, n), show }))} />}
          <Steps><button type="button" aria-pressed={show === 'one'} onClick={() => mine(() => set({ show: 'one' }))}>One vertex</button><button type="button" aria-pressed={show === 'pieces'} onClick={() => mine(() => set({ show: 'pieces' }))}>The pieces</button></Steps>
          {crowd && <div className="lg-note">Tap a point: its name stands in the line below.</div>}
        </div>
      </Desk>
    </Shell>
  )
}

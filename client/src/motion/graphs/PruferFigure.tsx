/* A tree with numbers and its Prüfer code: leaf after leaf goes, and only the neighbours are written down. The code alone brings the tree back. */
import { Shell, usePlay } from '../chip/shell.tsx'
import { Desk, Pick } from '../logic/kit.tsx'
import { Count, Net, Steps, useDesk } from './Net.tsx'
import { codeOf, degrees, layTree, treeOf } from './rules/net.ts'
import type { GraphOf, PruferItem } from './spec.ts'

export function PruferFigure({ spec }: { spec: GraphOf<'prufer'> }) {
  const { which, s, set, pick, next, touched, mine, glide, move } = useDesk(spec.items, (i: PruferItem) => { const code = i.code.map((c) => c - 1); return { code, step: 0, way: 'apart' as 'apart' | 'build', at: layTree(code.length + 2, treeOf(code)) } })
  const { code, step, way } = s
  const n = code.length + 2
  const names = Array.from({ length: n }, (_, v) => `${v + 1}`)
  const edges = treeOf(code)
  const taken = codeOf(n, edges)
  const apart = way === 'apart'
  const most = apart ? n - 2 : n - 1
  const box = usePlay(touched, 1200, () => { if (step < most) set({ step: step + 1 }); else if (apart) set({ way: 'build', step: 0 }); else next() })
  const change = (c: number[]) => { set({ code: c, step: 0 }); glide(layTree(c.length + 2, treeOf(c))) }
  const gone = apart ? taken.slice(0, step).map((t) => t.leaf) : []
  const d = degrees(n, edges)
  // Building: a vertex is spent once its last edge is in.
  const put = edges.slice(0, step)
  const left = d.map((x, v) => x - put.filter((e) => e.includes(v)).length)
  const now = step ? (apart ? taken[step - 1] : { leaf: edges[step - 1][0], to: edges[step - 1][1] }) : null
  const written = apart ? step : code.length
  const N = (v: number) => names[v]
  const says = !now ? (apart ? { title: 'Take the smallest leaf away.', text: 'Write down its neighbour, not the leaf itself. Stop when two vertices are left.' } : { title: 'Only the code is left.', text: `It has ${code.length} numbers, so the tree has ${n} vertices. A number that stands k times belongs to a vertex of degree k + 1.` })
    : apart ? { title: `Leaf ${N(now.leaf)} goes, ${N(now.to)} is written down.`, text: step === most ? `Two vertices are left. The code ${code.map((c) => N(c)).join(' ')} is complete.` : `Of the leaves that were there, ${N(now.leaf)} was the smallest.` }
      : step === most ? { title: `The last two, ${N(now.leaf)} and ${N(now.to)}, are joined.`, text: 'It is the same tree as before.' } : { title: `${N(now.leaf)} is joined to ${N(now.to)}.`, text: `${N(now.leaf)} is the smallest vertex that stands no longer in the rest of the code. ${N(now.to)} is the number whose turn it is.` }
  return (
    <Shell title={spec.title} hint={spec.hint} touched={touched} says={says}
      facts={<><span>{n} vertices, {n - 1} edges</span><span>{n - 2} places in the code with {n} numbers each: {n}{'⁰¹²³⁴⁵⁶'[n - 2]} = {(n ** (n - 2)).toLocaleString('en-IN')} trees</span></>}
      top={<Pick label="Tree" names={spec.items.map((i) => i.name)} now={which} onPick={(i) => mine(() => pick(i))} />}>
      <Desk box={box} two>
        <Net names={names} at={s.at} edges={edges} gone={{ nodes: gone, edges: apart ? [] : edges.map((_, i) => i).slice(step) }} marks={apart ? undefined : left.map((x) => x || undefined)} nodes={names.map((_, v) => (now?.leaf === v ? 'now' : now?.to === v ? 'blue' : apart && !gone.includes(v) && edges.filter((e) => e.includes(v) && !e.some((w) => gone.includes(w))).length === 1 ? 'new' : undefined))} lines={edges.map((e) => (now && e.includes(now.leaf) && e.includes(now.to) ? 'now' : undefined))} label="The tree with its numbers" onMove={move} />
        <div className="lg-side">
          <Steps><button type="button" aria-pressed={apart} onClick={() => mine(() => set({ way: 'apart', step: 0 }))}>Tree to code</button><button type="button" aria-pressed={!apart} onClick={() => mine(() => set({ way: 'build', step: 0 }))}>Code to tree</button></Steps>
          <div className="gr-words" role="group" aria-label="The code. Tap a number to change it.">{code.map((c, i) => <button key={i} type="button" aria-pressed={now !== null && i === step - 1} aria-label={`${N(c)}, place ${i + 1} of the code`} onClick={() => mine(() => change(code.map((x, j) => (j === i ? (x + 1) % n : x))))}>{i < written || !touched ? (i < written ? N(c) : '·') : N(c)}</button>)}</div>
          <Steps>
            <button type="button" disabled={step === most} onClick={() => mine(() => set({ step: step + 1 }))}>Next step</button>
            <button type="button" disabled={!step} onClick={() => mine(() => set({ step: 0 }))}>From the start</button>
          </Steps>
          <Count label="Vertices" n={n} min={3} max={8} onSet={(m) => mine(() => change(m > n ? [...code, 0] : code.slice(0, -1).map((c) => Math.min(c, m - 1))))} />
          <div className="lg-note">Tap a number of the code to change it. Every code gives a tree.</div>
        </div>
      </Desk>
    </Shell>
  )
}

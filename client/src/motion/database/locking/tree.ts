/* A tree of objects with intention locks (lesson granularity). */
import { view } from '../../compiler/view.ts'
import type { TablePanel } from '../../network/picture.ts'
import { db, type AnyPanel, type PlanPanel, type Tone } from '../picture.ts'
import { climb, compatible, type Ask, type Tree } from '../rules/tree.ts'

const DO: Record<string, string> = { S: 'read all of', X: 'change', SIX: 'read all and change some of' }
interface Walk { tree: Tree; names: Record<string, string>; asks: Ask[]; /** What T2 may ask for instead: "S table". */ choose?: string[]; /** Shows how the first one gives its locks back. */ leave?: boolean }
const said = (a: string) => { const [mode, node] = a.split(' '); return { mode: mode as Ask['mode'], node } }
export const tree = view<Walk>({
  controls: (d) => (d.choose ? [{ kind: 'choice', key: 'ask', label: `${d.asks.at(-1)!.t} wants to`, options: d.choose.map((c) => { const { mode, node } = said(c); return [c, `${DO[mode]} ${d.names[node]}`] }) }] : []),
  make: (d, input) => {
    const asks = d.choose ? [...d.asks.slice(0, -1), { ...d.asks.at(-1)!, ...said(input.ask ?? d.choose[0]) }] : d.asks
    const n = db('Locks on a tree')
    const { walk, held } = climb(d.tree, asks)
    const note = (h: typeof held, x: string) => h.filter((l) => l.node === x).map((l) => `${l.t} ${l.mode}`).join(', ')
    const root = Object.keys(d.tree).find((x) => !Object.values(d.tree).some((c) => c.includes(x)))!
    const at = (h: typeof held, tones: Record<string, Tone> = {}, side?: TablePanel): AnyPanel[] => {
      const p: PlanPanel = { id: 'p', kind: 'plan', root, nodes: Object.entries(d.tree).map(([id, children]) => ({ id, label: d.names[id], note: note(h, id) || undefined, children, tone: tones[id] })) }
      return side ? [p, side] : [p]
    }
    n.step('Nobody holds a lock', 'A table is made of pages, a page of rows. A lock on one of them covers everything below it.', at([]))
    for (const w of walk) {
      const what = `${w.t} wants to ${DO[w.goal.mode]} ${d.names[w.goal.node]}.`
      if (w.by.length) n.step(`${w.t} waits at ${d.names[w.node]}`, `It asks for ${w.mode}. ${w.by.map((b) => `${b.t} holds ${b.mode}`).join(', ')}, and ${w.by.length > 1 ? 'one of them does' : 'that does'} not go with ${w.mode}. No row was looked at to find this out.`, at(w.held, { [w.node]: 'bad' }), { result: `${w.t} waits` })
      else n.step(`${w.t} gets ${w.mode} on ${d.names[w.node]}`, `${what} ${w.node === w.goal.node ? 'This is the object itself, so the real lock stands here.' : `${w.mode} says to all others: further down I ${w.mode === 'IS' ? 'read' : 'change'} something.`}`, at(w.held, { [w.node]: 'now' }))
    }
    if (d.leave) {
      let h = held
      const first = asks[0].t
      for (const l of held.filter((x) => x.t === first).reverse()) {
        h = h.filter((x) => x !== l)
        n.step(`${first} unlocks ${d.names[l.node]}`, l.node === root ? 'The top goes last. Now nothing says that it was ever here.' : 'From the leaf up: as long as something below is locked, the sign above has to stay.', at(h, { [l.node]: 'now' }))
      }
    }
    const waits = walk.filter((w) => w.by.length).map((w) => w.t)
    if (!waits.length && !d.leave) n.step('Both work at the same time', 'Every lock on the way goes with the other ones there.', at(held), { result: 'nobody waits' })
    return n.done()
  },
})

/** A question: which of these pairs may stand on one object together? */
export const pair = view<{ held: Ask['mode'] | 'IS' | 'IX'; ask: string; options: string[] }>({
  task: (d) => {
    const right = (['IS', 'IX', 'S', 'SIX', 'X'] as const).filter((m) => compatible(d.held, m)).join(', ') || 'none'
    return {
      ask: d.ask, lines: [`T1 holds ${d.held} on the table student.`], clue: 'Ask of each mode: does one of the two use rows without asking for a lock on them?',
      gaps: [{ key: 'x', label: 'T2 may get', options: d.options }], answer: { x: right },
      check: (g) => (g.x === right ? { ok: true, say: `Yes: ${right}.` } : { ok: false, say: 'Not yet. Two intentions always go together, because the rows decide later. A whole lock against an intention: is one of them a write?' }),
    }
  },
})

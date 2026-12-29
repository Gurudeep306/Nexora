/* All candidate keys of a table: what must be inside, what can be exchanged, what is prime. */
import { view, type Control, type Views } from '../../compiler/view.ts'
import { db, type AnyPanel, type GraphPanel, type Tone } from '../picture.ts'
import { exchange, sides } from '../rules/exchange.ts'
import { attrs, closure, fds, isSuperkey, show, showFd, type Fd } from '../rules/fd.ts'
import { cases, chosen, fdsPanel, isAre, list, many, setOf, tablePanel } from './words.ts'

interface Schema { name: string; schema: string; fds: string }
const read = (s: Schema): [string[], Fd[]] => [attrs(s.schema), fds(s.fds)]
const wrong = (d: { tables: Schema[] }) => d.tables.flatMap((t) => { const [all, fs] = read(t); return fs.flatMap((f) => [...f.left, ...f.right]).filter((a) => !all.includes(a)).map((a) => `${t.name}: ${a} is not in the schema`) })
const own: Control = { kind: 'lines', key: 'fds', label: 'Dependencies', tries: [], max: 160 }

function keysRun(all: string[], fs: Fd[]) {
  const { keys, swaps } = exchange(all, fs)
  const core = [...sides(all, fs).left, ...sides(all, fs).none]
  const n = db(`All candidate keys of R(${show(all)})`)
  if (keys.length > 8) throw new Error(`This table has ${keys.length} candidate keys; at most 8 fit here.`)
  // Beside each other in rows of three, so that a new key has its place from the start.
  const at = (k: number, from: number, fd = -1): AnyPanel[] => [
    fdsPanel(all, fs, (a) => (keys[k]?.includes(a) ? 'now' : core.includes(a) ? 'done' : undefined), (i) => (i === fd ? 'now' : undefined)),
    { id: 'g', kind: 'graph', nodes: keys.map((x, i) => ({ id: `k${i}`, name: show(x), at: [i % 3, Math.floor(i / 3)] as [number, number], tone: (i === k ? 'now' : i === from ? 'seen' : i <= Math.max(k, from) || k < 0 ? 'done' : undefined) as Tone | undefined })).slice(0, k < 0 ? keys.length : k + 1), edges: swaps.slice(0, k < 0 ? undefined : k).map((s, i) => ({ a: `k${s.from}`, b: `k${i + 1}`, tone: i + 1 === k ? ('now' as const) : undefined })) } satisfies GraphPanel,
  ]
  n.step(`The first key: ${show(keys[0])}`, `Start with all attributes and leave out what the rest still gives. ${core.length ? `${list(core)} ${isAre(core)} given by nothing, so ${core.length > 1 ? 'they stay' : 'it stays'}.` : 'Every attribute is given by something, so there is no fixed part.'}`, at(0, -1), { result: `${setOf(keys[0])}⁺ = all` })
  swaps.forEach((s, i) => {
    const extra = s.set.filter((a) => !s.key.includes(a))
    n.step(`${show(s.out)} goes, ${show(fs[s.fd].left)} comes`, `${showFd(fs[s.fd])}: whoever has ${show(fs[s.fd].left)} gets ${list(s.out)}. So ${show(s.set)} reaches everything too.${extra.length ? ` ${list(extra)} ${isAre(extra)} spare: ${show(s.key)} is enough.` : ''}`, at(i + 1, s.from, s.fd), { result: many(i + 2, 'key') })
  })
  n.step(keys.length > 1 ? `${keys.length} keys, and no more` : 'One key, and no more', `In every key, try every arrow that ends in it. ${swaps.length ? 'Each other exchange holds a key that we have already' : 'Each exchange holds this key again, or no arrow ends in it'}, so the list is complete.`, at(-1, -1), { result: keys.map(show).join(' · ') })
  return n.done()
}

export const views: Views = {
  /** Only left, only right, both, neither: what must be in every key. */
  sort: view<{ tables: Schema[] }>({
    problems: wrong,
    controls: (d) => cases('table', 'Table', d.tables),
    make: (d, input) => {
      const [all, fs] = read(chosen(d.tables, input.table))
      const s = sides(all, fs)
      const core = all.filter((a) => s.left.includes(a) || s.none.includes(a))
      const n = db('What must be in every key?')
      const rows: [string, string, string[], string][] = [['none', 'on no side', s.none, 'in every key'], ['left', 'only left', s.left, 'in every key'], ['right', 'only right', s.right, 'in no key'], ['both', 'on both', s.both, 'perhaps']]
      const at = (k: number, tone: (a: string) => Tone | undefined): AnyPanel[] => [
        fdsPanel(all, fs, tone),
        tablePanel('t', ['stands', 'attributes', 'so it is'], rows.map(([id, name, set, so], i) => ({ id, cells: [name, i <= k ? show(set) || 'none' : '', i <= k && set.length ? so : ''], tone: i === k ? ('now' as const) : undefined }))),
      ]
      const settled = (k: number) => (a: string): Tone | undefined => { const i = rows.findIndex((r) => r[2].includes(a)); return i === k ? 'now' : i < k ? (i < 2 ? 'done' : i === 2 ? 'gone' : undefined) : undefined }
      n.step('Where does each attribute stand?', 'A dot means left side, an arrow head means right side. Look at each attribute once.', at(-1, () => undefined))
      const WHY = ['No arrow touches them. Nothing gives them, so a key has to bring them along.', 'Arrows start here, and none ends here. Nothing gives them, so a key has to bring them along.', 'Arrows only end here. Others give them and they give nothing, so a key never needs them.', 'Arrows end here and start here. These are the ones to try.']
      rows.forEach(([, name, set], i) => { if (set.length) n.step(`${list(set)}: ${name}`, WHY[i], at(i, settled(i))) })
      const plus = closure(core, fs).set
      const done = core.length > 0 && isSuperkey(core, all, fs)
      const miss = all.filter((a) => !plus.includes(a))
      n.step(core.length ? (done ? `${show(core)} is the only key` : `${show(core)} is not enough`) : 'No attribute is certain', !core.length ? 'Every attribute is given by something. Start from any attribute on both sides.' : done ? 'What must be inside reaches everything alone. Every other superkey contains it, so there is no second key.' : `Its closure is ${setOf(all.filter((a) => plus.includes(a)))}. ${list(miss)} ${isAre(miss)} missing, so each key has at least one more of ${list(s.both)}.`, at(3, (a) => (core.includes(a) ? 'now' : plus.includes(a) ? 'done' : 'bad')), { result: core.length ? `${setOf(core)}⁺ = ${setOf(all.filter((a) => plus.includes(a)))}` : 'core: empty' })
      return n.done()
    },
  }),
  /** From one key to all of them. */
  all: view<{ tables: Schema[] }>({
    problems: wrong,
    controls: (d) => cases('table', 'Table', d.tables),
    make: (d, input) => keysRun(...read(chosen(d.tables, input.table))),
  }),
  /** The same for the reader's own table. */
  allLab: view<{ tries: { name: string; fds: string }[]; alone?: string[] }>({
    controls: (d) => [
      { ...own, tries: d.tries.map((t) => ({ name: t.name, lines: t.fds.split(';').map((s) => s.trim()) })) } as Control,
      { kind: 'text', key: 'more', label: 'Attributes on no side', tries: d.alone ?? ['', 'H'], max: 4, empty: 'none' },
    ],
    make: (_, input) => {
      const fs = fds(input.fds)
      const all = [...new Set([...fs.flatMap((f) => [...f.left, ...f.right]), ...attrs(input.more ?? '')])].sort()
      if (!fs.length) throw new Error('Write at least one dependency, for example AB -> C.')
      if (fs.length > 6 || all.length > 8) throw new Error('At most 6 dependencies over 8 attributes fit here.')
      return keysRun(all, fs)
    },
  }),
  /** The keys laid over each other: what is covered once is prime. */
  prime: view<{ tables: Schema[] }>({
    problems: wrong,
    controls: (d) => cases('table', 'Table', d.tables),
    make: (d, input) => {
      const [all, fs] = read(chosen(d.tables, input.table))
      const ks = exchange(all, fs).keys
      const n = db('Which attributes are prime?')
      const at = (k: number): AnyPanel[] => {
        const seen = ks.slice(0, k + 1).flat()
        return [fdsPanel(all, fs, (a) => (k < ks.length && ks[k]?.includes(a) ? 'now' : seen.includes(a) ? 'done' : k >= ks.length ? 'gone' : undefined), undefined, ks.slice(0, k + 1).map((x, i) => ({ id: `k${i}`, name: `key ${show(x)}`, attrs: x, tone: i === k ? 'now' : undefined })))]
      }
      n.step('First all keys, then the attributes', 'An attribute is prime when it is in at least one candidate key. So one key is not enough to tell.', at(-1))
      ks.forEach((k, i) => n.step(`The key ${show(k)}`, `${i ? 'It covers' : 'This key covers'} ${list(k)}. Covered once is enough.`, at(i)))
      const p = all.filter((a) => ks.flat().includes(a))
      const not = all.filter((a) => !p.includes(a))
      n.step(not.length ? `${list(p)} ${isAre(p)} prime` : 'Every attribute is prime', not.length ? `${list(not)} ${isAre(not)} in no key: non-prime.` : 'The keys together cover the whole table.', at(ks.length), { result: `${p.length} prime, ${not.length} non-prime` })
      return n.done()
    },
  }),
}

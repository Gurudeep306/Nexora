/* Making good tables: synthesis from a minimal cover, splitting into BCNF, and the table where every split loses something. */
import type { Lesson } from '../../model.ts'
import { view, type Control, type Views } from '../../compiler/view.ts'
import { db, type AnyPanel, type PlanNode } from '../picture.ts'
import { attrs, closure, fds, isSuperkey, keys, show, showFd, type Fd } from '../rules/fd.ts'
import { form, lossless, preserved, project, sorted, synthesis, toBcnf } from '../rules/nf.ts'
import { mine, own, strangers, type Schema } from './forms.ts'
import { cases, chosen, fdsPanel, isAre, list, many, setOf, tablePanel } from './words.ts'

const inside = (a: string[], b: string[]) => a.every((x) => b.includes(x))
const read = (s: Schema): [string[], Fd[]] => [attrs(s.schema), fds(s.fds)]

function synthesisRun(all: string[], fs: Fd[]): Lesson {
  const n = db('3NF by synthesis')
  const { cover, groups, tables, key } = synthesis(all, fs)
  const made = groups.map((g) => sorted([...g.left, ...g.right], all))
  // A table goes when it lies in a larger one, or in the same one made earlier.
  const every = key ? [...made, key] : made
  const gone = (i: number) => every.some((o, k) => k !== i && inside(made[i], o) && (o.length > made[i].length || k < i))
  const at = (o: { tables?: number; mark?: number; drop?: boolean; key?: boolean; cover?: boolean }): AnyPanel[] => [
    fdsPanel(all, o.cover ? cover : fs, () => undefined, (i) => (o.cover && o.mark !== undefined && inside(cover[i].left, groups[o.mark].left) && cover[i].left.length === groups[o.mark].left.length ? 'now' : undefined)),
    tablePanel('t', ['left side', 'table', 'key'], [
      ...groups.map((g, i) => ({ id: `g${i}`, cells: i < (o.tables ?? 0) ? [show(g.left), show(made[i]), show(g.left)] : ['', '', ''], tone: o.drop && gone(i) ? ('gone' as const) : i === o.mark ? ('now' as const) : i < (o.tables ?? 0) ? ('done' as const) : undefined })),
      ...(key ? [{ id: 'k', cells: o.key ? ['no FD', show(key), show(key)] : ['', '', ''], tone: o.key ? ('now' as const) : undefined }] : []),
    ]),
  ]
  const kept = cover.map(showFd)
  const spare = fs.flatMap((f) => f.right.filter((a) => !f.left.includes(a)).map((a) => showFd({ left: f.left, right: [a] }))).filter((x) => !kept.includes(x))
  const word = (f: Fd[]) => f.map(showFd).join('; ')
  n.step('Start with the dependencies', 'Synthesis builds tables from them. It never looks at the old table again.', at({}))
  n.step('1. A minimal cover', cover.length === fs.length && word(cover) === word(fs) ? 'The list is a minimal cover already: single right sides, nothing to spare.' : `Single right sides, no spare letter, no spare line. ${spare.length ? `${list(spare)} ${isAre(spare)} spare. ` : ''}What stays: ${word(cover)}.`, at({ cover: true }), { result: many(cover.length, 'dependency', 'dependencies') })
  groups.forEach((g, i) => n.step(`2. The group of ${show(g.left)}`, `All that ${show(g.left)} gives directly goes into one table: ${show(made[i])}. ${show(g.left)} is its key.`, at({ cover: true, tables: i + 1, mark: i })))
  const out = made.filter((_, i) => gone(i))
  n.step(out.length ? `3. ${list(out.map(show))} ${isAre(out)} not needed` : '3. No table lies in another one', out.length ? 'All its columns stand together in another table.' : 'So all of them stay.', at({ cover: true, tables: groups.length, drop: true }))
  n.step(key ? `4. No table holds a key: add ${show(key)}` : '4. A key is inside', key ? `${keys(all, fs).length > 1 ? 'The keys are' : 'The only key is'} ${list(keys(all, fs).map(setOf))}. Without such a table the parts could not be joined safely.` : `${show(tables.find((t) => keys(all, fs).some((k) => inside(k, t)))!)} holds the key ${show(keys(all, fs).find((k) => tables.some((t) => inside(k, t)))!)}. Nothing has to be added.`, at({ cover: true, tables: groups.length, drop: true, key: true }), { result: tables.map(show).join(' · ') })
  return n.done()
}

function splitRun(all: string[], fs: Fd[]): Lesson {
  const n = db('BCNF by splitting')
  const { splits, tables } = toBcnf(all, fs)
  if (splits.length > 6) throw new Error('This table falls into more parts than fit here.')
  type Node = PlanNode & { part: string[] }
  let nodes: Node[] = [{ id: 'n', label: show(all), part: all }]
  const at = (now: string, end = false): AnyPanel[] => [
    { id: 'p', kind: 'plan', root: 'n', nodes: nodes.map(({ part: _, ...x }) => ({ ...x, tone: x.id === now ? ('now' as const) : end && !x.children ? ('done' as const) : x.children ? ('gone' as const) : undefined })) },
  ]
  n.step(`One table: ${show(all)}`, `${fs.map(showFd).join('; ')}. ${keys(all, fs).length > 1 ? 'Keys' : 'Key'}: ${list(keys(all, fs).map(setOf))}. Look for a dependency whose left side is not a superkey.`, at('n'))
  for (const s of splits) {
    const leaf = nodes.find((x) => !x.children && x.part.join() === s.part.join())!
    const by = showFd(s.by)
    nodes = nodes.map((x) => (x === leaf ? { ...x, note: by } : x))
    n.step(`${by} breaks ${show(s.part)}`, `${setOf(s.by.left)}⁺ = ${setOf(sorted(closure(s.by.left, fs).set, all))}. Inside ${show(s.part)}, ${show(s.by.left)} is not a superkey.`, at(leaf.id))
    nodes = [...nodes.map((x) => (x.id === leaf.id ? { ...x, children: [`${leaf.id}l`, `${leaf.id}r`] } : x)), { id: `${leaf.id}l`, label: show(s.left), part: s.left }, { id: `${leaf.id}r`, label: show(s.right), part: s.right }]
    n.step(`Cut: ${show(s.left)} and ${show(s.right)}`, `One part takes ${show(s.by.left)} with all it gives. The other keeps ${show(s.by.left)} and the rest. They share ${show(s.by.left)}, a key of the first part: lossless.`, at(''))
  }
  const lost = fs.filter((f) => !preserved(f, tables, fs).ok)
  n.step(splits.length ? 'No part has a breaker left' : 'Nothing breaks it', `${splits.length ? 'Every cut was lossless, so the whole is.' : 'Every left side is a superkey. The table is in BCNF as it stands.'} ${lost.length ? `The price: ${list(lost.map(showFd))} ${isAre(lost)} lost.` : 'This time every dependency is preserved too.'}`, at('', true), { result: tables.map(show).join(' · ') })
  return n.done()
}

export const views: Views = {
  /** The minimal cover, grouped by left sides. */
  synthesis: view<{ tables: Schema[] }>({
    problems: (d) => strangers(d.tables),
    controls: (d) => cases('table', 'Table', d.tables),
    make: (d, input) => synthesisRun(...read(chosen(d.tables, input.table))),
  }),
  /** One violating dependency cuts the table, again and again. */
  bcnf: view<{ tables: Schema[] }>({
    problems: (d) => strangers(d.tables),
    controls: (d) => cases('table', 'Table', d.tables),
    make: (d, input) => splitRun(...read(chosen(d.tables, input.table))),
  }),
  buildLab: view<{ tries: Schema[] }>({
    controls: (d) => [own(d.tries), { kind: 'choice', key: 'how', label: 'Method', options: [['3nf', '3NF by synthesis'], ['bcnf', 'BCNF by splitting']] } as Control],
    make: (_, input) => { const [all, fs] = mine({ ...input, more: '' }); return input.how === 'bcnf' ? splitRun(all, fs) : synthesisRun(all, fs) },
  }),
  /** All splits of a small table, held against the three wishes. */
  tried: view<{ schema: string; fds: string; splits: string[][] }>({
    problems: (d) => strangers([{ name: 'R', schema: d.schema, fds: d.fds }]),
    make: (d) => {
      const all = attrs(d.schema)
      const fs = fds(d.fds)
      const n = db('Try every split')
      const rows = d.splits.map((s) => {
        const parts = s.map(attrs)
        return { parts, name: parts.map(show).join(' + '), loss: lossless(all, parts, fs), keep: fs.filter((f) => !preserved(f, parts, fs).ok), bc: parts.every((p) => form(p, project(p, fs)) === 4) }
      })
      const yes = (b: boolean) => (b ? 'yes' : 'no')
      const at = (k: number): AnyPanel[] => [fdsPanel(all, fs, () => undefined, (i) => (k >= 0 && rows[k]?.keep.includes(fs[i]) ? 'bad' : undefined)), tablePanel('t', ['split', 'lossless', 'keeps FDs', 'BCNF'], rows.map((r, i) => ({ id: `r${i}`, cells: [r.name, ...(i <= k ? [yes(r.loss), yes(!r.keep.length), yes(r.bc)] : ['', '', ''])], tone: i === k ? ('now' as const) : undefined, tones: i < k ? [undefined, r.loss ? 'done' : 'bad', r.keep.length ? 'bad' : 'done', r.bc ? 'done' : 'bad'] : undefined })))]
      const bad = fs.find((f) => !isSuperkey(f.left, all, fs))
      n.step(`R(${show(all)}) with ${fs.map(showFd).join(', ')}`, `${keys(all, fs).length > 1 ? 'Keys' : 'Key'} ${list(keys(all, fs).map(setOf))}. ${bad ? `${showFd(bad)} breaks BCNF, so the table must be split.` : ''} ${rows.some((r) => r.parts.length > 2) ? `Compare ${rows.length} ways.` : `There are only ${rows.length} ways.`}`, at(-1))
      rows.forEach((r, i) => {
        const common = r.parts[0].filter((a) => r.parts[1]?.includes(a))
        const join = r.parts.length > 2 ? `The chase says: ${r.loss ? 'lossless' : 'lossy'}.` : `They share ${show(common)}, which ${r.loss ? 'is' : 'is not'} a key of a part.`
        n.step(r.name, r.parts.length === 1 ? 'No split: nothing is lost, and nothing is repaired.' : `${join} ${r.keep.length ? `${list(r.keep.map(showFd))} ${isAre(r.keep)} lost.` : 'No dependency is lost.'}`, at(i))
      })
      const all3 = rows.filter((r) => r.loss && !r.keep.length && r.bc).length
      n.step(all3 ? `${many(all3, 'split')} with three times yes` : 'No row has three times yes', all3 ? 'Here BCNF costs nothing.' : 'This table cannot have BCNF, a lossless join and all its dependencies at once. The designer has to choose.', at(rows.length), { result: all3 ? 'possible' : 'impossible here' })
      return n.done()
    },
  }),
}

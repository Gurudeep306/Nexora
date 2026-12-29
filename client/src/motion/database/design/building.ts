/* Making good tables: synthesis from a minimal cover, splitting into BCNF, and the table where every split loses something. */
import type { Lesson } from '../../model.ts'
import { view, type Goal, type Views } from '../../compiler/view.ts'
import { db, type AnyPanel, type PlanNode } from '../picture.ts'
import { attrs, closure, fds, isSuperkey, keys, show, showFd, type Fd } from '../rules/fd.ts'
import { FORM, form, lossless, preserved, prime, project, sorted, synthesis, toBcnf } from '../rules/nf.ts'
import { judged, strangers, views as formViews, type Schema } from './forms.ts'
import { views as keyViews } from './keys.ts'
import { cases, chosen, fdsPanel, isAre, list, many, setOf, tablePanel } from './words.ts'

const MOST = 7
const inside = (a: string[], b: string[]) => a.every((x) => b.includes(x))
const read = (s: Schema): [string[], Fd[]] => [attrs(s.schema), fds(s.fds)]

/** What the reader calls the finished tables: "pid, pname, phone" is passenger. */
type Names = Record<string, string>
function synthesisRun(all: string[], fs: Fd[], names?: Names): Lesson {
  const n = db('3NF by synthesis')
  const { cover, groups, tables, key } = synthesis(all, fs)
  const made = groups.map((g) => sorted([...g.left, ...g.right], all))
  // A table goes when it lies in a larger one, or in the same one made earlier.
  const every = key ? [...made, key] : made
  const gone = (i: number) => every.some((o, k) => k !== i && inside(made[i], o) && (o.length > made[i].length || k < i))
  // A long cover is drawn with one line for each left side.
  const drawn = cover.length > MOST ? groups.map((g) => ({ left: g.left, right: g.right })) : cover
  const at = (o: { tables?: number; mark?: number; drop?: boolean; key?: boolean; cover?: boolean }): AnyPanel[] => [
    fdsPanel(all, o.cover ? drawn : fs, () => undefined, (i) => (o.cover && o.mark !== undefined && inside(drawn[i].left, groups[o.mark].left) && drawn[i].left.length === groups[o.mark].left.length ? 'now' : undefined)),
    tablePanel('t', ['left side', 'table', 'key'], [
      ...groups.map((g, i) => ({ id: `g${i}`, cells: i < (o.tables ?? 0) ? [show(g.left), show(made[i]), show(g.left)] : ['', '', ''], tone: o.drop && gone(i) ? ('gone' as const) : i === o.mark ? ('now' as const) : i < (o.tables ?? 0) ? ('done' as const) : undefined })),
      ...(key ? [{ id: 'k', cells: o.key ? ['no FD', show(key), show(key)] : ['', '', ''], tone: o.key ? ('now' as const) : undefined }] : []),
    ]),
  ]
  const long = show(all).length > 10
  const kept = cover.map(showFd)
  const spare = fs.flatMap((f) => f.right.filter((a) => !f.left.includes(a)).map((a) => showFd({ left: f.left, right: [a] }))).filter((x) => !kept.includes(x))
  const word = (f: Fd[]) => f.map(showFd).join('; ')
  n.step('Start with the dependencies', 'Synthesis builds tables from them. It never looks at the old table again.', at({}))
  n.step('1. A minimal cover', cover.length === fs.length && word(cover) === word(fs) ? 'The list is a minimal cover already: single right sides, nothing to spare.' : `Single right sides, no spare letter, no spare line. ${spare.length ? `${list(spare)} ${isAre(spare)} spare. ` : ''}What stays: ${drawn === cover ? word(cover) : `${cover.length} arrows, drawn by left side`}.`, at({ cover: true }), { result: many(cover.length, 'dependency', 'dependencies') })
  groups.forEach((g, i) => n.step(`2. The group of ${show(g.left)}`, `All that ${show(g.left)} gives directly goes into one table: ${show(made[i])}. ${show(g.left)} is its key.`, at({ cover: true, tables: i + 1, mark: i })))
  const out = made.filter((_, i) => gone(i))
  n.step(out.length ? `3. ${long ? many(out.length, 'table') : list(out.map(show))} ${isAre(out)} not needed` : '3. No table lies in another one', out.length ? `All columns of ${list(out.map(show))} stand together in another table.` : 'So all of them stay.', at({ cover: true, tables: groups.length, drop: true }))
  n.step(key ? `4. No table holds a key: add ${show(key)}` : '4. A key is inside', key ? `${keys(all, fs).length > 1 ? 'The keys are' : 'The only key is'} ${list(keys(all, fs).map(setOf))}. Without such a table the parts could not be joined safely.` : `${show(tables.find((t) => keys(all, fs).some((k) => inside(k, t)))!)} holds the key ${show(keys(all, fs).find((k) => tables.some((t) => inside(k, t)))!)}. Nothing has to be added.`, at({ cover: true, tables: groups.length, drop: true, key: true }), names || long ? { result: many(tables.length, 'table') } : { result: tables.map(show).join(' · ') })
  if (names) {
    const left = (t: string[]) => list(keys(t, project(t, fs)).map(setOf))
    n.step(`${tables.length} tables, each about one thing`, 'Read a row aloud: the key, and what it tells. These are the tables that the railway really uses.', [fdsPanel(all, drawn, () => undefined), tablePanel('t', ['name', 'columns', 'key'], tables.map((t, i) => ({ id: `n${i}`, cells: [Object.entries(names).find(([c]) => attrs(c).length === t.length && inside(attrs(c), t))?.[1] ?? '', show(t), left(t)], tone: 'done' as const })))], { result: many(tables.length, 'table') })
  }
  return n.done()
}

function splitRun(all: string[], fs: Fd[]): Lesson {
  const n = db('BCNF by splitting')
  const { splits, tables } = toBcnf(all, fs)
  if (splits.length > 6) throw new Error('This table falls into more parts than fit here.')
  type Node = PlanNode & { part: string[] }
  let nodes: Node[] = [{ id: 'n', label: show(all), part: all }]
  // A tree has no room for columns with long names: there the parts stand in a list, each under the one it was cut from.
  const long = show(all).length > 10
  const under = (id: string): Node[] => { const x = nodes.find((k) => k.id === id)!; return [x, ...(x.children ?? []).flatMap(under)] }
  const flat = show(all).length > 34
  const at = (now: string, end = false): AnyPanel[] => flat ? [
    tablePanel('p', ['part', 'columns', 'cut by'], under('n').map((x) => ({ id: x.id, cells: [x.id === 'n' ? 'all' : x.id.slice(1).replaceAll('l', '1').replaceAll('r', '2').split('').join('.'), x.label, x.note ?? ''], tone: x.id === now ? ('now' as const) : x.children ? ('gone' as const) : end ? ('done' as const) : undefined }))),
  ] : [
    { id: 'p', kind: 'plan', root: 'n', nodes: nodes.map(({ part: _, ...x }) => ({ ...x, tone: x.id === now ? ('now' as const) : end && !x.children ? ('done' as const) : x.children ? ('gone' as const) : undefined })) },
  ]
  n.step(long ? `One table with ${all.length} columns` : `One table: ${show(all)}`, `${long ? '' : `${fs.map(showFd).join('; ')}. `}${keys(all, fs).length > 1 ? 'Keys' : 'Key'}: ${list(keys(all, fs).map(setOf))}. Look for a dependency whose left side is not a superkey.`, at('n'))
  for (const s of splits) {
    const leaf = nodes.find((x) => !x.children && x.part.join() === s.part.join())!
    const by = showFd(s.by)
    nodes = nodes.map((x) => (x === leaf ? { ...x, note: by } : x))
    n.step(long ? `${show(s.by.left)} is not a superkey here` : `${by} breaks ${show(s.part)}`, `${long ? `${by}. ` : ''}${setOf(s.by.left)}⁺ = ${setOf(sorted(closure(s.by.left, fs).set, all))}. ${long ? 'That is not the whole part, so this arrow makes copies in it.' : `Inside ${show(s.part)}, ${show(s.by.left)} is not a superkey.`}`, at(leaf.id))
    nodes = [...nodes.map((x) => (x.id === leaf.id ? { ...x, children: [`${leaf.id}l`, `${leaf.id}r`] } : x)), { id: `${leaf.id}l`, label: show(s.left), part: s.left }, { id: `${leaf.id}r`, label: show(s.right), part: s.right }]
    n.step(long ? `Cut at ${show(s.by.left)}` : `Cut: ${show(s.left)} and ${show(s.right)}`, `One part takes ${show(s.by.left)} with all it gives. The other keeps ${show(s.by.left)} and the rest. They share ${show(s.by.left)}, a key of the first part: lossless.`, at(''))
  }
  const lost = fs.filter((f) => !preserved(f, tables, fs).ok)
  n.step(splits.length ? 'No part has a breaker left' : 'Nothing breaks it', `${splits.length ? 'Every cut was lossless, so the whole is.' : 'Every left side is a superkey. The table is in BCNF as it stands.'} ${lost.length ? `The price: ${list(lost.map(showFd))} ${isAre(lost)} lost.` : 'This time every dependency is preserved too.'}`, at('', true), { result: long ? many(tables.length, 'table') : tables.map(show).join(' · ') })
  return n.done()
}

/** The reader's own list, with up to 10 columns. */
function any(input: Record<string, string>): [string[], Fd[]] {
  const fs = fds(input.fds)
  const all = [...new Set([...fs.flatMap((f) => [...f.left, ...f.right]), ...attrs(input.more ?? '')])]
  if (!fs.length) throw new Error('Write at least one dependency, for example AB -> C or pid -> name.')
  if (fs.length > MOST || all.length > 10) throw new Error(`At most ${MOST} dependencies over 10 columns fit here.`)
  // Letters in their order; names in the order in which they were written.
  return [all.every((a) => /^[A-Z]\d*'?$/.test(a)) ? all.sort() : all, fs]
}
const lost = (all: string[], fs: Fd[]) => { const t = toBcnf(all, fs).tables; return fs.filter((f) => !preserved(f, t, fs).ok) }
type Want = 'keys3' | 'second' | 'price'
const WANT: Record<Want, (all: string[], fs: Fd[]) => boolean> = {
  keys3: (all, fs) => keys(all, fs).length >= 3,
  second: (all, fs) => form(all, fs) === 2,
  price: (all, fs) => lost(all, fs).length > 0,
}

/** One closure for each left side of the list. */
function closuresRun(all: string[], fs: Fd[]): Lesson {
  const n = db('The closure of every left side')
  const sides = fs.map((f) => f.left).filter((x, i, a) => a.findIndex((y) => y.length === x.length && inside(x, y)) === i)
  const reach = sides.map((x) => closure(x, fs))
  const full = (i: number) => reach[i].set.length === all.length
  const at = (k: number): AnyPanel[] => [
    fdsPanel(all, fs, (a) => (sides[k]?.includes(a) ? 'now' : k >= 0 && reach[k]?.set.includes(a) ? 'done' : undefined), (i) => (k >= 0 && reach[k]?.moves.some((m) => m.fd === i) ? 'seen' : undefined)),
    tablePanel('t', ['start', 'closure', 'superkey?'], sides.map((x, i) => ({ id: `s${i}`, cells: [show(x), ...(i <= k ? [full(i) ? 'all' : show(sorted(reach[i].set, all)), full(i) ? 'yes' : 'no'] : ['', ''])], tone: i === k ? ('now' as const) : i < k ? ('done' as const) : undefined }))),
  ]
  n.step('Start with each left side', 'A closure is everything that a set gives. The left sides are the only sets that can make something fire.', at(-1))
  sides.forEach((x, i) => n.step(`${setOf(x)}⁺`, reach[i].moves.length ? `${list(reach[i].moves.map((m) => showFd(fs[m.fd])))} fired. ${full(i) ? 'Everything is inside: a superkey.' : `${list(all.filter((a) => !reach[i].set.includes(a)))} never came in.`}`.slice(0, 258) : 'Nothing new fires.', at(i), { result: full(i) ? 'superkey' : 'no superkey' }))
  return n.done()
}

/** Keys, form, tables in 3NF, tables in BCNF: one line each, with the reason. */
function wholeRun(all: string[], fs: Fd[]): Lesson {
  const n = db('One table, worked through')
  const ks = keys(all, fs)
  const p = prime(all, fs)
  const low = form(all, fs)
  const vs = judged(all, fs)
  const weak = vs.find((v) => v.form === low)
  const three = synthesis(all, fs).tables
  const two = toBcnf(all, fs).tables
  const gone = lost(all, fs)
  const rest = all.filter((a) => !p.includes(a))
  const says: [string, string][] = [
    [ks.length > 1 ? `${ks.length} keys` : 'the key', ks.map(show).join('  |  ')], ['highest form', FORM[low]], ['3NF tables', three.map(show).join('  |  ')], ['BCNF tables', two.map(show).join('  |  ')], ['lost in BCNF', gone.length ? gone.map(showFd).join('; ') : 'nothing'],
  ]
  const at = (k: number): AnyPanel[] => [
    fdsPanel(all, fs, (a) => (k === 0 && ks[0].includes(a) ? 'now' : k >= 0 && p.includes(a) ? 'done' : undefined), (i) => (k === 1 && weak && low < 4 && inside(weak.left, fs[i].left) && fs[i].left.length === weak.left.length ? 'bad' : k === 4 && gone.includes(fs[i]) ? 'bad' : undefined)),
    tablePanel('t', ['question', 'answer'], says.map(([q, a], i) => ({ id: `q${i}`, cells: [q, i <= k ? a : ''], tone: i === k ? ('now' as const) : i < k ? ('done' as const) : undefined }))),
  ]
  const cut = (s: string) => (s.length > 258 ? `${s.slice(0, 255)}…` : s)
  n.step(`${all.length} columns, ${many(fs.length, 'dependency', 'dependencies')}`, 'Five questions, always in this order. Each answer needs the one before it.', at(-1))
  n.step(ks.length > 1 ? `${ks.length} candidate keys` : `The key: ${show(ks[0])}`, cut(`${ks.length > 1 ? 'Each of them' : 'It'} reaches every column with nothing to spare. ${rest.length ? `Non-prime: ${list(rest)}.` : 'So every column is prime.'}`), at(0), { result: many(ks.length, 'key') })
  const arrow = weak && showFd({ left: weak.left, right: [weak.right] })
  n.step(`Highest form: ${FORM[low]}`, cut(low === 4 || !weak ? 'Every left side is a superkey. No dependency can make a copy.' : low === 3 ? `${arrow}: ${show(weak.left)} is no superkey, but ${weak.right} is prime. 3NF allows it, BCNF does not.` : low === 2 ? `${arrow}: ${show(weak.left)} is no superkey and no part of a key, and ${weak.right} is non-prime.` : `${arrow}: ${show(weak.left)} is only a part of the key ${show(weak.partOf ?? [])}, and ${weak.right} is non-prime.`), at(1), { result: FORM[low] })
  n.step(`${many(three.length, 'table')} in 3NF`, 'One for each left side of a minimal cover, and a key inside one of them. Lossless, and every dependency is kept.', at(2), { result: many(three.length, 'table') })
  n.step(`${many(two.length, 'table')} in BCNF`, two.length > 1 ? 'Cut at each dependency that breaks BCNF, until none is left. Every cut is lossless.' : 'Nothing breaks BCNF, so nothing is cut.', at(3), { result: many(two.length, 'table') })
  n.step(gone.length ? 'BCNF has a price here' : 'BCNF costs nothing here', cut(gone.length ? `${list(gone.map(showFd))} ${isAre(gone)} not checked inside single tables any more. Stay in 3NF if that rule matters.` : 'All dependencies can still be checked inside single tables. Take the BCNF tables.'), at(4), { result: gone.length ? 'the designer chooses' : 'lossless and preserving' })
  return n.done()
}

export const views: Views = {
  /** The minimal cover, grouped by left sides. */
  synthesis: view<{ tables: Schema[]; names?: Names }>({
    problems: (d) => strangers(d.tables),
    controls: (d) => cases('table', 'Table', d.tables),
    make: (d, input) => synthesisRun(...read(chosen(d.tables, input.table)), d.names),
  }),
  /** One violating dependency cuts the table, again and again. */
  bcnf: view<{ tables: Schema[] }>({
    problems: (d) => strangers(d.tables),
    controls: (d) => cases('table', 'Table', d.tables),
    make: (d, input) => splitRun(...read(chosen(d.tables, input.table))),
  }),
  /** The reader's own table, worked through to the end: closures, keys, form and both ways to better tables. */
  normalise: view<{ tries: { name: string; fds: string }[]; goals: { ask: string; why: string; want: Want; fds: string }[] }>({
    problems: (d) => d.goals.filter((g) => !WANT[g.want]).map((g) => `there is no wish “${g.want}”`),
    controls: (d) => [
      { kind: 'lines', key: 'fds', label: 'Dependencies', tries: d.tries.map((t) => ({ name: t.name, lines: t.fds.split(';').map((s) => s.trim()) })), max: MOST },
      { kind: 'text', key: 'more', label: 'Columns that no line names', tries: [''], max: 24, empty: 'none' },
      { kind: 'choice', key: 'see', label: 'Look at', options: [['all', 'Everything'], ['closures', 'Closures'], ['keys', 'Keys'], ['form', 'Normal form'], ['3nf', '3NF tables'], ['bcnf', 'BCNF tables']] },
    ],
    goals: (d) => d.goals.map((g): Goal => ({ ask: g.ask, why: g.why, solution: { fds: g.fds.split(';').map((s) => s.trim()).join('\n'), more: '', see: 'all' }, met: (input) => { try { return WANT[g.want](...any(input)) } catch { return false } } })),
    make: (_, input) => {
      const [all, fs] = any(input)
      const schema = { name: 'R', schema: all.join(','), fds: fs.map((f) => `${f.left.join(',')} -> ${f.right.join(',')}`).join(';') }
      if (input.see === '3nf') return synthesisRun(all, fs)
      if (input.see === 'bcnf') return splitRun(all, fs)
      if (input.see === 'keys') return keyViews.all.make!({ tables: [schema] }, {})
      if (input.see === 'form') return formViews.ladder.make!({ tables: [schema] }, {})
      if (input.see === 'closures') return closuresRun(all, fs)
      return wholeRun(all, fs)
    },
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

/* A table is cut and joined again: false rows, the chase, dependencies that no part can check, and the three questions about a split. */
import type { Lesson } from '../../model.ts'
import { view, type Control, type Views } from '../../compiler/view.ts'
import { db, type AnyPanel, type Relation, type Tone } from '../picture.ts'
import { attrs, closure, fds, isSuperkey, keys, show, showFd, type Fd } from '../rules/fd.ts'
import { FORM, chase, form, preserved, project, sorted } from '../rules/nf.ts'
import { cut, holds, join, type Rows } from '../rules/rows.ts'
import { mine, own, strangers, type Schema } from './forms.ts'
import { cases, chosen, fdsPanel, isAre, list, many, relation, setOf, tablePanel, type Given } from './words.ts'

const inside = (a: string[], b: string[]) => a.every((x) => b.includes(x))
interface Split { name: string; schema: string; fds: string; parts: string[] }
const read = (s: Split): [string[], Fd[], string[][]] => [attrs(s.schema), fds(s.fds), s.parts.map(attrs)]
const wrong = (d: { splits: Split[] }) => d.splits.flatMap((s) => {
  const [all, , parts] = read(s)
  return [...strangers([s as Schema]), ...parts.flat().filter((a) => !all.includes(a)).map((a) => `${s.name}: ${a} is not in the schema`), ...(all.every((a) => parts.flat().includes(a)) ? [] : [`${s.name}: a column is in no part`])]
})
/** R1, R2, … with their columns as brackets over the attributes. */
const brackets = (parts: string[][], now = -1) => parts.map((p, i) => ({ id: `p${i}`, name: `R${i + 1}`, attrs: p, tone: i === now ? ('now' as const) : undefined }))
const R = (i: number, p: string[]) => `R${i + 1}(${show(p)})`

function chaseRun(all: string[], parts: string[][], fs: Fd[]): Lesson {
  const n = db('The chase')
  const { start, steps, row } = chase(all, parts, fs)
  const at = (t: string[][], rows: number[] = [], cols: string[] = [], left: string[] = [], win = -1): AnyPanel[] => [tablePanel('t', ['', ...all], t.map((r, i) => ({ id: `r${i}`, cells: [`R${i + 1}`, ...r], tone: i === win ? ('done' as const) : undefined, tones: [undefined, ...all.map((a): Tone | undefined => (rows.includes(i) ? (cols.includes(a) ? 'now' : left.includes(a) ? 'seen' : undefined) : undefined))] })))]
  n.step('One row for each part', `An a stands where the part has the column. Elsewhere stands a b with the number of the row: a value nobody knows yet.`, at(start), { result: `${parts.length} rows, ${all.length} columns` })
  steps.forEach((s, i) => {
    const f = fs[s.fd]
    const names = s.rows.map((r) => `R${r + 1}`)
    const [known, open] = [true, false].map((k) => s.cols.filter((a) => (s.table[s.rows[0]][all.indexOf(a)] === 'a') === k))
    const got = [...(known.length ? [`One of them has an a in ${list(known)}, so all get it.`] : []), ...(open.length ? [`Nobody has an a in ${list(open)}: all take the smallest b, ${s.table[s.rows[0]][all.indexOf(open[0])]}.`] : [])]
    n.step(`${showFd(f)}: ${list(names)} agree in ${show(f.left)}`, `So they must agree in ${list(s.cols)} too. ${got.join(' ')}`, at(s.table, s.rows, s.cols, f.left), i === steps.length - 1 && row >= 0 ? { result: `row R${row + 1}: all a` } : {})
  })
  const end = steps.at(-1)?.table ?? start
  n.step(row >= 0 ? `Row R${row + 1} is all a` : 'Nothing moves any more', row >= 0 ? 'The row that the join puts together is a row of the old table. The join invents nothing.' : 'No row became all a. Read the letters as values: this table is legal, and its parts join to a row that it does not have.', at(end, [], [], [], row), { result: row >= 0 ? 'lossless' : 'lossy' })
  return n.done()
}

function preservedRun(all: string[], fs: Fd[], parts: string[][]): Lesson {
  const n = db('Can every dependency still be checked?')
  const said: string[] = []
  const at = (k: number, set: string[] = [], now: string[] = [], part = -1): AnyPanel[] => [
    fdsPanel(all, fs, (a) => (now.includes(a) ? 'now' : set.includes(a) ? 'done' : undefined), (i) => (i === k ? 'now' : undefined), brackets(parts, part)),
    tablePanel('t', ['dependency', 'checked in'], fs.map((f, i) => ({ id: `f${i}`, cells: [showFd(f), said[i] ?? ''], tone: i === k ? ('now' as const) : said[i] === 'nowhere' ? ('bad' as const) : said[i] ? ('done' as const) : undefined }))),
  ]
  n.step(`${parts.length} parts, ${many(fs.length, 'dependency', 'dependencies')}`, `${parts.map((p, i) => R(i, p)).join(', ')}. A dependency is easy to check when one part holds all of its attributes.`, at(-1))
  const lost: string[] = []
  fs.forEach((f, i) => {
    const whole = parts.findIndex((p) => inside([...f.left, ...f.right], p))
    if (whole >= 0) { said[i] = `R${whole + 1}`; n.step(`${showFd(f)}: inside R${whole + 1}`, `R${whole + 1} holds all of its attributes. The database checks it there, without a join.`, at(i, f.left, f.right, whole)); return }
    const { ok, looks, set } = preserved(f, parts, fs)
    n.step(`${showFd(f)}: in no single part`, `Not lost yet. Start with ${list(f.left)} and let the parts add what they can see.`, at(i, f.left))
    looks.slice(0, 5).forEach((l) => n.step(`R${l.part + 1} sees ${show(l.sees)}`, `Within R${l.part + 1}, ${show(l.sees)} gives ${list(l.gives)}. The set is now ${setOf(sorted(l.set, all))}.`, at(i, l.set, l.gives, l.part)))
    said[i] = ok ? [...new Set(looks.map((l) => `R${l.part + 1}`))].join(' and ') : 'nowhere'
    if (!ok) lost.push(showFd(f))
    n.step(ok ? `${showFd(f)} is preserved` : `${showFd(f)} is lost`, ok ? 'The parts together still force it, though none of them shows it.' : `${looks.length ? 'No part adds anything more' : `No part can say anything about ${list(f.left)}`}. ${list(f.right.filter((a) => !set.includes(a)))} never came in. Only a join can check it now.`, at(i, set))
  })
  n.step(lost.length ? `${many(lost.length, 'dependency', 'dependencies')} lost` : 'All are preserved', lost.length ? `${list(lost)} would need a join at every insert.` : 'Every rule can be checked inside single tables.', at(-1), { result: lost.length ? 'not dependency preserving' : 'dependency preserving' })
  return n.done()
}

/** Lossless? Preserving? Which form? */
function lampsRun(all: string[], fs: Fd[], parts: string[][], names: string[]): Lesson {
  const n = db('Three questions about one split')
  const { row } = chase(all, parts, fs)
  const lost = fs.filter((f) => !preserved(f, parts, fs).ok)
  const forms = parts.map((p) => form(p, project(p, fs)))
  const low = Math.min(...forms) as 1 | 2 | 3 | 4
  const says = [row >= 0 ? 'yes' : 'no', lost.length ? 'no' : 'yes', low === 4 ? 'yes' : `no, ${FORM[low]}`]
  const at = (k: number): AnyPanel[] => [
    fdsPanel(all, fs, () => undefined, (i) => (k === 1 && lost.includes(fs[i]) ? 'bad' : undefined), brackets(parts)),
    tablePanel('t', ['question', 'answer'], ['Lossless?', 'All FDs preserved?', 'All parts in BCNF?'].map((q, i) => ({ id: `q${i}`, cells: [q, i <= k ? says[i] : ''], tone: i > k ? undefined : i === k ? ('now' as const) : says[i] === 'yes' ? ('done' as const) : ('bad' as const) }))),
  ]
  n.step(names.join(' and ').length > 60 ? `Cut into ${parts.length} parts` : names.join(' and '), 'Three questions that have nothing to do with each other. Ask them one by one.', at(-1))
  const [a, b] = parts
  const common = a.filter((x) => b?.includes(x))
  const two = parts.length === 2
  n.step(row >= 0 ? 'Lossless: yes' : 'Lossless: no', two ? (common.length ? `They share ${list(common)}, and ${setOf(common)}⁺ = ${setOf(sorted(closure(common, fs).set, all))}. ${row >= 0 ? `So it is a key of ${isSuperkey(common, a, project(a, fs)) ? 'R1' : 'R2'}.` : 'That covers neither part.'}` : 'They share no column. Every row meets every row.') : `The chase ${row >= 0 ? `makes row R${row + 1} all a` : 'ends without a row that is all a'}.`, at(0))
  n.step(lost.length ? 'Preserved: not all' : 'Preserved: all', lost.length ? `${list(lost.map(showFd))} ${isAre(lost)} in no part, and what the parts see does not give ${lost.length > 1 ? 'them' : 'it'} back.` : 'Every dependency can be checked inside single parts.', at(1))
  const worst = forms.indexOf(low)
  const f = project(parts[worst], fs).find((x) => !isSuperkey(x.left, parts[worst], fs))
  n.step(low === 4 ? 'BCNF: yes' : 'BCNF: no', low === 4 ? `Look at what each part sees. ${parts.map((p, i) => { const v = project(p, fs); return `R${i + 1}: ${v.length ? v.map((f) => showFd({ left: sorted(f.left, all), right: sorted(f.right, all) })).join('; ') : 'nothing'}` }).join('. ')}. All left sides are keys.`.slice(0, 258) : `R${worst + 1} still sees ${showFd(f!)}, and ${show(f!.left)} is not a key of it. Its ${keys(parts[worst], project(parts[worst], fs)).length > 1 ? 'keys are' : 'key is'} ${list(keys(parts[worst], project(parts[worst], fs)).map(setOf))}.`, at(2))
  n.step('Three separate answers', 'One yes never brings another one with it. Only a lossless split may be used at all.', at(3), { result: `${row >= 0 ? 'lossless' : 'lossy'} · ${lost.length ? 'not preserving' : 'preserving'} · ${FORM[low]}` })
  return n.done()
}

export const views: Views = {
  /** Cut into columns, join again: do new rows appear? */
  rejoin: view<{ cases: { name: string; table: Given; parts: { name: string; cols: string[]; key?: string[] }[]; why?: string }[] }>({
    controls: (d) => cases('case', 'The split', d.cases),
    make: (d, input) => {
      const c = chosen(d.cases, input.case)
      const t = c.table
      const parts = c.parts.map((p) => ({ ...p, ...cut(t, p.cols) }))
      const n = db('Cut and join again')
      const pieces = (now: boolean) => parts.map((p, i) => relation(`p${i}`, p, { row: (r) => (now ? { tone: 'now', from: p.of[r].map((o) => `t.r${o}`) } : undefined) }))
      n.step('The table before the cut', `${many(t.rows.length, 'row')}. Remember them: at the end we count again.`, [{ id: 'x', kind: 'relations', tables: [relation('t', t)] }], { result: many(t.rows.length, 'row') })
      n.step(`Cut into ${list(parts.map((p) => p.name))}`, 'Each part keeps its columns. A row that comes twice is written once.', [{ id: 'x', kind: 'relations', tables: [relation('t', t), ...pieces(true)] }])
      let acc: Rows = parts[0]
      let from = 'p0'
      const made: Relation[] = []
      parts.slice(1).forEach((p, k) => {
        const common = acc.cols.filter((a) => p.cols.includes(a))
        const j = join(acc, p)
        const cols = t.cols.filter((a) => j.cols.includes(a))
        const rows = j.rows.map((r) => cols.map((a) => r[j.cols.indexOf(a)]))
        const whole = cols.length === t.cols.length
        const real = rows.map((_, i) => !whole || holds(t, { cols, rows }, i))
        const extra = real.filter((x) => !x).length
        const id = `j${k}`
        const given: Given = { name: k === parts.length - 2 ? 'joined' : `${parts.slice(0, k + 2).map((x) => x.name).join(' and ')} joined`, cols, rows }
        const back = from
        const stage = (result: Relation): AnyPanel[] => [{ id: 'x', kind: 'relations', tables: [relation('t', t), ...pieces(false), ...made, result] }]
        n.step(common.length ? `Join on ${list(common)}` : 'No common column', common.length ? `Rows with the same ${list(common)} meet, each with each.` : 'Nothing says which rows belong together, so every row meets every row.', stage(relation(id, given, { row: (i) => ({ tone: 'now', from: [`${back}.r${j.of[i][0]}`, `p${k + 1}.r${j.of[i][1]}`] }) })), { result: many(rows.length, 'row') })
        const judged = relation(id, given, { row: (i) => ({ tone: real[i] ? 'done' : 'bad' }) })
        if (whole) n.step(extra ? `${many(extra, 'row')} nobody wrote` : 'Exactly the old rows', extra ? `More rows, and less knowledge: you cannot tell any more which rows were true.${k < parts.length - 2 ? ' But one part is still waiting.' : ''}` : (c.why ?? `No row is new. ${common.length ? `In one part ${list(common)} ${isAre(common)} a key, so each row finds one partner.` : ''}`), stage(judged), { result: extra ? `${k < parts.length - 2 ? 'so far' : 'lossy:'} ${rows.length} rows from ${t.rows.length}` : 'lossless' })
        made.push(relation(id, given))
        acc = { cols, rows }
        from = id
      })
      return n.done()
    },
  }),
  /** A tableau of a's and b's; dependencies equate symbols until a row is all a. */
  chase: view<{ splits: Split[] }>({
    problems: wrong,
    controls: (d) => cases('split', 'The split', d.splits),
    make: (d, input) => { const [all, fs, parts] = read(chosen(d.splits, input.split)); return chaseRun(all, parts, fs) },
  }),
  /** What the parts can still say about each dependency. */
  preserved: view<{ splits: Split[] }>({
    problems: wrong,
    controls: (d) => cases('split', 'The split', d.splits),
    make: (d, input) => { const [all, fs, parts] = read(chosen(d.splits, input.split)); return preservedRun(all, fs, parts) },
  }),
  lamps: view<{ splits: Split[] }>({
    problems: wrong,
    controls: (d) => cases('split', 'The split', d.splits),
    make: (d, input) => { const [all, fs, parts] = read(chosen(d.splits, input.split)); return lampsRun(all, fs, parts, parts.map((p, i) => R(i, p))) },
  }),
  /** The reader's own split, under any of the three questions. */
  splitLab: view<{ tries: Schema[]; parts: string[] }>({
    controls: (d) => [own(d.tries, 5), { kind: 'text', key: 'parts', label: 'Parts', tries: d.parts, max: 24 }, { kind: 'choice', key: 'ask', label: 'Look at', options: [['all', 'All three'], ['chase', 'The chase'], ['keep', 'Dependencies']] } as Control],
    make: (_, input) => {
      const parts = (input.parts ?? '').split(/[;,/ ]+/).filter(Boolean).map((p) => attrs(p))
      if (parts.length < 2 || parts.length > 4) throw new Error('Write 2 to 4 parts with spaces between them, for example AB BC.')
      const [all, fs] = mine({ ...input, more: '' }, 5)
      const every = [...new Set([...all, ...parts.flat()])].sort()
      if (every.length > 7) throw new Error('At most 7 attributes fit here.')
      const out = every.filter((a) => !parts.flat().includes(a))
      if (out.length) throw new Error(`${list(out)} ${isAre(out)} in no part. A decomposition keeps every attribute.`)
      return input.ask === 'chase' ? chaseRun(every, parts, fs) : input.ask === 'keep' ? preservedRun(every, fs, parts) : lampsRun(every, fs, parts, parts.map((p, i) => R(i, p)))
    },
  }),
}

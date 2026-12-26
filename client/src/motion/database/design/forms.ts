/* Which normal form is a table in? A cell with a list, a part of a key that gives something, the two gates, the ladder. */
import type { Lesson } from '../../model.ts'
import { view, type Control, type Views } from '../../compiler/view.ts'
import { db, type AnyPanel, type Relation, type Tone, type Value } from '../picture.ts'
import { attrs, closure, fd, fds, keys, show, showFd, type Fd } from '../rules/fd.ts'
import { FORM, form, judgeAll, partial, prime, sorted, type Form, type Verdict } from '../rules/nf.ts'
import { groups } from '../rules/rows.ts'
import { cases, chosen, fdsPanel, isAre, list, many, relation, setOf, tablePanel, type Given } from './words.ts'

export interface Schema { name: string; schema: string; fds: string }
const read = (s: Schema): [string[], Fd[]] => [attrs(s.schema), fds(s.fds)]
export const strangers = (tables: Schema[]) => tables.flatMap((t) => { const [all, fs] = read(t); return fs.flatMap((f) => [...f.left, ...f.right]).filter((a) => !all.includes(a)).map((a) => `${t.name}: ${a} is not in the schema`) })
const same = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x))
const keyGroups = (ks: string[][]) => ks.slice(0, 3).map((k, i) => ({ id: `k${i}`, name: `key ${show(k)}`, attrs: k }))
export const own = (tries: Schema[], max = 6): Control => ({ kind: 'lines', key: 'fds', label: 'Dependencies', tries: tries.map((t) => ({ name: t.name, lines: t.fds.split(';').map((s) => s.trim()) })), max })
/** The table that the reader's own dependencies speak about, with attributes that none of them names. */
export function mine(input: Record<string, string>, most = 6): [string[], Fd[]] {
  const fs = fds(input.fds)
  const all = [...new Set([...fs.flatMap((f) => [...f.left, ...f.right]), ...attrs(input.more ?? '')])].sort()
  if (!fs.length) throw new Error('Write at least one dependency, for example AB -> C.')
  if (fs.length > most || all.length > 7) throw new Error(`At most ${most} dependencies over 7 attributes fit here.`)
  return [all, fs]
}
/** Every given dependency with one right side; when a partial one hides behind them, it comes too. */
export function judged(all: string[], fs: Fd[]): Verdict[] {
  const seen = judgeAll(all, fs)
  const out = seen.filter((v, i) => seen.findIndex((o) => o.right === v.right && same(o.left, v.left)) === i)
  const p = partial(all, fs)
  if (p && !out.some((v) => v.form === 1)) out.push({ left: p.part, right: p.gives[0], superkey: false, prime: false, partOf: p.key, form: 1 })
  return out
}
const arrow = (v: Verdict) => showFd({ left: v.left, right: [v.right] })
/** The same verdicts with the right sides together: A → B and A → C, both on one rung, as A → BC. */
function together(vs: Verdict[]) {
  const out: { left: string[]; right: string[]; form: Form; v: Verdict }[] = []
  for (const v of vs) {
    const o = out.find((x) => x.form === v.form && same(x.left, v.left))
    if (o) o.right.push(v.right)
    else out.push({ left: v.left, right: [v.right], form: v.form, v })
  }
  return out
}

function ladderRun(tables: { name?: string; all: string[]; fs: Fd[] }[], title: string): Lesson {
  const n = db(title)
  const RUNGS: Form[] = [4, 3, 2, 1]
  const put = tables.map(() => ({} as Record<number, string[]>))
  const heads = tables.length > 1 ? tables.map((t) => t.name ?? show(t.all)) : ['stopped here']
  const at = (now?: Form, end?: Form[], t = 0): AnyPanel[] => [
    ...(tables.length === 1 ? [fdsPanel(tables[0].all, tables[0].fs, (a) => (prime(tables[0].all, tables[0].fs).includes(a) ? 'done' : undefined), undefined, keyGroups(keys(tables[0].all, tables[0].fs)))] : []),
    tablePanel('t', ['rung', ...heads], RUNGS.map((f) => ({ id: `r${f}`, cells: [FORM[f], ...put.map((p) => (p[f] ?? []).join(', '))], tones: [end ? (end.includes(f) ? ('now' as const) : undefined) : undefined, ...put.map((_, i) => (now === f && i === t ? ('now' as const) : end?.[i] === f ? ('now' as const) : undefined))] }))),
  ]
  const ends = tables.map(({ all, fs }) => form(all, fs))
  tables.forEach(({ all, fs, name }, t) => {
    const ks = keys(all, fs)
    const who = tables.length > 1 ? `${name ?? show(all)}: ` : ''
    n.step(`${who ? `${who}${ks.length > 1 ? 'keys' : 'key'}` : ks.length > 1 ? 'Keys' : 'Key'} ${list(ks.map(setOf))}`, `First all keys. Prime: ${list(prime(all, fs))}. Now each dependency climbs until something stops it.`, at(undefined, undefined, t))
    together(judged(all, fs)).forEach((g) => {
      ;(put[t][g.form] ??= []).push(showFd({ left: g.left, right: g.right }))
      const why = { 4: `${show(g.left)} is a superkey. Nothing stops it.`, 3: `${show(g.left)} is no superkey, but ${list(g.right)} ${isAre(g.right)} prime. It stops at 3NF.`, 2: `${show(g.left)} is no superkey, ${list(g.right)} ${isAre(g.right)} non-prime, and ${show(g.left)} is not a part of a key. It stops at 2NF.`, 1: `${show(g.left)} is only a part of the key ${setOf(g.v.partOf ?? [])}, and ${list(g.right)} ${isAre(g.right)} non-prime. It stops at 1NF.` }[g.form]
      n.step(`${who}${showFd({ left: g.left, right: g.right })}`, why, at(g.form, undefined, t))
    })
  })
  n.step(tables.length > 1 ? 'The lowest rung of each table' : `The lowest rung: ${FORM[ends[0]]}`, tables.length > 1 ? 'A database is in a form when all its tables are. Compare the lowest rungs.' : 'One dependency is enough to hold the whole table down.', at(undefined, ends), { result: tables.length > 1 ? tables.map((t, i) => `${t.name}: ${FORM[ends[i]]}`).join(' · ') : FORM[ends[0]] })
  return n.done()
}

export const views: Views = {
  /** A cell with a list is opened into rows; then the key has to grow. */
  atomic: view<{ table: { name: string; cols: string[]; key: string[]; rows: (Value | Value[])[][] }; col: string; key: string[]; ask: string; depends: string }>({
    make: (d) => {
      const t = d.table
      const c = t.cols.indexOf(d.col)
      const flat = t.rows.flatMap((r, i) => [r[c]].flat().map((v) => ({ of: i, cells: r.map((x, k) => (k === c ? v : x)) as Value[] })))
      const before: Given = { ...t, rows: t.rows.map((r) => r.map((x) => (Array.isArray(x) ? x.join(', ') : x))) }
      const after = { name: t.name, cols: t.cols, rows: flat.map((r) => r.cells) }
      const lists = (i: number) => Array.isArray(t.rows[i][c])
      const n = db('One value in each cell')
      // The rows with lists have names of their own, so that the new ones come out of them.
      const old = (r: Relation): Relation => ({ ...r, rows: r.rows.map((x, i) => ({ ...x, id: `o${i}` })) })
      const one = (tone: Tone): AnyPanel[] => [{ id: 't', kind: 'relations', tables: [old(relation('t', before, { cell: (i, k) => (k === d.col && lists(i) ? tone : undefined) }))] }]
      const two = (key: string[], tone: (i: number, k: string) => Tone | undefined, from = false): AnyPanel[] => [{ id: 't', kind: 'relations', tables: [relation('t', { ...after, key }, { cell: tone, row: (i) => (from ? { from: `t.o${flat[i].of}` } : undefined) })] }]
      n.step('A cell with a list', `The key is ${show(t.key)}, one row for each. In ${d.col} some cells hold several values.`, one('now'))
      n.step(d.ask, 'The database compares whole cells. It would have to cut a text into pieces first, and it cannot use an index for that.', one('bad'), { result: 'not in 1NF' })
      n.step('One row for each value', 'The row is written once for every value of its list. Now every cell holds exactly one value.', two([], (_, k) => (k === d.col ? 'now' : undefined), true), { result: `1NF, ${many(flat.length, 'row')}` })
      const twice = (i: number) => flat.some((r, k) => k !== i && t.key.every((x) => r.cells[t.cols.indexOf(x)] === flat[i].cells[t.cols.indexOf(x)]))
      n.step(`${show(t.key)} is not a key any more`, `The same ${show(t.key)} stands in several rows. Only together with ${d.col} does it name one row.`, two(d.key, (i, k) => (t.key.includes(k) && twice(i) ? 'bad' : k === d.col ? 'seen' : undefined)), { result: `key: ${show(d.key)}` })
      const f = fd(d.depends)
      const again = (i: number) => flat.findIndex((r) => f.left.every((x) => r.cells[t.cols.indexOf(x)] === flat[i].cells[t.cols.indexOf(x)])) < i
      n.step(`${list(f.right)} ${isAre(f.right)} copied`, `${showFd(f)} hangs on a part of the new key. First normal form is reached, and the next problem is in sight.`, two(d.key, (i, k) => (f.right.includes(k) ? (again(i) ? 'bad' : 'done') : f.left.includes(k) ? 'seen' : undefined)), { result: '1NF, not 2NF' })
      return n.done()
    },
  }),
  /** Break each key: does a part of it give something alone? */
  partial: view<{ tables: Schema[] }>({
    problems: (d) => strangers(d.tables),
    controls: (d) => cases('table', 'Table', d.tables),
    make: (d, input) => {
      const [all, fs] = read(chosen(d.tables, input.table))
      const ks = keys(all, fs)
      const p = prime(all, fs)
      const n = db('Is the table in 2NF?')
      const not = all.filter((a) => !p.includes(a))
      const at = (part: string[] = [], gives: string[] = [], good: string[] = []): AnyPanel[] => [fdsPanel(all, fs, (a) => (part.includes(a) ? 'now' : gives.includes(a) ? 'bad' : good.includes(a) ? 'seen' : undefined), (i) => (part.length && fs[i].left.every((a) => [...part, ...gives, ...good].includes(a)) ? 'now' : undefined), keyGroups(ks))]
      n.step(`${ks.length > 1 ? 'Keys' : 'Key'}: ${list(ks.map(setOf))}`, not.length ? `${list(not)} ${isAre(not)} non-prime. ${not.length > 1 ? 'Each of them' : 'It'} must hang on a whole key, never on a part of one.` : 'Every attribute is prime. 2NF asks only about non-prime attributes, so there is nothing to test.', at(), not.length ? {} : { result: 'in 2NF' })
      if (!not.length) return n.done()
      const parts: { key: string[]; part: string[] }[] = []
      ks.forEach((key) => key.forEach((a) => { const part = key.filter((x) => x !== a); if (part.length && !parts.some((q) => same(q.part, part))) parts.push({ key, part }) }))
      const bad: string[] = []
      parts.slice(0, 8).forEach(({ key, part }) => {
        const set = sorted(closure(part, fs).set, all).filter((a) => !part.includes(a))
        const gives = set.filter((a) => !p.includes(a))
        if (gives.length) bad.push(`${show(part)} → ${show(gives)}`)
        n.step(`Only ${show(part)}, a part of ${setOf(key)}`, gives.length ? `${setOf(part)}⁺ = ${setOf(sorted([...part, ...set], all))}. ${list(gives)} ${isAre(gives)} non-prime and ${gives.length > 1 ? 'need' : 'needs'} only a part of the key.` : set.length ? `It gives ${list(set)}, and that is prime. 2NF allows it.` : 'Alone it gives nothing more. That is fine.', at(part, gives, set.filter((a) => p.includes(a))), gives.length ? { result: 'partial dependency' } : {})
      })
      if (!parts.length) n.step(ks.length > 1 ? 'Every key is a single attribute' : 'The key is a single attribute', 'It has no parts, so nothing can hang on a part. Such a table is always in 2NF.', at())
      n.step(bad.length ? 'Not in 2NF' : 'In 2NF', bad.length ? `${list(bad)}: one partial dependency is enough to fail.` : 'No part of a key gives a non-prime attribute.', at(), { result: bad.length ? 'not in 2NF' : 'in 2NF' })
      return n.done()
    },
  }),
  /** Each dependency walks up to two gates: superkey on the left? prime on the right? BCNF has only the first one. */
  gates: view<{ tables: Schema[]; forms?: ('3NF' | 'BCNF')[] }>({
    problems: (d) => [...strangers(d.tables), ...d.tables.filter((t) => together(judgeAll(...read(t))).length > 7).map((t) => `${t.name}: at most 7 dependencies`)],
    controls: (d) => [...cases('table', 'Table', d.tables), ...(d.forms && d.forms.length > 1 ? [{ kind: 'choice', key: 'form', label: 'Test for', options: d.forms.map((f): [string, string] => [f, f]) } as Control] : [])],
    make: (d, input) => {
      const [all, fs] = read(chosen(d.tables, input.table))
      const strict = (input.form ?? d.forms?.[0] ?? '3NF') === 'BCNF'
      const name = strict ? 'BCNF' : '3NF'
      const ks = keys(all, fs)
      const p = prime(all, fs)
      const vs = together(judgeAll(all, fs))
      const n = db(`Is the table in ${name}?`)
      const pass = (v: { form: Form }) => (strict ? v.form === 4 : v.form >= 3)
      const at = (k: number, gate = 2): AnyPanel[] => [
        fdsPanel(all, fs, (a) => (vs[k]?.left.includes(a) ? 'now' : vs[k]?.right.includes(a) ? 'seen' : k < 0 && p.includes(a) ? 'done' : undefined), undefined, keyGroups(ks)),
        tablePanel('t', ['dependency', 'left a superkey?', ...(strict ? [] : ['right prime?'])], vs.map((v, i) => ({ id: `v${i}`, cells: [showFd({ left: v.left, right: v.right }), i <= k ? (v.v.superkey ? 'yes' : 'no') : '', ...(strict ? [] : [(i < k || (i === k && gate > 1)) && !v.v.superkey ? (v.form === 3 ? 'yes' : 'no') : ''])], tone: i > k ? undefined : i === k ? (gate > 1 && !pass(v) ? 'bad' : 'now') : pass(v) ? 'done' : 'bad' }))),
      ]
      n.step(`${ks.length > 1 ? 'Keys' : 'Key'}: ${list(ks.map(setOf))}`, `${strict ? 'BCNF has a single gate: the left side must be a superkey' : `Prime: ${list(p)}. A dependency needs only one of the two gates`}.`, at(-1))
      vs.forEach((v, i) => {
        const x = show(v.left)
        const reach = `${setOf(v.left)}⁺ ${v.v.superkey ? 'is the whole table' : `= ${setOf(sorted(closure(v.left, fs).set, all))}`}`
        n.step(`${showFd({ left: v.left, right: v.right })} ${pass(v) ? 'passes' : 'is stopped'}`, v.v.superkey ? `${reach}: ${x} is a superkey. The first gate is open.` : strict ? `${reach}: ${x} is no superkey. There is no second gate in BCNF.` : v.form === 3 ? `${reach}, no superkey. But ${list(v.right)} ${isAre(v.right)} prime: the second gate is open.` : `${reach}, no superkey. ${list(v.right)} ${isAre(v.right)} non-prime. Both gates are closed.`, at(i))
      })
      const bad = vs.filter((v) => !pass(v))
      n.step(bad.length ? `Not in ${name}` : `In ${name}`, bad.length ? `${many(bad.length, 'dependency', 'dependencies')} stopped. One would be enough.` : 'Every dependency found an open gate.', at(vs.length), { result: bad.length ? `not in ${name}` : `in ${name}` })
      return n.done()
    },
  }),
  /** Cover a cell: can the rest of the table tell what stands there? */
  hidden: view<{ tables: { name: string; table: Given; fds: string }[] }>({
    controls: (d) => cases('table', 'Table', d.tables),
    make: (d, input) => {
      const c = chosen(d.tables, input.table)
      const t = c.table
      const fs = fds(c.fds)
      const n = db('Which cells can be worked out?')
      const found: [number, string][] = []
      const at = (now: (i: number, k: string) => Tone | undefined = () => undefined, cover?: [number, string]): AnyPanel[] => [{ id: 't', kind: 'relations', tables: [relation('t', { ...t, rows: t.rows.map((r, i) => r.map((v, k) => (cover && cover[0] === i && cover[1] === t.cols[k] ? '?' : v))) }, { cell: (i, k) => now(i, k) ?? (found.some(([a, b]) => a === i && b === k) ? 'bad' : undefined) })] }]
      n.step('Cover one cell with your hand', 'If the other rows and a dependency tell you what is under it, the cell says nothing new. It is redundant.', at())
      for (const f of fs) {
        const g = groups(t, f.left).filter((x) => x.length > 1)
        if (!g.length) { n.step(`${showFd(f)}: no two rows agree`, `Every value of ${show(f.left)} stands once. No other row can tell what a covered cell holds.`, at((_, k) => (f.left.includes(k) ? 'done' : undefined))); continue }
        const [a, b] = g[0]
        const col = f.right[0]
        n.step(`${showFd(f)}: rows ${a + 1} and ${b + 1} agree`, `Both have ${f.left.map((x) => t.rows[a][t.cols.indexOf(x)]).join(', ')}. So the covered ${col} must be ${t.rows[a][t.cols.indexOf(col)]}, as in row ${a + 1}.`, at((i, k) => (i === b && k === col ? 'now' : (i === a || i === b) && f.left.includes(k) ? 'seen' : i === a && k === col ? 'seen' : undefined), [b, col]))
        g.forEach((rows) => rows.slice(1).forEach((i) => f.right.forEach((k) => found.push([i, k]))))
      }
      n.step(found.length ? `${many(found.length, 'cell')} can be worked out` : 'Not one cell can be worked out', found.length ? `${found.length > 1 ? 'They repeat' : 'It repeats'} what another row says. A dependency whose left side is not a key makes such copies.` : 'Each left side is a key, and a key stands in one row only. No dependency can make a copy here.', at(), { result: found.length ? `${many(found.length, 'redundant cell')}` : 'no redundancy from FDs' })
      return n.done()
    },
  }),
  /** Every dependency climbs a ladder; the lowest rung is the answer. */
  ladder: view<{ tables: Schema[] }>({
    problems: (d) => strangers(d.tables),
    controls: (d) => cases('table', 'Table', d.tables),
    make: (d, input) => { const [all, fs] = read(chosen(d.tables, input.table)); return ladderRun([{ all, fs }], 'The highest normal form') },
  }),
  /** The same ladder for the tables of an old and a new design. */
  compare: view<{ tables: Schema[] }>({
    problems: (d) => strangers(d.tables),
    make: (d) => ladderRun(d.tables.map((t) => { const [all, fs] = read(t); return { name: t.name, all, fs } }), 'Before and after the split'),
  }),
  ladderLab: view<{ tries: Schema[]; alone?: string[] }>({
    controls: (d) => [own(d.tries), { kind: 'text', key: 'more', label: 'Attributes on no side', tries: d.alone ?? ['', 'H'], max: 4, empty: 'none' }],
    make: (_, input) => { const [all, fs] = mine(input); return ladderRun([{ all, fs }], 'The highest normal form') },
  }),
  /** One example for each ring of the nested forms. */
  rings: view<{ items: (Schema & { why?: string })[] }>({
    problems: (d) => strangers(d.items),
    make: (d) => {
      const n = db('Forms inside forms')
      const top = d.items.map((s) => form(...read(s)))
      const at = (k: number): AnyPanel[] => [tablePanel('t', ['table', '2NF', '3NF', 'BCNF'], d.items.map((s, i) => ({ id: `s${i}`, cells: [s.name, ...[2, 3, 4].map((f) => (i <= k ? (top[i] >= f ? 'yes' : 'no') : ''))], tone: i === k ? ('now' as const) : i < k ? ('done' as const) : undefined })))]
      n.step('Each form asks for more', 'Whoever is in BCNF is in 3NF, and whoever is in 3NF is in 2NF. Never the other way round.', at(-1))
      d.items.forEach((s, i) => {
        const [all, fs] = read(s)
        const low = judged(all, fs).find((v) => v.form === top[i])
        n.step(`${s.name}: ${FORM[top[i]]}`, s.why ?? (top[i] === 4 || !low ? `${fs.length ? list(fs.map(showFd)) : 'No dependency'}: every left side is a superkey.` : `${keys(all, fs).length > 1 ? 'Keys' : 'Key'} ${list(keys(all, fs).map(setOf))}. ${arrow(low)} holds it at ${FORM[top[i]]}.`), at(i), { result: FORM[top[i]] })
      })
      n.step('Read the columns', 'A “yes” never stands to the right of a “no”. That is what “stricter” means.', at(d.items.length))
      return n.done()
    },
  }),
  /** Name the form of several tables. */
  which: view<{ ask: string; tables: Schema[] }>({
    problems: (d) => strangers(d.tables),
    task: (d) => {
      const right = d.tables.map((t) => FORM[form(...read(t))])
      return {
        ask: d.ask, lines: d.tables.map((t) => `${t.name}(${show(attrs(t.schema))}): ${fds(t.fds).map(showFd).join(', ')}`), clue: 'First the keys. Then ask each dependency: superkey on the left? prime on the right? a part of a key on the left?',
        gaps: d.tables.map((t, i) => ({ key: `t${i}`, label: t.name, options: ['1NF', '2NF', '3NF', 'BCNF'] })),
        answer: Object.fromEntries(right.map((r, i) => [`t${i}`, r])),
        check: (g) => {
          const i = right.findIndex((r, k) => g[`t${k}`] !== r)
          if (i < 0) return { ok: true, say: 'Yes. In each table the weakest dependency decides.' }
          const [all, fs] = read(d.tables[i])
          return { ok: false, say: `Look at ${d.tables[i].name} again: its ${keys(all, fs).length > 1 ? 'keys are' : 'key is'} ${list(keys(all, fs).map(setOf))}.`, show: ladderRun([{ all, fs }], 'The highest normal form') }
        },
      }
    },
  }),
}

/* Pictures of one idea each: ∀ against ¬∃¬, “if … then”, counting inside a formula, letters that tie tables, queries that never end. */
import { count, list, load, sheet, type Tables } from '../algebra/tables.ts'
import { view, type Control } from '../../compiler/view.ts'
import { db, type AnyPanel, type Column, type Relation, type Tone, type Value } from '../picture.ts'
import { parse as algebra, run, show as showAlgebra } from '../rules/algebra.ts'
import { answer, parse, show, test, termText, wild, world, type Formula, type Query, type Term } from '../rules/calculus.ts'
import { bind, parts, values } from './walk.ts'

const said = (v: Value) => (v === null ? 'NULL' : String(v))
const key = (rows: Value[][]) => JSON.stringify(rows.map((r) => JSON.stringify(r)).sort())
/** Reads a formula that stands alone, about the free variables given. */
const formula = (s: string, v = 't'): Formula => parse(`{ ${v} | ${s} }`).f
const pick = (d: { ask: { name: string }[]; label?: string }): Control[] => (d.ask.length > 1 ? [{ kind: 'choice', key: 'ask', label: d.label ?? 'Case', options: d.ask.map((a, i): [string, string] => [String(i), a.name]) }] : [])

interface Lines { say: [title: string, why: string]; algebra: string; tuple: string; domain: string; sql: string }

/** The way of a domain query without ∀, ¬ and ∨: its rows of tables, and what is left. */
function atoms(q: Query) {
  const all: Formula[] = []
  const go = (f: Formula) => { if (f.op === '∧') { go(f.a); go(f.b) } else if (f.op === '∃') go(f.a); else all.push(f) }
  go(q.f)
  return { rows: all.filter((f): f is Extract<Formula, { op: '⟨⟩' }> => f.op === '⟨⟩'), rest: all.filter((f) => f.op !== '⟨⟩') }
}
const letter = (t: Term) => ('col' in t ? t.col : undefined)

export const pictures = {
  /** “All pass” and “nobody fails” read the same rows and stop at the same one. */
  all: view<{ ask: { name: string; tables: Tables; table: string; test: string; end?: string }[]; label?: string }>({
    controls: pick,
    make: (d, input) => {
      const a = d.ask[Number(input.ask ?? 0)]
      const { db: base, marks } = load(a.tables)
      const rel = base[a.table]
      const f = formula(`t ∈ ${a.table} ∧ ${a.test}`)
      const p = parts(f).slice(1).reduce<Formula | undefined>((x, y) => (x ? { op: '∧', a: x, b: y } : y), undefined)!
      const w = world(base, { lang: 'tuple', head: ['t'], f })
      const P = show(p)
      const fit = rel.rows.map((r) => test(p, bind('t', rel, r), w))
      const n = db('Two sentences, one stop')
      const at = (k: number, tone: Record<string, Tone>): AnyPanel[] => {
        const seen = fit.slice(0, k)
        const no = seen.includes(false)
        const yes = seen.includes(true)
        const over = k >= fit.length || no
        const word = (truth: boolean, sure: boolean): [string, Tone | undefined] => (sure ? [truth ? 'true' : 'false', truth ? 'done' : 'bad'] : ['open', undefined])
        const lines: [string, string, [string, Tone | undefined]][] = [
          ['all', `∀t ∈ ${a.table} (${P})`, word(!no, over)],
          ['none', `¬∃t ∈ ${a.table} (¬(${P}))`, word(!no, over)],
          ['trap', `¬∃t ∈ ${a.table} (${P})`, word(!yes, yes || k >= fit.length)],
        ]
        return [
          { id: 'rows', kind: 'relations', tables: [sheet('t', `t ∈ ${a.table}`, rel, { rows: tone, marks: marks[a.table] })] },
          { id: 'says', kind: 'table', cols: ['Sentence', 'Now'], rows: lines.map(([id, s, [t, to]]) => ({ id, cells: [s, t], tones: [undefined, to] })) },
        ]
      }
      n.step('Three sentences about one table', `The first two mean the same, the third is the trap: it says that no row has ${P}.`, at(0, {}))
      const tone: Record<string, Tone> = {}
      for (const [i, r] of rel.rows.entries()) {
        n.step(`${values(r)} ${fit[i] ? 'passes' : 'fails'}`, fit[i] ? `${P} is true. No counterexample yet.` : `One row is enough: “all” is false, and somebody who fails exists.`, at(i + 1, { ...tone, [r.id]: fit[i] ? 'now' : 'bad' }))
        if (!fit[i]) break
        tone[r.id] = 'done'
      }
      if (!fit.length) n.step('There is no row at all', 'Nobody passes and nobody fails. Without a counterexample, “for all” is true.', at(1, {}), { result: 'true' })
      else if (!fit.includes(false)) n.step('No row has failed', a.end ?? 'Every row has been looked at. “All pass” and “nobody fails” are both true.', at(fit.length, tone), { result: 'true' })
      return n.done()
    },
  }),
  /** “If … then” for one candidate: rows outside the condition do not matter. */
  imply: view<{ tables: Tables; outer: string; inner: string; who: string[]; if: string; then: string; words: [string, string]; called: string; yes: string; no: string }>({
    controls: (d) => [{ kind: 'choice', key: 'who', label: 'e is', options: d.who.map((x): [string, string] => [x, x]) }],
    make: (d, input) => {
      const { db: base, marks } = load(d.tables)
      const [o, i] = [base[d.outer], base[d.inner]]
      const [oc, ic] = [o, i].map((r) => r.cols.findIndex((c) => c.name === d.called))
      const e = o.rows.find((r) => String(r.cells[oc]) === (input.who ?? d.who[0]))!
      const f = formula(`e ∈ ${d.outer} ∧ ∀x ∈ ${d.inner} ((${d.if}) ⇒ (${d.then}))`, 'e')
      const w = world(base, { lang: 'tuple', head: ['e'], f })
      const all = parts(f)[1] as Extract<Formula, { op: '∃' | '∀' }>
      const { a, b } = all.a as Extract<Formula, { op: '∧' | '∨' | '⇒' }>
      const n = db(`e is ${input.who ?? d.who[0]}`)
      const lines: { id: string; cells: string[]; tones: (Tone | undefined)[] }[] = []
      const at = (tone: Record<string, Tone>): AnyPanel[] => [
        { id: 'rows', kind: 'relations', tables: [sheet('x', `∀x ∈ ${d.inner}`, i, { rows: tone, marks: marks[d.inner] })] },
        { id: 'truth', kind: 'table', cols: ['x', ...d.words, 'if … then'], rows: structuredClone(lines) },
      ]
      n.step(`Everybody is asked about ${input.who ?? d.who[0]}`, `If ${show(a)}, then ${show(b)}. This must be true for every x.`, at({}))
      const tone: Record<string, Tone> = {}
      let ok = true
      for (const r of i.rows) {
        const env = new Map([...bind('e', o, e), ...bind('x', i, r)])
        const [p, q] = [test(a, env, w), test(b, env, w)]
        lines.push({ id: r.id, cells: [said(r.cells[ic]), p ? 'yes' : 'no', p ? (q ? 'yes' : 'no') : 'does not matter', !p || q ? 'true' : 'false'], tones: [undefined, p ? 'now' : undefined, undefined, !p || q ? 'done' : 'bad'] })
        n.step(`x is ${said(r.cells[ic])}: ${!p || q ? 'true' : 'false'}`, !p ? 'The “if” part is false. Such a row can never spoil the sentence.' : q ? 'The “if” part is true, and so is the “then” part.' : 'The “if” part is true and the “then” part is not. This is the counterexample.', at({ ...tone, [r.id]: !p ? 'seen' : q ? 'now' : 'bad' }))
        tone[r.id] = p ? 'done' : 'gone'
        if (p && !q) { ok = false; tone[r.id] = 'bad'; break }
      }
      n.step(ok ? `${input.who ?? d.who[0]} is in the answer` : `${input.who ?? d.who[0]} is not in the answer`, ok ? (lines.some((l) => l.cells[1] === 'yes') ? d.yes : `The “if” part was never true, so nothing speaks against it. ${d.yes}`) : d.no, at(tone), { result: ok ? 'true' : 'false' })
      return n.done()
    },
  }),
  /** Two sets for each group, and the share of the one in the other. */
  share: view<{ tables: Tables; table: string; by: string; test: string; over: number; words: [string, string]; end: string }>({
    controls: (d) => [{ kind: 'number', key: 'over', label: 'More than %', min: 0, max: 95, step: 5, value: d.over }],
    make: (d, input) => {
      const { db: base, marks } = load(d.tables)
      const rel = base[d.table]
      const over = Number(input.over ?? d.over)
      const f = formula(`x ∈ ${d.table} ∧ ${d.test}`, 'x')
      const p = parts(f).slice(1).reduce<Formula | undefined>((x, y) => (x ? { op: '∧', a: x, b: y } : y), undefined)!
      const w = world(base, { lang: 'tuple', head: ['x'], f })
      const by = rel.cols.findIndex((c) => c.name === d.by)
      const groups = [...new Set(rel.rows.map((r) => r.cells[by]))]
      const others = Object.keys(d.tables).filter((t) => t !== d.table)
      const n = db('Two sets, one share')
      const lines: { id: string; cells: string[]; tones: (Tone | undefined)[] }[] = []
      const at = (tone: Record<string, Tone>): AnyPanel[] => [
        { id: 'rows', kind: 'relations', tables: [sheet('x', d.table, rel, { rows: tone, marks: marks[d.table] }), ...others.map((t) => sheet(t, t, base[t], { marks: marks[t] }))] },
        { id: 'sum', kind: 'table', cols: [d.by, d.words[0], d.words[1], 'share'], rows: structuredClone(lines) },
      ]
      n.step('A set for each group', `For each ${d.by} two sets are counted: all its rows, and those that pass the test inside the braces.`, at({}))
      const got: string[] = []
      for (const g of groups) {
        const mine = rel.rows.filter((r) => r.cells[by] === g)
        const pass = mine.filter((r) => test(p, bind('x', rel, r), w))
        const share = (pass.length / mine.length) * 100
        const ok = share > over
        if (ok) got.push(said(g))
        lines.push({ id: said(g), cells: [said(g), String(pass.length), String(mine.length), `${Math.round(share * 10) / 10} %`], tones: [undefined, 'now', undefined, ok ? 'done' : 'bad'] })
        n.step(`${said(g)}: ${pass.length} of ${mine.length}`, `${pass.length} ÷ ${mine.length} × 100 is ${ok ? '' : 'not '}more than ${over}.`, at(Object.fromEntries(mine.map((r): [string, Tone] => [r.id, pass.includes(r) ? 'done' : 'seen']))), { result: `${got.length} in the answer` })
        lines.forEach((l) => { l.tones[1] = undefined })
      }
      n.step(`${count(got.length, 'answer')}`, d.end, at({}), { result: list(got) || 'nobody' })
      return n.done()
    },
  }),
  /** Domain calculus: each column gets its letter, and a letter that stands twice ties two tables. */
  letters: view<{ tables: Tables; ask: { name: string; query: string }[]; label?: string }>({
    controls: pick,
    make: (d, input) => {
      const q = parse(d.ask[Number(input.ask ?? 0)].query)
      const { db: base, marks } = load(d.tables)
      const { rows, rest } = atoms(q)
      const w = world(base, q)
      const out = answer(q, w)
      const places = new Map<string, string[]>()
      rows.forEach((a, k) => a.args.forEach((t, i) => { const v = letter(t); if (v) places.set(v, [...(places.get(v) ?? []), `${rows.length > new Set(rows.map((x) => x.rel)).size ? `${a.rel}${k + 1}` : a.rel}.${base[a.rel].cols[i].name}`]) }))
      const ties = [...places].filter(([, p]) => p.length > 1)
      const single = [...places].filter(([v, p]) => p.length === 1 && !q.head.includes(v) && !rest.some((f) => show(f).includes(v))).map(([v]) => v)
      const fixed = rows.flatMap((a) => a.args.flatMap((t, i) => ('value' in t ? [`${a.rel}.${base[a.rel].cols[i].name} = ${termText(t)}`] : [])))
      // The rows that belong to an answer: put the values of each row back into the query.
      const alive = rows.map((a, k) => base[a.rel].rows.filter((r) => {
        const only = { ...base, [`only${k}`]: { cols: base[a.rel].cols, rows: [r] } }
        const swap = (f: Formula): Formula => (Object.is(f, a) ? { ...a, rel: `only${k}` } : 'b' in f ? { ...f, a: swap(f.a), b: swap(f.b) } : f.op === '∃' ? { ...f, a: swap(f.a) } : f)
        return answer({ ...q, f: swap(q.f) }, { ...w, db: only }).rows.length > 0
      }).map((r) => r.id))
      const n = db(d.ask[Number(input.ask ?? 0)].name)
      const at = (lit: string[], o: { dead?: boolean; out?: boolean; arrows?: boolean } = {}): AnyPanel[] => {
        const ts: Relation[] = rows.map((a, k) => {
          const t = sheet(`a${k}`, `${a.rel} ∋ ⟨${a.args.map(termText).join(', ')}⟩`, base[a.rel], { marks: marks[a.rel], cols: a.args.map((x) => (lit.includes(termText(x)) ? 'now' : undefined)), rows: o.dead ? Object.fromEntries(base[a.rel].rows.map((r) => [r.id, alive[k].includes(r.id) ? undefined : 'gone'])) : {} })
          return { ...t, cols: t.cols.map((c, i) => ({ ...(c as Column), name: `${base[a.rel].cols[i].name}: ${termText(a.args[i])}` })) }
        })
        if (o.out) ts.push({ id: 'out', name: 'the answer', cols: q.head, rows: out.rows.map((c, i) => ({ id: String(i), cells: c, tone: 'done' })) })
        const [tie] = ties
        const arrows = o.arrows && tie && rows.length > 1 ? alive[0].flatMap((x) => {
          const i0 = rows[0].args.findIndex((t) => letter(t) === tie[0])
          const i1 = rows[1].args.findIndex((t) => letter(t) === tie[0])
          if (i0 < 0 || i1 < 0) return []
          const r = base[rows[0].rel].rows.find((y) => y.id === x)!
          return base[rows[1].rel].rows.filter((s) => alive[1].includes(s.id) && s.cells[i1] === r.cells[i0]).slice(0, 1).map((s) => ({ id: `m${x}`, from: `a0.${x}`, to: `a1.${s.id}`, tone: 'now' as Tone }))
        }) : []
        return [{ id: 'rows', kind: 'relations', tables: ts, arrows, order: [...rows.map((_, k) => `a${k}`), 'out'] }]
      }
      n.step('Write the letters over the columns', 'The first letter in ⟨…⟩ is the first column, the second is the second. Names of columns do not appear in the query at all.', at([]))
      for (const [v, p] of ties) n.step(`${v} stands in ${count(p.length, 'place')}`, `One letter is one value. So ${p.join(' = ')}: that is ${rows.filter((a) => a.args.some((t) => letter(t) === v)).length > 1 ? 'the join condition' : 'a selection inside one table'}.`, at([v], { dead: true, arrows: true }), { result: p.join(' = ') })
      if (fixed.length || rest.length) n.step('Values and comparisons', `${list([...fixed, ...rest.map((f) => show(f))])}: that is the selection.`, at([], { dead: true }))
      if (single.length) n.step(`${list(single)} ${single.length > 1 ? 'stand' : 'stands'} once`, `Any value will do. The letter only fills its place, and the ∃ closes it again.`, at(single, { dead: true }))
      n.step(`${q.head.join(', ')} ${q.head.length > 1 ? 'are' : 'is'} shown`, 'What stands in front of the bar is the π.', at(q.head, { dead: true, out: true, arrows: true }), { result: count(out.rows.length) })
      return n.done()
    },
  }),
  /** The same question in four languages, one part after another. The last lines are run, and must agree. */
  languages: view<{ tables: Tables; steps: Lines[] }>({
    problems: (d) => {
      const last = d.steps.at(-1)
      if (!last) return ['no steps']
      const { db: base } = load(d.tables)
      const want = key(run(algebra(last.algebra), base).out.rows.map((r) => r.cells))
      return (['tuple', 'domain'] as const).filter((l) => { const q = parse(last[l]); return key(answer(q, world(base, q)).rows) !== want }).map((l) => `${l} calculus gives another answer than algebra`)
    },
    make: (d) => {
      const { db: base, marks } = load(d.tables)
      const { out } = run(algebra(d.steps.at(-1)!.algebra), base)
      const n = db('One question, four languages')
      d.steps.forEach((s, i) => {
        const last = i === d.steps.length - 1
        n.step(s.say[0], s.say[1], [
          { id: 'says', kind: 'table', cols: ['Language', 'The query so far'], rows: ([['algebra', 'Algebra'], ['tuple', 'Tuple calculus'], ['domain', 'Domain calculus'], ['sql', 'SQL']] as const).map(([k, name]) => ({ id: k, cells: [name, s[k]], tones: [undefined, last ? 'done' : undefined] })) },
          { id: 'rows', kind: 'relations', tables: [...Object.keys(d.tables).map((t) => sheet(t, t, base[t], { marks: marks[t] })), ...(last ? [sheet('out', 'the answer', out, { rows: Object.fromEntries(out.rows.map((r) => [r.id, 'done'])) })] : [])] },
        ], last ? { result: count(out.rows.length) } : {})
      })
      return n.done()
    },
  }),
  /** One operator of algebra and its formula, on the same rows. */
  mirror: view<{ tables: Tables; ask: { name: string; algebra: string; calculus: string; why: string }[]; label?: string }>({
    problems: (d) => d.ask.flatMap((a) => {
      const { db: base } = load(d.tables)
      const q = parse(a.calculus)
      return key(answer(q, world(base, q)).rows) === key(run(algebra(a.algebra), base).out.rows.map((r) => r.cells)) ? [] : [`${a.name}: the two answers differ`]
    }),
    controls: (d) => pick({ ...d, label: d.label ?? 'Operator' }),
    make: (d, input) => {
      const a = d.ask[Number(input.ask ?? 0)]
      const { db: base, marks } = load(d.tables)
      const { out } = run(algebra(a.algebra), base)
      const q = parse(a.calculus)
      const n = db(a.name)
      const at = (k: number): AnyPanel[] => [
        { id: 'says', kind: 'table', cols: ['Language', 'Query'], rows: [{ id: 'a', cells: ['Algebra', showAlgebra(algebra(a.algebra))], tones: [undefined, k === 0 ? 'now' : undefined] }, { id: 'c', cells: ['Calculus', k ? a.calculus : ''], tones: [undefined, k === 1 ? 'now' : undefined] }] },
        { id: 'rows', kind: 'relations', tables: [...Object.keys(d.tables).map((t) => sheet(t, t, base[t], { marks: marks[t] })), ...(k ? [sheet('out', 'both give', out, { rows: Object.fromEntries(out.rows.map((r) => [r.id, 'done'])) })] : [])] },
      ]
      n.step(`${a.name} in algebra`, 'Algebra says what to do with the tables.', at(0))
      n.step('The same as a formula', a.why, at(1), { result: `${count(answer(q, world(base, q)).rows.length)} in both` })
      return n.done()
    },
  }),
  /** The same query in a larger and larger world: a safe one does not notice. */
  grows: view<{ tables: Tables; ask: { name: string; query: string; safe: string }[]; more: Value[]; label?: string }>({
    controls: pick,
    make: (d, input) => {
      const a = d.ask[Number(input.ask ?? 0)]
      const { db: base, marks } = load(d.tables)
      const q = parse(a.query)
      const n = db(a.query)
      const first = answer(q, world(base, q))
      let last = first
      d.more.concat([null]).forEach((_, k) => {
        const w = world(base, q, d.more.slice(0, k))
        const got = answer(q, w)
        const odd = new Set(wild(got, w).map((r) => JSON.stringify(r)))
        const cut = got.rows.slice(0, 9)
        n.step(k ? `${said(d.more[k - 1])} comes into the world` : 'Only the values of the tables', k ? `No table has changed. ${got.rows.length === last.rows.length ? 'The answer stays as it was.' : `The answer grows from ${last.rows.length} to ${got.rows.length}: ${said(d.more[k - 1])} stands in no table, and still it is in the answer.`}` : 'Every variable tries the values that stand in the tables or in the query.', [
          { id: 'rows', kind: 'relations', tables: [...Object.keys(d.tables).map((t) => sheet(t, t, base[t], { marks: marks[t] })), { id: 'out', name: `the answer${got.rows.length > cut.length ? `, 9 of ${got.rows.length}` : ''}`, cols: got.cols, rows: cut.map((r) => ({ id: r.map(said).join('-').replaceAll('.', '_'), cells: r, tone: odd.has(JSON.stringify(r)) ? 'bad' : 'done' })) }] },
        ], { result: count(got.rows.length) })
        last = got
      })
      const grew = key(first.rows) !== key(last.rows)
      const w = world(base, q, d.more)
      const cut = last.rows.slice(0, 9)
      const odd = new Set(wild(last, w).map((r) => JSON.stringify(r)))
      n.step(grew ? 'Not safe' : 'Safe', a.safe, [{ id: 'rows', kind: 'relations', tables: [...Object.keys(d.tables).map((t) => sheet(t, t, base[t], { marks: marks[t] })), { id: 'out', name: 'the answer', cols: last.cols, rows: cut.map((r) => ({ id: r.map(said).join('-').replaceAll('.', '_'), cells: r, tone: odd.has(JSON.stringify(r)) ? 'bad' : 'done' })) }] }], { result: grew ? 'no end' : count(last.rows.length) })
      return n.done()
    },
  }),
  /** Which language can say what another says. */
  ring: view<{ nodes: { id: string; name: string; at: [number, number] }[]; steps: { title: string; why: string; edges: [string, string][]; now?: string[]; out?: string[] }[] }>({
    make: (d) => {
      const n = db('Who can say what?')
      let old: [string, string][] = []
      for (const s of d.steps) {
        const has = (a: [string, string]) => old.some((b) => b.join() === a.join())
        n.step(s.title, s.why, [{ id: 'g', kind: 'graph', nodes: d.nodes.map((x) => ({ ...x, tone: s.out?.includes(x.id) ? 'bad' : s.now?.includes(x.id) ? 'now' : undefined })), edges: s.edges.map(([a, b]) => ({ a, b, tone: has([a, b]) ? undefined : 'now' })) }])
        old = s.edges
      }
      return n.done()
    },
  }),
}

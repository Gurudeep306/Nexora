/* A tuple variable walks over its table; for each row the quantifiers look for a witness or a counterexample. */
import { count, list, load, sheet, type Tables } from '../algebra/tables.ts'
import { view } from '../../compiler/view.ts'
import { db, type AnyPanel, type Relation, type RelationsPanel, type Tone } from '../picture.ts'
import type { Rel, Tuple } from '../rules/algebra.ts'
import { answer, check, parse, proof, show, showQuery, test, variables, world, type Env, type Formula, type Proof, type World } from '../rules/calculus.ts'

/** The parts of a formula that are joined by ∧. */
export const parts = (f: Formula): Formula[] => (f.op === '∧' ? [...parts(f.a), ...parts(f.b)] : [f])
export const values = (r: Tuple) => (r.cells.length > 1 ? `(${r.cells.map((c) => c ?? 'NULL').join(', ')})` : String(r.cells[0] ?? 'NULL'))
export const bind = (v: string, rel: Rel, r: Tuple): Env => new Map(rel.cols.map((c, i) => [`${v}.${c.name}`, r.cells[i]]))

/** Why one part is true or false here, in words. */
function because(f: Formula, env: Env, w: World): string {
  const yes = test(f, env, w)
  if (f.op === '¬' && (f.a.op === '∃' || f.a.op === '∀')) return `${because(f.a, env, w)}${yes ? '' : f.a.op === '∃' ? ' There should be none.' : ' There should be one.'}`
  if (f.op === '∃' || f.op === '∀') {
    const [p] = proof(f, env, w)
    const rel = f.over ?? p?.rel
    const row = p && w.db[p.rel].rows.find((r) => r.id === p.row)
    if (f.op === '∃') return p?.role === 'witness' ? `${values(row!)} in ${rel} is a witness.` : `No row of ${rel ?? 'any table'} fits.`
    return p?.role === 'counterexample' ? `${values(row!)} in ${rel} is a counterexample.` : `No row of ${rel ?? 'any table'} speaks against it.`
  }
  return `${show(f)} is ${yes ? 'true' : 'false'}.`
}

interface Walk { tables: Tables; ask: { name: string; query: string; end?: string }[]; label?: string; /** The column that names a row in the titles; the first when left out. */ called?: string }
export const walks = {
  walk: view<Walk>({
    controls: (d) => (d.ask.length > 1 ? [{ kind: 'choice', key: 'ask', label: d.label ?? 'Query', options: d.ask.map((a, i): [string, string] => [String(i), a.name]) }] : []),
    make: (d, input) => {
      const a = d.ask[Number(input.ask ?? 0)]
      return walk(d.tables, a.query, { called: d.called, end: a.end })
    },
  }),
  /** The reader's own query. */
  lab: view<{ tables: Tables; tries: string[]; called?: string }>({
    controls: (d) => [{ kind: 'text', key: 'query', label: 'Query', tries: d.tries, max: 200 }],
    make: (d, input) => walk(d.tables, input.query, { called: d.called }),
  }),
}

export function walk(tables: Tables, text: string, o: { called?: string; end?: string } = {}) {
  const { db: base, marks } = load(tables)
  const q = parse(text)
  if (q.lang === 'domain') throw new Error('This figure walks over rows. Write a query with a tuple variable, for example { s.name | s ∈ student }.')
  const w = world(base, q)
  check(q, base)
  const all = parts(q.f)
  const v = q.head[0].split('.')[0]
  const range = all.find((f) => f.op === '∈' && f.v === v)
  if (range?.op !== '∈' || q.head.some((h) => h.split('.')[0] !== v)) throw new Error(`Say first which table ${v} walks over, for example ${v} ∈ ${Object.keys(base)[0]}. Show only columns of ${v}.`)
  const rest = all.filter((f) => f !== range)
  const outer = base[range.rel]
  if (outer.rows.length > 11) throw new Error(`${range.rel} has ${outer.rows.length} rows. At most 11 fit here.`)
  const inner = variables(q.f).map((f) => ({ v: f.v, q: f.op, rel: f.over ?? parts(f.a).concat(f.a.op === '∨' ? [f.a.a, f.a.b] : f.a.op === '⇒' ? [f.a.a] : []).map((g) => (g.op === '¬' ? g.a : g)).find((g): g is Extract<Formula, { op: '∈' }> => g.op === '∈' && g.v === f.v)?.rel }))
  if (inner.length > 2) throw new Error('At most two variables with ∃ or ∀ fit in this figure.')
  const lost = inner.find((x) => !x.rel)
  if (lost) throw new Error(`Say which table ${lost.v} runs over, for example ${lost.q}${lost.v} ∈ ${Object.keys(base).at(-1)}.`)
  const out = answer(q, w)
  const at = q.head.map((h) => (h.includes('.') ? outer.cols.findIndex((c) => c.name === h.split('.')[1]) : -1))
  const cells = (r: Tuple) => at.flatMap((i) => (i < 0 ? r.cells : [r.cells[i]]))
  const n = db(showQuery(q))
  const got: Tuple[] = []
  const draw = (tone: Record<string, Tone>, found: Proof[], now?: Tuple, fresh?: string): AnyPanel[] => {
    const of = (x: string) => Object.fromEntries(found.filter((p) => p.v === x).map((p): [string, Tone] => [p.row, p.role === 'witness' ? 'done' : p.role === 'counterexample' ? 'bad' : 'seen']))
    const ts: Relation[] = [
      sheet('o', `${v} ∈ ${range.rel}`, outer, { rows: tone, marks: marks[range.rel] }),
      ...inner.map((x) => sheet(`i${x.v}`, `${x.q}${x.v} ∈ ${x.rel}`, base[x.rel!], { rows: of(x.v), marks: marks[x.rel!] })),
      sheet('out', 'the answer', { cols: out.cols.map((name) => ({ name })), rows: got.map((r) => ({ id: r.id, cells: cells(r), from: [] })) }, { rows: Object.fromEntries(got.map((r) => [r.id, r.id === fresh ? 'now' : 'done'])), from: (r) => (r.id === fresh ? `o.${r.id}` : undefined) }),
    ]
    const hits = found.filter((p) => p.role !== 'checked')
    const arrows: RelationsPanel['arrows'] = now && hits.length && hits.length < 4 ? hits.slice(0, 1).map((p) => ({ id: 'm', from: `o.${now.id}`, to: `i${p.v}.${p.row}`, tone: 'now' as Tone })) : []
    return [{ id: 'rows', kind: 'relations', tables: ts, arrows, order: ts.map((t) => t.id) }]
  }
  n.step(`${v} walks over ${range.rel}`, `${v} stands in front of the bar: it is free, and each of its rows is a candidate.${inner.length ? ` ${list(inner.map((x) => x.v))} ${inner.length > 1 ? 'belong' : 'belongs'} to ${list([...new Set(inner.map((x) => x.q))])} and only ${inner.length > 1 ? 'help' : 'helps'} to decide.` : ''}`, draw({}, []))
  const tone: Record<string, Tone> = {}
  const called = Math.max(0, outer.cols.findIndex((c) => c.name === o.called))
  for (const r of outer.rows) {
    const env = bind(v, outer, r)
    const bad = rest.find((f) => !test(f, env, w))
    const found = bad ? proof(bad, env, w) : rest.flatMap((f) => proof(f, env, w))
    const twin = !bad && got.some((g) => JSON.stringify(cells(g)) === JSON.stringify(cells(r)))
    if (!bad && !twin) got.push(r)
    const why = bad ? because(bad, env, w) : rest.map((f) => because(f, env, w)).join(' ') || 'There is no condition.'
    n.step(`${String(r.cells[called] ?? 'NULL')} ${bad ? 'goes' : 'stays'}`, `${why}${twin ? ' This value is in the answer already, and a set holds it once.' : ''}`, draw({ ...tone, [r.id]: bad ? 'bad' : 'now' }, found, r, !bad && !twin ? r.id : undefined), { result: `${got.length} in the answer` })
    tone[r.id] = bad ? 'gone' : 'seen'
  }
  if (got.length !== out.rows.length) throw new Error('The walk and the answer differ.')
  n.step(count(got.length, 'answer'), o.end ?? `Every row of ${range.rel} has been asked.`, draw(tone, []), { result: list(got.map((r) => cells(r).map((c) => c ?? 'NULL').join(', '))) || 'nobody' })
  return n.done()
}

/* Two queries that look alike, on the same rows: what each gives, and the rows in which they differ. */
import type { Answered } from '../../../sql/fill.ts'
import type { Cell } from '../../../sql/lens/trace.ts'
import { view, type Views } from '../../compiler/view.ts'
import { net } from '../../network/picture.ts'
import type { RelPanel, RelTable, SqlPanel } from '../panels.ts'
import { statement, table, tidy } from '../tables.ts'

interface Two extends Answered {
  asks: { a: string; b: string } & Record<string, string>
  /** What the two are called on the stage. */
  names: [string, string]
  /** Tables shown first: names of other queries in `asks`. */
  first?: string[]
  /** Pieces of each statement in which they differ. */
  lit?: [string[], string[]]
  /** One sentence for each side, and one for the difference. */
  say: [string, string, string]
}

interface Hunt extends Answered {
  asks: Record<string, string>
  /** Pairs of queries on r(a) and s(a); one sentence for each content of s: what it shows about this pair. */
  pairs: { name: string; names: [string, string]; a: string; b: string; lit?: [string[], string[]]; say: string[] }[]
  /** What s holds: its rows are the table s0, s1 …; r stays, and may be left out. */
  worlds: { name: string; say: string }[]
}
/** The query as it is asked for the k-th content of s. */
const inWorld = (sql: string, k: number) => tidy(sql).replace(/\b(FROM|JOIN) s\b/g, `$1 s${k} s`)

const n = (k: number) => `${k} row${k === 1 ? '' : 's'}`
/** Rows of `a` that `b` does not have as often, by place. */
function alone(a: Cell[][], b: Cell[][]): Set<number> {
  const left = b.map((r) => JSON.stringify(r))
  return new Set(a.flatMap((r, i) => {
    const at = left.indexOf(JSON.stringify(r))
    if (at < 0) return [i]
    left.splice(at, 1)
    return []
  }))
}

export const views: Views = {
  hunt: view<Hunt>({
    problems: (d) => {
      if (!d.got?.s0 || !d.pairs?.length || !d.worlds?.length) return ['data needs asks.s0 …, "pairs" and "worlds"']
      const out: string[] = []
      d.pairs.forEach((p, i) => d.worlds.forEach((_, k) => (['a', 'b'] as const).forEach((x) => {
        if (d.asks[`${i}-${k}-${x}`] !== inWorld(p[x], k)) out.push(`asks["${i}-${k}-${x}"] must be: ${inWorld(p[x], k)}`)
      })))
      if (d.pairs.some((p) => p.say.length !== d.worlds.length)) out.push('each pair has one sentence for each content of s')
      return out
    },
    controls: (d) => [
      { kind: 'choice', key: 'pair', label: 'The two queries', options: d.pairs.map((p) => [p.name, p.name]) },
      { kind: 'choice', key: 'world', label: 'What s holds', options: d.worlds.map((w) => [w.name, w.name]) },
    ],
    make: (d, input) => {
      const f = net('Hunting for a table that tells them apart', 'SQL')
      const i = Math.max(0, d.pairs.findIndex((p) => p.name === input.pair))
      const k = Math.max(0, d.worlds.findIndex((w) => w.name === input.world))
      const p = d.pairs[i]
      const heads = p.names.map((x) => `-- ${x}\n`)
      const texts = [heads[0] + tidy(p.a), heads[1] + tidy(p.b)]
      const text = texts.join('\n\n')
      const q = (on: number[]): SqlPanel => ({
        id: 'q',
        kind: 'sql',
        text,
        lit: on.flatMap((j) => {
          const from = (j ? texts[0].length + 2 : 0) + heads[j].length
          return (statement('q', tidy(j ? p.b : p.a), p.lit?.[j]).lit ?? []).map((l) => ({ ...l, from: l.from + from, to: l.to + from }))
        }),
      })
      const [a, b] = [d.got![`${i}-${k}-a`], d.got![`${i}-${k}-b`]]
      const [x, y] = [alone(a.rows, b.rows), alone(b.rows, a.rows)]
      const base = [...(d.got!.r ? [table('r', d.got!.r, 'r')] : []), table('s', d.got![`s${k}`], 's')]
      const answer = (id: string, r: typeof a, name: string, only?: Set<number>): RelTable => {
        const t = table(id, r, name)
        return { ...t, rows: t.rows.map((row, j) => ({ ...row, id: String(j), tone: only?.has(j) ? 'now' : undefined })) }
      }
      const rel = (tables: RelTable[]): RelPanel => ({ id: 'rel', kind: 'rel', beside: true, tables })
      f.step(d.worlds[k].name, d.worlds[k].say, [q([]), rel(base)])
      f.step(p.names[0], 'Its answer on these tables.', [q([0]), rel([...base, answer('a', a, 'first')])], { result: n(a.rows.length) })
      f.step(p.names[1], 'And the answer of the other one.', [q([1]), rel([...base, answer('a', a, 'first'), answer('b', b, 'second')])], { result: n(b.rows.length) })
      const same = !x.size && !y.size
      f.step(same ? 'No difference here' : 'Found: they are not the same', p.say[k], [q([0, 1]), rel([...base, answer('a', a, 'first', x), answer('b', b, 'second', y)])], { result: same ? 'same answer here' : 'one such table is enough' })
      return f.done()
    },
  }),
  two: view<Two>({
    problems: (d) => (d.got?.a && d.got.b && d.names?.length === 2 && d.say?.length === 3 ? [] : ['data needs asks.a and asks.b, two names, and three sentences in "say"']),
    make: (d) => {
      const f = net('Two queries side by side', 'SQL')
      const [a, b] = [d.got!.a, d.got!.b]
      const rel = (tables: RelTable[]): RelPanel => ({ id: 'rel', kind: 'rel', beside: true, tables })
      // Both statements stand there all the time, each under its name; the light moves.
      const [headA, headB] = d.names.map((x) => `-- ${x}\n`)
      const texts = [headA + tidy(d.asks.a), headB + tidy(d.asks.b)]
      const text = texts.join('\n\n')
      const start = [0, texts[0].length + 2]
      const q = (on: number[]): SqlPanel => ({
        id: 'q',
        kind: 'sql',
        text,
        lit: on.flatMap((i) => (statement('q', texts[i], d.lit?.[i]).lit ?? []).map((l) => ({ ...l, from: l.from + start[i], to: l.to + start[i] }))),
      })
      const t = (k: 'a' | 'b', i: number, only?: Set<number>): RelTable => {
        const x = table(k, d.got![k], d.names[i])
        // Rows are told apart by their place: both answers may hold the same row many times.
        return { ...x, rows: x.rows.map((r, j) => ({ ...r, id: String(j), tone: only ? (only.has(j) ? 'now' : undefined) : undefined })) }
      }
      if (d.first?.length) f.step('The rows both queries read', 'Before you go on: do the two queries give the same rows?', [rel(d.first.map((x) => table(x, d.got![x], x)))])
      f.step(`${d.names[0]}: ${n(a.rows.length)}`, d.say[0], [q([0]), rel([t('a', 0)])], { result: n(a.rows.length) })
      f.step(`${d.names[1]}: ${n(b.rows.length)}`, d.say[1], [q([1]), rel([t('b', 1)])], { result: n(b.rows.length) })
      // Answers of different width have no row in common: then nothing is marked.
      if (a.cols.length !== b.cols.length) {
        f.step('Side by side', d.say[2], [q([0, 1]), rel([t('a', 0), t('b', 1)])])
        return f.done()
      }
      const [x, y] = [alone(a.rows, b.rows), alone(b.rows, a.rows)]
      const same = !x.size && !y.size
      f.step(same ? 'The same rows' : 'Where they differ', d.say[2], [q([0, 1]), rel([t('a', 0, x), t('b', 1, y)])], { result: same ? (JSON.stringify(a.rows) === JSON.stringify(b.rows) ? 'same answer here' : 'only the order differs') : `${n(x.size + y.size)} not in both` })
      return f.done()
    },
  }),
}

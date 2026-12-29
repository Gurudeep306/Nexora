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

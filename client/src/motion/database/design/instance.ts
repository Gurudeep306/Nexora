/* A dependency against real rows, and dependencies that say nothing. */
import { view, type Views } from '../../compiler/view.ts'
import { db, type AnyPanel, type Tone, type Value } from '../picture.ts'
import { attrs, fd, show, showFd } from '../rules/fd.ts'
import { broken, groups } from '../rules/rows.ts'
import { subsets } from '../rules/nf.ts'
import { fdsPanel, formula, list, many, relation, tablePanel, type Given } from './words.ts'

const choose = (n: number, k: number): number => (k === 0 ? 1 : (choose(n, k - 1) * (n - k + 1)) / k)

export const views: Views = {
  /** Rows with the same X are laid over each other: the same Y, or a contradiction. */
  instance: view<{ table: Given; fds: string[]; /** A row that comes later. */ next?: Value[] }>({
    controls: (d) => (d.fds.length > 1 ? [{ kind: 'choice', key: 'fd', label: 'Test', options: d.fds.map((f): [string, string] => [f, showFd(fd(f))]) }] : []),
    make: (d, input) => {
      const f = fd(input.fd ?? d.fds[0])
      const n = db(`Does the table satisfy ${showFd(f)}?`)
      const x = show(f.left)
      const y = show(f.right)
      const run = (t: Given, later = false): boolean => {
        const bad = broken(t, f)
        const same = groups(t, f.left).filter((g) => g.length > 1)
        const at = (rows: number[], tone: Tone | undefined): AnyPanel[] => [{ id: 't', kind: 'relations', tables: [relation('t', t, { head: (c) => (f.left.includes(c) ? 'seen' : undefined), row: (i) => (later && i === t.rows.length - 1 && !rows.length ? { tone: 'now' } : undefined), cell: (i, c) => (!rows.includes(i) ? undefined : f.left.includes(c) ? 'seen' : f.right.includes(c) ? tone : undefined) })] }]
        if (later) n.step('Tomorrow a new row arrives', 'Nothing in the old rows forbids it.', at([], undefined))
        else n.step(`Look only at ${x}`, `Rows with different ${x} can never break ${showFd(f)}. Which rows agree in ${x}?`, at([], undefined), { result: same.length ? `${many(same.length, 'group')} of rows agree` : 'no two rows agree' })
        for (const g of later ? same.filter((g) => g.includes(t.rows.length - 1)) : same.slice(0, 5)) {
          const pair = bad && g.includes(bad[0]) ? bad : undefined
          if (pair) {
            n.step(`Two rows, two values of ${y}`, `They agree in ${x} and differ in ${y}. One such pair is enough: ${showFd(f)} is broken, today and for the whole schema.`, at(pair, 'bad'), { result: `${showFd(f)} does not hold` })
            return false
          }
          n.step(`The same ${x}, the same ${y}`, `These ${g.length} rows agree on both sides. No contradiction here.`, at(g, 'now'))
        }
        return true
      }
      if (!run(d.table)) return n.done()
      const t = relation('t', d.table, { cell: (_, c) => (f.left.includes(c) ? 'seen' : f.right.includes(c) ? 'done' : undefined) })
      n.step(`These rows satisfy ${showFd(f)}`, 'No pair breaks it. That is all rows can tell: they do not promise what tomorrow’s rows will be.', [{ id: 't', kind: 'relations', tables: [t] }], { result: 'satisfied here, not proved' })
      if (d.next) run({ ...d.table, rows: [...d.table.rows, d.next] }, true)
      return n.done()
    },
  }),
  /** What stands on both sides says nothing. */
  trivial: view<{ schema: string; fds: string[] }>({
    controls: (d) => (d.fds.length > 1 ? [{ kind: 'choice', key: 'fd', label: 'Look at', options: d.fds.map((f): [string, string] => [f, showFd(fd(f))]) }] : []),
    make: (d, input) => {
      const all = attrs(d.schema)
      const f = fd(input.fd ?? d.fds[0])
      const n = db(`What does ${showFd(f)} say?`)
      const both = f.right.filter((a) => f.left.includes(a))
      const rest = f.right.filter((a) => !f.left.includes(a))
      const at = (right: string[], now: string[], done: string[] = []): AnyPanel[] => [fdsPanel(all, right.length ? [{ left: f.left, right }] : [], (a) => (now.includes(a) ? 'now' : done.includes(a) ? 'done' : f.left.includes(a) ? 'seen' : undefined))]
      n.step(showFd(f), `Two rows that agree in ${list(f.left)} must agree in ${list(f.right)}. Which part of that is news?`, at(f.right, []))
      both.forEach((a, i) => n.step(`${a} stands on both sides`, `Rows that agree in ${list(f.left)} agree in ${a} anyway. Strike it on the right.`, at([...rest, ...both.slice(i + 1)], [a])))
      if (!rest.length) n.step('Nothing is left: trivial', 'The right side lies inside the left side. Such a dependency is true in every table, so it says nothing about this one.', at([], []), { result: 'trivial' })
      else if (both.length) n.step(`What it really says: ${show(f.left)} → ${show(rest)}`, `Something new is left, so it is not trivial. The struck part was true anyway.`, at(rest, [], rest), { result: 'not trivial' })
      else n.step('Nothing to strike', 'The two sides share no attribute. All of it is news; such a dependency is called completely non-trivial.', at(rest, [], rest), { result: 'not trivial, sides apart' })
      return n.done()
    },
  }),
  /** How many X → Y are there? Every attribute chooses its place. */
  howmany: view<{ n: number; kinds?: ('apart' | 'trivial')[] }>({
    controls: (d) => [
      { kind: 'number', key: 'n', label: 'Attributes', min: 2, max: 5, value: d.n },
      ...((d.kinds?.length ?? 0) > 1 ? [{ kind: 'choice' as const, key: 'kind', label: 'Count', options: [['apart', 'X and Y apart'], ['trivial', 'Y inside X']] as [string, string][] }] : []),
    ],
    make: (d, input) => {
      const size = Number(input.n ?? d.n)
      const all = [...'ABCDE'].slice(0, size)
      const kind = input.kind ?? d.kinds?.[0] ?? 'apart'
      const pairs = subsets(all).flatMap((x) => subsets(all).filter((y) => x.length && y.length && (kind === 'apart' ? y.every((a) => !x.includes(a)) : y.every((a) => x.includes(a)))).map((y) => [x, y]))
      const by = Array.from({ length: size }, (_, i) => ({ k: i + 1, x: choose(size, i + 1), y: 2 ** (kind === 'apart' ? size - i - 1 : i + 1) - 1 }))
      const rows = (n: number, now = -1) => by.slice(0, n).map((r, i) => ({ id: `k${r.k}`, cells: [String(r.k), String(r.x), String(r.y), String(r.x * r.y)], tone: i === now ? ('now' as const) : undefined }))
      const table = (n: number, now = -1) => tablePanel('t', ['size of X', 'sets X', 'sets Y', 'pairs'], rows(n, now))
      const n = db(kind === 'apart' ? 'Dependencies whose sides share nothing' : 'Dependencies that say nothing')
      const [p3, p2] = [3 ** size, 2 ** size]
      const places = kind === 'apart' ? 'in X, in Y, or in neither' : 'in both, only in X, or in neither'
      n.step('Every attribute has three places', `Each of ${list(all)} is ${places}. The choices are free, so they multiply.`, [formula(String.raw`\now{3^{${size}}} = ${p3}`)], { result: `${p3} ways` })
      n.step('Take away the empty X', kind === 'apart' ? 'With nothing in X, each attribute is in Y or in neither: two places each.' : 'With nothing in X, Y is empty as well: a single way. It goes together with all others whose Y is empty.', [formula(kind === 'apart' ? String.raw`3^{${size}} - \now{2^{${size}}} = ${p3 - p2}` : String.raw`3^{${size}} - \now{1} = ${p3 - 1}`)])
      if (kind === 'apart') {
        n.step('Take away the empty Y', 'The same count again. Now the one way in which both are empty was taken away twice.', [formula(String.raw`3^{${size}} - 2^{${size}} - \now{2^{${size}}} = ${p3 - 2 * p2}`)])
        n.step('Put one back', 'It was counted out two times and must go only once.', [formula(String.raw`3^{${size}} - 2 \cdot 2^{${size}} + \now{1} = ${pairs.length}`)], { result: `${pairs.length} dependencies` })
      } else n.step('Take away the empty Y', `The attributes are in X or in neither: ${p2} ways, and the one with an empty X is already gone.`, [formula(String.raw`3^{${size}} - \now{2^{${size}}} = ${pairs.length}`)], { result: `${pairs.length} dependencies` })
      n.step('Count again by the size of X', kind === 'apart' ? 'Choose X. Then Y is any set of the other attributes, but not the empty one.' : 'Choose X. Then Y is any part of it, but not the empty one.', [table(0), formula(String.raw`\text{sum} = 0`)])
      by.forEach((r, i) => n.step(`X has ${many(r.k, 'attribute')}`, r.y ? `${r.x} ${r.x === 1 ? 'set' : 'sets'} of this size, and ${r.y} ${r.y === 1 ? 'set' : 'sets'} Y for each.` : 'No attribute is left for Y.', [table(i + 1, i), formula(String.raw`\text{sum} = \now{${by.slice(0, i + 1).reduce((s, q) => s + q.x * q.y, 0)}}`)], i === size - 1 ? { result: `${pairs.length}, as before` } : {}))
      return n.done()
    },
  }),
  /** The two rows that a dependency is about. */
  overlay: view<{ cols: string[]; fd: string; one: Value[]; same: Value[]; not: Value[]; /** Another left side with the same right side. */ other: Value[] }>({
    make: (d) => {
      const f = fd(d.fd)
      const n = db(`What ${showFd(f)} promises`)
      const at = (two: Value[], cell: (i: number, c: string) => Tone | undefined): AnyPanel[] => [{ id: 't', kind: 'relations', tables: [relation('t', { cols: d.cols, rows: [d.one, two] }, { cell })] }]
      const eq = (two: Value[]) => d.cols.filter((_, i) => d.one[i] === two[i])
      n.step(`Two rows with the same ${show(f.left)}`, `Take any two rows of the table. Only when they agree in ${show(f.left)} does ${showFd(f)} speak at all.`, at(d.same, (_, c) => (f.left.includes(c) ? 'seen' : undefined)))
      n.step(`Then ${show(f.right)} is the same too`, `The other columns are free: ${list(d.cols.filter((c) => !f.left.includes(c) && !f.right.includes(c)))} may be equal or not.`, at(d.same, (_, c) => (f.left.includes(c) ? 'seen' : f.right.includes(c) ? 'done' : undefined)), { result: `agree in ${list(eq(d.same))}` })
      n.step('This is what it forbids', `The same ${show(f.left)} with two values of ${show(f.right)}. A table in which this can happen does not have the dependency.`, at(d.not, (_, c) => (f.left.includes(c) ? 'seen' : f.right.includes(c) ? 'bad' : undefined)), { result: `${showFd(f)} is broken` })
      n.step('The other direction is free', `Two different ${show(f.left)} may have the same ${show(f.right)}. ${showFd({ left: f.right, right: f.left })} is another sentence, and nobody promised it.`, at(d.other, (_, c) => (f.right.includes(c) ? 'done' : f.left.includes(c) ? 'now' : undefined)))
      return n.done()
    },
  }),
}

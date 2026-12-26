/* One wide table and what goes wrong in it, and the same rows cut into tables that say each fact once. */
import { view, type Views } from '../../compiler/view.ts'
import { db, type AnyPanel, type Value } from '../picture.ts'
import { fd, show, showFd } from '../rules/fd.ts'
import { copies, cut } from '../rules/rows.ts'
import { list, many, relation, type Given } from './words.ts'

interface Wide {
  table: Given
  /** The fact that is written too often: "course_id -> title, teacher". */
  fd: string
  /** In one row the fact about `value` is changed. */
  update?: { value: Value; col: string; to: Value; why: string }
  /** A fact without the rest of its row. */
  insert?: { cells: Record<string, Value>; why: string }
  /** The number of the row that goes. */
  remove?: { row: number; why: string }
}
const NAMES = { update: 'Change', insert: 'Add', remove: 'Delete' } as const
type Kind = keyof typeof NAMES

export const views: Views = {
  /** How often is a fact written down? */
  repeats: view<{ table: Given; fds: string[] }>({
    controls: (d) => (d.fds.length > 1 ? [{ kind: 'choice', key: 'fd', label: 'The fact', options: d.fds.map((f): [string, string] => [f, showFd(fd(f))]) }] : []),
    make: (d, input) => {
      const f = fd(input.fd ?? d.fds[0])
      const t = d.table
      const n = db(`How often is ${showFd(f)} written?`)
      const first = cut(t, f.left)
      const twice = copies(t, [f]).filter(([, c]) => f.right.includes(c))
      const at = (now: number[], old: number[]): AnyPanel[] => [{ id: 't', kind: 'relations', tables: [relation('t', t, { cell: (i, c) => (![...f.left, ...f.right].includes(c) ? undefined : now.includes(i) ? 'now' : old.includes(i) ? (first.of.some((g) => g[0] === i) ? 'done' : 'bad') : undefined) })] }]
      n.step('One table for everything', `Each row says something of its own. It also repeats what ${show(f.left)} tells: ${list(f.right)}.`, at([], []), { result: many(t.rows.length, 'row') })
      const old: number[] = []
      first.of.forEach((g, i) => {
        if (i < 4) n.step(`${first.rows[i].join(', ')}: ${g.length > 1 ? `${g.length} times` : 'once'}`, g.length > 1 ? `One fact, written down in ${g.length} rows. The table needs it once.` : 'This one stands in a single row. If the row goes, the fact goes too.', at(g, old), { result: `${list(first.rows[i].map(String))}: ${g.length}` })
        old.push(...g)
      })
      n.step(`${twice.length} cells are copies`, 'The red cells say again what the table knew already. Every copy costs room, and every copy can go wrong on its own.', at([], old), { result: many(twice.length, 'copied cell') })
      return n.done()
    },
  }),
  /** Change, add, delete: the three anomalies on one table. */
  anomaly: view<Wide>({
    controls: (d) => {
      const has = (Object.keys(NAMES) as Kind[]).filter((k) => d[k])
      return has.length > 1 ? [{ kind: 'choice', key: 'what', label: 'Try to', options: has.map((k): [string, string] => [k, NAMES[k]]) }] : []
    },
    make: (d, input) => {
      const f = fd(d.fd)
      const t = d.table
      const what = (input.what ?? (Object.keys(NAMES) as Kind[]).find((k) => d[k])) as Kind
      const x = show(f.left)
      if (what === 'update' && d.update) {
        const { value, col, to, why } = d.update
        const c = t.cols.indexOf(col)
        const hit = t.rows.flatMap((r, i) => (r[t.cols.indexOf(f.left[0])] === value ? [i] : []))
        const was = t.rows[hit[0]][c]
        const after = { ...t, rows: t.rows.map((r, i) => (i === hit[0] ? r.map((v, k) => (k === c ? to : v)) : r)) }
        const n = db('Change one fact')
        const at = (tab: Given, tone: (i: number, k: string) => 'now' | 'seen' | 'bad' | undefined): AnyPanel[] => [{ id: 't', kind: 'relations', tables: [relation('t', tab, { cell: (i, k) => (hit.includes(i) ? tone(i, k) : undefined) })] }]
        n.step(why, `The table says it in ${many(hit.length, 'row')}: ${value} has ${was} there. All of them have to change.`, at(t, (_, k) => (k === col ? 'now' : f.left.includes(k) ? 'seen' : undefined)), { result: `${hit.length} rows to change` })
        n.step('Only one row is changed', 'A program stops half way, or someone edits by hand and does not see the other rows.', at(after, (i, k) => (i === hit[0] && k === col ? 'now' : undefined)))
        n.step('Now the table says two things', `The rows agree in ${x} and differ in ${col}. ${showFd({ left: f.left, right: [col] })} is broken, and nobody can tell which row is right.`, at(after, (_, k) => (k === col ? 'bad' : f.left.includes(k) ? 'seen' : undefined)), { result: 'update anomaly' })
        return n.done()
      }
      if (what === 'insert' && d.insert) {
        const { cells, why } = d.insert
        const add = { ...t, rows: [...t.rows, t.cols.map((c) => cells[c] ?? null)] }
        const last = t.rows.length
        const miss = (t.key ?? []).filter((k) => cells[k] === undefined)
        const n = db('Add one fact')
        const at = (tab: Given, bad: boolean, gone = false): AnyPanel[] => [{ id: 't', kind: 'relations', tables: [relation('t', tab, { row: (i) => (i === last ? { tone: gone ? 'gone' : 'now' } : undefined), cell: (i, k) => (i === last && bad && miss.includes(k) ? 'bad' : undefined) })] }]
        n.step(why, `We want to write down ${Object.values(cells).join(', ')}. Every row of this table also asks for ${list(miss)}.`, at(t, false))
        n.step('The row has holes', `There is no ${list(miss)} yet, and ${list(miss)} ${miss.length > 1 ? 'belong' : 'belongs'} to the key.`, at(add, true))
        n.step('The table refuses it', 'A key names the row, so it can never be empty. The fact is true and still has no place to stand.', at(add, false, true), { result: 'insertion anomaly' })
        return n.done()
      }
      const { row, why } = d.remove!
      const gone = f.right.concat(f.left).sort((a, b) => t.cols.indexOf(a) - t.cols.indexOf(b))
      const n = db('Delete one row')
      const at = (tone: 'now' | 'gone' | undefined, only?: number[]): AnyPanel[] => [{ id: 't', kind: 'relations', tables: [relation('t', t, { only, row: (i) => (i === row && tone === 'gone' ? { tone } : undefined), cell: (i, c) => (i === row && tone === 'now' && gone.includes(c) ? 'now' : undefined) })] }]
      n.step(why, `That is this row. It is also the only one that says ${gone.map((c) => t.rows[row][t.cols.indexOf(c)]).join(', ')}.`, at('now'))
      n.step('The row goes', 'A row leaves as a whole. The table cannot keep one half of it.', at('gone'))
      n.step('More is lost than we wanted', `What the row said about ${t.rows[row][t.cols.indexOf(f.left[0])]} was true: ${list(gone)}. Now it stands nowhere.`, at(undefined, t.rows.map((_, i) => i).filter((i) => i !== row)), { result: 'deletion anomaly' })
      return n.done()
    },
  }),
  /** The wide table falls into parts; a row that comes twice is written once. */
  split: view<{ table: Given; parts: { name: string; cols: string[]; key: string[] }[]; end?: string }>({
    make: (d) => {
      const t = d.table
      const n = db('One table becomes several')
      const parts = d.parts.map((p) => ({ ...p, ...cut(t, p.cols) }))
      const at = (k: number): AnyPanel[] => [{
        id: 't', kind: 'relations', tables: [
          relation('t', t, { cell: (_, c) => (k >= 0 && k < parts.length && parts[k].cols.includes(c) ? 'seen' : undefined) }),
          ...parts.slice(0, k + 1).map((p, i) => relation(`p${i}`, p, { row: (r) => ({ tone: i === k ? 'now' : undefined, from: i === k ? p.of[r].map((o) => `t.r${o}`) : undefined }) })),
        ],
      }]
      n.step('All in one', `${many(t.rows.length, 'row')} of ${t.cols.length} columns: ${t.rows.length * t.cols.length} cells.`, at(-1), { result: `${t.rows.length * t.cols.length} cells` })
      let cells = 0
      parts.forEach((p, i) => {
        cells += p.rows.length * p.cols.length
        const less = t.rows.length - p.rows.length
        n.step(`${p.name}: ${show(p.cols)}`, less ? `Take these columns and write equal rows once: ${t.rows.length} rows become ${p.rows.length}.` : `These columns are different in every row, so all ${t.rows.length} rows stay.`, at(i), { result: `${cells} cells so far` })
      })
      n.step('Every fact once', d.end ?? `A change now touches one row. The shared columns join the tables again when the whole picture is needed.`, at(parts.length), { result: `${cells} cells in place of ${t.rows.length * t.cols.length}` })
      return n.done()
    },
  }),
  /** Which anomaly is it? */
  which: view<{ ask: string; lines?: string[]; events: { text: string; is: 'update' | 'insertion' | 'deletion' | 'none' }[] }>({
    task: (d) => {
      const options = ['update', 'insertion', 'deletion', 'none']
      return {
        ask: d.ask, lines: d.lines, clue: 'Ask what the person wants to do: change a fact, add one, or remove one.',
        gaps: d.events.map((e, i) => ({ key: `e${i}`, label: e.text, options })),
        answer: Object.fromEntries(d.events.map((e, i) => [`e${i}`, e.is])),
        check: (g) => {
          const wrong = d.events.filter((e, i) => g[`e${i}`] !== e.is).length
          return wrong ? { ok: false, say: `${many(wrong, 'answer')} still wrong. Which fact is in danger, and why is it in the wrong table?` } : { ok: true, say: 'Yes. The name says what you wanted to do when it went wrong.' }
        },
      }
    },
  }),
}

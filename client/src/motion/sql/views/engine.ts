/*
  SQL figures, part G, chapters 10 to 12: programs, users, plans and indexes. A
  view here is drawn as "engine/<name>"; how to write one: docs/ui/sql-figures.md.
*/
import type { Answered } from '../../../sql/fill.ts'
import { view, type Views } from '../../compiler/view.ts'
import { net, type Panel } from '../../network/picture.ts'
import type { RelTable } from '../panels.ts'
import { statement, table } from '../tables.ts'

/* ------------------------------------------------ a program, line by line */

/** What the program noted at one line. The generator (_checks/sql/ch11_programs.py) writes a second function that keeps these notes. */
interface Note {
  /** The line it stands on, from 1; 0 before the first. */
  line: number
  vars: Record<string, unknown>
  /** What the condition of an IF, WHILE or EXIT gave. */
  yes?: boolean | null
  /** Rows handed out by RETURN NEXT and RETURN QUERY. */
  rows?: Record<string, unknown>[]
  ret?: unknown
  error?: string
}
type Words = [title: string, why: string]
interface Program extends Answered {
  /** The text on the stage: the body of the function. */
  program: string
  /** The variables, in the order in which they are shown. */
  vars: string[]
  call: string
  start: string
  /** By line; "4+" and "4-" for a condition that was true or not, "4!" where an error is raised, "4#2" for the second time. `{n}` is the value of a variable. */
  say: Record<string, Words>
  /** Rows of `asks.rows` with a finger on the one whose first column is the value of this variable. */
  finger?: { var: string; name: string }
  /** The heading of `asks.after`: a table the program has written, shown when it has ended. */
  after?: string
}

const words = (v: unknown) => (v === null || v === undefined ? null : String(v))

export const views: Views = {
  program: view<Program>({
    problems: (d) => (d.program && d.vars && d.call && d.start && d.say && d.got?.notes && d.got.real ? [] : ['data needs "program", "vars", "call", "start", "say", and asks.notes and asks.real (write it with _checks/sql/ch11_programs.py)']),
    make: (d) => {
      const f = net('A program, line by line', 'SQL')
      const [first, ...notes] = JSON.parse(d.got!.notes.rows[0][0]!) as Note[]
      const text = d.program
      const at = text.split('\n').reduce<number[]>((a, l) => [...a, a.at(-1)! + l.length + 1], [0])
      const lit = (line: number, bad: boolean) => {
        const l = text.split('\n')[line - 1]
        const from = at[line - 1] + l.search(/\S/)
        return [{ from, to: at[line - 1] + l.trimEnd().length, tone: bad ? ('bad' as const) : ('now' as const) }]
      }
      const out: Record<string, unknown>[] = []
      const stage = (n: Note, was?: Note): Panel[] => {
        const tables: RelTable[] = [{
          id: 'vars', cols: [{ name: 'variable' }, { name: 'value' }],
          rows: d.vars.map((k) => ({ id: k, cells: [k, was && words(was.vars[k]) !== words(n.vars[k]) ? { v: words(n.vars[k]), tone: 'now' as const } : words(n.vars[k])] })),
        }]
        if (d.finger) {
          const t = table('rows', d.got!.rows, d.finger.name)
          const on = words(n.vars[d.finger.var])
          tables.push({ ...t, rows: t.rows.map((r) => ({ ...r, tone: r.cells[0] === on ? 'now' : undefined })) })
        }
        if (d.after && n === notes.at(-1)) tables.push(table('after', d.got!.after, d.after))
        if (notes.some((x) => x.rows)) {
          const cols = Object.keys(notes.find((x) => x.rows?.length)!.rows![0])
          tables.push({ id: 'out', name: 'result', cols: cols.map((name) => ({ name })), rows: out.map((r, i) => ({ id: String(i), tone: n.rows?.includes(r) ? 'now' : undefined, cells: cols.map((c) => words(r[c])) })) })
        }
        return [{ ...statement('q', text), lit: n.line ? lit(n.line, !!n.error && n.error !== 'caught') : [] }, { id: 'rel', kind: 'rel', beside: true, tables }]
      }
      f.step(`The call: ${d.call}`, d.start, stage(first))
      const count = new Map<number, number>()
      notes.forEach((n, i) => {
        const k = (count.get(n.line) ?? 0) + 1
        count.set(n.line, k)
        if (n.rows) out.push(...n.rows)
        const fails = !!n.error && n.error !== 'caught'
        const sign = fails ? '!' : n.yes === undefined ? '' : n.yes ? '+' : '-'
        const said = d.say[`${n.line}${sign}#${k}`] ?? d.say[`${n.line}#${k}`] ?? d.say[`${n.line}${sign}`] ?? d.say[String(n.line)]
        if (!said) throw new Error(`"say" has no words for line ${n.line}${sign} (time ${k})`)
        const [title, why] = said.map((s) => s.replace(/\{(\w+)\}/g, (_, v) => {
          if (!(v in n.vars)) throw new Error(`"{${v}}" is not a variable`)
          return words(n.vars[v]) ?? 'NULL'
        }))
        const result = fails ? `ERROR: ${n.error}` : 'ret' in n ? `Returns ${words(n.ret) ?? 'NULL'}` : n.yes === undefined ? undefined : `The condition is ${n.yes === null ? 'unknown' : n.yes}`
        f.step(title, why, stage(n, notes[i - 1] ?? first), result ? { result } : undefined)
      })
      // The program with notes and the real one must agree.
      const last = notes.at(-1)!
      const real = d.got!.real
      if ('ret' in last ? words(last.ret) !== real.rows[0][0] : last.error ? !real.rows[0][0]?.includes(last.error) : out.length !== real.rows.length)
        throw new Error(`the real program gives ${JSON.stringify(real.rows)}, the one with notes ${JSON.stringify(last)}`)
      return f.done()
    },
  }),
}

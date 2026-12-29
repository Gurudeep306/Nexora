/*
  SQL injection (chapter 11), drawn as "inject/login". The reader types into a
  login form. The text is put into a statement, the way a careless program does
  it or as a parameter, and NexoraDB runs what comes out, so every input gives
  its real answer. For the tries of the file PostgreSQL answers too (asks t0,
  t1 …), and both must agree.
*/
import { database } from '../../../engineering/engines/db/core/database.ts'
import type { Answered } from '../../../sql/fill.ts'
import { tokens } from '../../../sql/lens/tokens.ts'
import { view, type Views } from '../../compiler/view.ts'
import { net, type Panel, type Tone } from '../../network/picture.ts'
import type { RelTable, SqlPanel } from '../panels.ts'
import { statement } from '../tables.ts'

interface Login extends Answered {
  setup: string
  /** The table of the form, shown whole; ORDER BY its key. */
  member: string
  /** The statement of the program with § where the input goes. */
  template: string
  /** Ready inputs, the harmless one first. */
  tries: string[]
  /** Those PostgreSQL is not asked about: broken ones, and those that change the tables. */
  unasked?: string[]
  start: string
  /** The reader may choose how the text is sent; without it, it is glued in. */
  ways?: boolean
  /** What the table is called, 'member' when left out, and what the field asks for. */
  name?: string
  label?: string
  /** The input stands in the statement without quotes, as a number does. */
  number?: boolean
  goals?: { ask: string; why: string; solution: string; /** Who comes in, by the first column; [] for an error. */ rows: string[] }[]
}
const cell = (v: unknown) => (v === null || v === undefined ? null : String(v))

interface Ran { rows: (string | null)[][]; cols: string[]; error?: string; /** The table afterwards; null when it is gone. */ left: string[][] | null }
export function run(d: Login, sql: string): Ran {
  const db = database()
  db.query(d.setup)
  const all = (q: string) => {
    const o = db.exec(1, q)
    return o.status === 'done' ? o : { results: [], error: { message: 'it waits' } }
  }
  const o = all(sql)
  const first = o.results.find((r) => r.columns.length)
  const after = all(d.member)
  return {
    cols: first?.columns.map((c) => c.name) ?? [],
    rows: first?.rows.map((r) => r.map(cell)) ?? [],
    error: o.error ? o.error.message : undefined,
    left: after.error ? null : after.results[0].rows.map((r) => r.map((v) => cell(v) ?? '')),
  }
}
export const glued = (d: Login, typed: string) => d.template.replace('§', () => typed)

/** Which letters of the input are still inside the quotes of the program, and which have become SQL. */
export function split(d: Login, typed: string): { from: number; to: number; tone: Tone }[] {
  const at = d.template.indexOf('§')
  const text = glued(d, typed)
  const end = at + typed.length
  if (d.number) {
    const digits = /^\s*-?\d*/.exec(typed)![0].length
    return [{ from: at, to: at + digits, tone: 'seen' as const }, { from: at + digits, to: end, tone: 'bad' as const }].filter((p) => p.to > p.from)
  }
  const home = tokens(text).find((t) => t.k === 'string' && t.from < at && t.to >= at)
  const out = Math.min(end, home && home.to <= end ? home.to - 1 : end)
  return [...(out > at ? [{ from: at, to: out, tone: 'seen' as const }] : []), ...(out < end ? [{ from: out, to: end, tone: 'bad' as const }] : [])]
}

export const views: Views = {
  login: view<Login>({
    problems: (d) => {
      if (!d.setup || !d.member || !d.template?.includes('§') || !d.tries?.length || !d.start) return ['data needs "setup", "member", "template" with §, "tries" and "start"']
      return d.tries.flatMap((t, i) => {
        if (d.unasked?.includes(t)) return []
        const [pg, mine] = [d.got?.[`t${i}`], run(d, glued(d, t))]
        if (!pg || d.asks?.[`t${i}`] !== glued(d, t)) return [`asks.t${i} must be the statement for the try “${t}”`]
        return mine.error || JSON.stringify(mine.rows) !== JSON.stringify(pg.rows) ? [`“${t}”: PostgreSQL gives ${JSON.stringify(pg.rows)}, NexoraDB ${mine.error ?? JSON.stringify(mine.rows)}`] : []
      })
    },
    controls: (d) => [{ kind: 'text' as const, key: 'typed', label: d.label ?? 'Typed as the login', max: 48, empty: '', tries: d.tries }, ...(d.ways ? [{ kind: 'choice' as const, key: 'way', label: 'The program', options: [['glue', 'Glues the text in'], ['param', 'Sends a parameter']] as [string, string][] }] : [])],
    goals: (d) => (d.goals ?? []).map((g) => ({
      ask: g.ask, why: g.why, solution: { typed: g.solution, way: 'glue' },
      met: (input) => {
        if (input.way === 'param' || input.typed === undefined) return false
        const r = run(d, glued(d, input.typed))
        return g.rows.length ? !r.error && JSON.stringify(r.rows.map((x) => x[0])) === JSON.stringify(g.rows) : !!r.error
      },
    })),
    make: (d, input) => {
      const f = net('A login form', 'SQL')
      const typed = input.typed ?? d.tries[0]
      const param = d.ways && input.way === 'param'
      const before = run(d, d.member)
      const table = (hit: Set<string | null>, tone: Tone = 'now'): RelTable => ({ id: 'member', name: d.name ?? 'member', cols: before.cols.map((name) => ({ name })), rows: before.rows.map((r) => ({ id: String(r[0]), cells: r, tone: hit.has(r[0]) ? tone : undefined })) })
      const rel = (tables: RelTable[], links?: { a: string; b: string }[]): Panel => ({ id: 'rel', kind: 'rel', beside: true, tables, links }) as Panel
      const hole = param ? d.template.replace(`'§'`, '$1') : d.template.replace('§', '…')
      const sent = param ? hole : glued(d, typed)
      const none = new Set<string | null>()
      f.step('The program waits for the input', d.start, [statement('q', hole, [param ? '$1' : '…']), rel([table(none)])])

      const value: RelTable = { id: 'value', name: 'sent beside it', cols: [{ name: '$1' }], rows: [{ id: '1', cells: [typed], tone: 'now' }] }
      const show = typed === '' ? 'Nothing was typed' : `Typed: ${typed.length > 40 ? `${typed.slice(0, 39)}…` : typed}`
      if (param) {
        f.step(show, 'The statement is sent as it stands, and the text beside it. The database reads the statement first. $1 is the place for one value.', [statement('q', hole, ['$1']), rel([value, table(none)])])
      } else {
        const at = d.template.indexOf('§')
        const lit = typed.trim() ? [{ from: at, to: at + typed.length, tone: 'now' as const }] : []
        f.step(show, 'The program puts the letters into the middle of its statement and sends the whole as one text.', [{ ...(statement('q', sent) as SqlPanel), lit }, rel([table(none)])])
        const parts = split(d, typed)
        const out = parts.some((p) => p.tone === 'bad')
        const [title, why] = d.number
          ? out ? ['Nothing ends the number', 'After the digits the database reads on. What follows, in red, is SQL like the rest.'] : ['One number', 'The database compares it with pnr. This is what the program meant.']
          : [out ? 'The quote has ended too early' : 'It stays inside the quotes', out ? 'The typed quote closes the text. Everything after it, in red, is read as SQL. The database cannot know who wrote it.' : 'The database reads one text between two quotes and compares it with login. This is what the program meant.']
        f.step(title, why, [{ ...(statement('q', sent) as SqlPanel), lit: parts }, rel([table(none)])])
      }

      const r = run(d, param ? d.template.replace('§', () => typed.replaceAll(`'`, `''`)) : sent)
      const q: SqlPanel = { ...(statement('q', sent) as SqlPanel), lit: r.error ? [{ from: 0, to: sent.length, tone: 'bad' }] : [] }
      const tables = param ? [value] : []
      if (r.error) {
        const odd = (sent.match(/'/g)?.length ?? 0) % 2
        f.step(odd ? 'The statement is broken' : 'This does not run', odd ? 'One quote too many. The visitor sees an error, and an attacker sees that the input reaches the SQL.' : 'It is not a statement the small database of this figure can run. Try another text.', [q, rel([...tables, table(none)])], { result: 'ERROR' })
        return f.done()
      }
      const key = new Set(r.rows.map((x) => x[0]))
      const answer: RelTable = { id: 'out', name: 'the answer', cols: r.cols.map((name) => ({ name })), rows: r.rows.map((x, i) => ({ id: String(i), cells: x, tone: 'now' })) }
      const n = r.rows.length
      const count = `${n} row${n === 1 ? '' : 's'}`
      if (!r.left) {
        f.step('The table is gone', 'Two statements arrived, and both were run. Many drivers send only one at a time, but nobody should rely on that.', [q, rel([answer])], { result: 'DROP TABLE' })
        return f.done()
      }
      const harm = !param && split(d, typed).some((p) => p.tone === 'bad')
      const say: [string, string] = n
        ? harm ? ['The door is open', `${n === 1 ? 'One row' : `${n} rows`}, although nobody gave the right ${d.number ? 'number for them' : 'PIN'}. What was typed has changed the question.`] : ['One row', 'The question was asked as it was meant.']
        : param && /'/.test(typed) ? ['Nobody has this name', 'The quote is one letter of the name, like any other. No login looks like that, so nobody comes in.']
        : harm ? ['No row this time', 'The text was read as SQL all the same. It only did not find anybody.']
        : ['Nobody comes in', 'No member has this login and this PIN.']
      f.step(...say, [q, rel([...tables, table(key), ...(n ? [answer] : [])])], { result: count })
      return f.done()
    },
  }),
}

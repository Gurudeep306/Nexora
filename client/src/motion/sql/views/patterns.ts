/*
  SQL figures, part H, chapters 13 and 14: interview patterns, other databases
  (docs/gate/notes-pipeline/sql.md). A view here is drawn as "patterns/<name>";
  how to write one: docs/ui/sql-figures.md.

  tell      a story as story/tell, that can also show bars on a line (periods,
            days, salaries) and a document (JSON), all asked from PostgreSQL
  plan      a sentence taken apart: question by question, and the query grows
  overlap   two periods and the two tests; the reader moves the second one
  dialects  one question in several databases; the reader picks where to begin
*/
import type { Answered } from '../../../sql/fill.ts'
import { view, type Views } from '../../compiler/view.ts'
import { net, type LanesPanel, type Panel, type TablePanel, type Tone } from '../../network/picture.ts'
import type { SqlPanel } from '../panels.ts'
import { statement, tidy } from '../tables.ts'
import { shown, type Shown } from './story.ts'

/** Bars from a query with the columns lane, a, b and, when useful, id and label. */
interface Bars {
  of: string
  /** The line goes from 0 to here. */
  span: number
  unit?: string
  ticks?: number[]
  /** A tone for a bar, by its id ("lane@a" when the query gives none). Without `lit` all bars are "seen". */
  lit?: Record<string, Tone>
  /** Only these bars. The lanes of the others stay, empty. */
  only?: string[]
  /** The present moment: a line across, nothing to the right of it. */
  now?: number
}
interface Step {
  title: string
  text: string
  result?: string
  sql?: string
  lit?: string[]
  /** A query that gives one text: a document, printed as it is, with pieces lit. */
  doc?: { of: string; lit?: string[] }
  bars?: Bars
  show?: (string | Shown)[]
  links?: [string, string, Tone?][]
}
interface Tell extends Answered {
  keys?: Record<string, string[]>
  steps: Step[]
}

function lanes(d: Tell, b: Bars): LanesPanel {
  const r = d.got?.[b.of]
  if (!r) throw new Error(`there is no answer "${b.of}"`)
  const at = (name: string) => r.cols.indexOf(name)
  for (const c of ['lane', 'a', 'b']) if (at(c) < 0) throw new Error(`"${b.of}" has no column "${c}"`)
  const all = r.rows.map((x) => {
    const [row, from, to] = [String(x[at('lane')]), Number(x[at('a')]), Number(x[at('b')])]
    return { id: at('id') < 0 ? `${row}@${from}` : String(x[at('id')]), row, from, to, name: at('label') < 0 ? undefined : (x[at('label')] ?? undefined) }
  })
  const ids = new Set(all.map((x) => x.id))
  for (const k of [...Object.keys(b.lit ?? {}), ...(b.only ?? [])]) if (!ids.has(k)) throw new Error(`"${b.of}" has no bar "${k}"; it has ${[...ids].join(', ')}`)
  return {
    id: 'bars',
    kind: 'lanes',
    rows: [...new Set(all.map((x) => x.row))].map((x) => ({ id: x, name: x })),
    bars: all.filter((x) => !b.only || b.only.includes(x.id)).map((x) => ({ ...x, tone: b.lit ? b.lit[x.id] : 'seen' })),
    span: b.span,
    unit: b.unit,
    ticks: b.ticks,
    now: b.now,
  }
}

interface Plan extends Answered {
  /** The question as somebody asks it. */
  sentence: string
  parts: { ask: string; answer: string; why: string; /** The query as far as it is written now, and what is new in it. */ sql?: string; lit?: string[]; show?: (string | Shown)[]; result?: string }[]
}

interface Two { a: [number, number]; b: [number, number]; span: number; unit?: string; names?: [string, string] }

interface Dialects {
  /** What all of them do. */
  does: string
  each: { name: string; sql: string; lit?: string[]; say: string }[]
}

const n = (v: string | undefined, or: number) => (v === undefined || v === '' ? or : Number(v))

/** The longest second period a reader can set in `overlap`. */
const LONGEST = 5

export const views: Views = {
  tell: view<Tell>({
    problems: (d) => (Array.isArray(d.steps) && d.steps.length ? [] : ['data needs "steps"']),
    make: (d) => {
      const f = net('A story on rows and time', 'SQL')
      for (const s of d.steps) {
        const panels: Panel[] = []
        if (s.sql) panels.push(statement('q', tidy(s.sql), s.lit))
        if (s.doc) {
          const text = d.got?.[s.doc.of]?.rows[0]?.[0]
          if (!text) throw new Error(`"${s.doc.of}" gives no text`)
          panels.push(statement('doc', text, s.doc.lit))
        }
        if (s.bars) panels.push({ ...lanes(d, s.bars), beside: panels.length > 0 })
        if (s.show?.length) panels.push({ id: 'rel', kind: 'rel', beside: true, tables: s.show.map((x) => shown(d, x)), links: s.links?.map(([a, b, tone]) => ({ a, b, tone: tone ?? 'now' })) })
        f.step(s.title, s.text, panels, { result: s.result })
      }
      return f.done()
    },
  }),

  plan: view<Plan>({
    problems: (d) => (d.sentence && d.parts?.length ? [] : ['data needs "sentence" and "parts"']),
    make: (d) => {
      const f = net('From the sentence to the query', 'SQL')
      const table = (upTo: number): TablePanel => ({
        id: 'plan',
        kind: 'table',
        cols: ['Ask', 'Answer'],
        rows: d.parts.map((p, i) => ({ id: `p${i}`, cells: [p.ask, i <= upTo ? p.answer : '?'], tone: i === upTo ? 'now' : undefined })),
      })
      f.step('The sentence, before any SQL', d.sentence, [table(-1)])
      d.parts.forEach((p, i) => {
        const panels: Panel[] = [table(i)]
        const sql = p.sql ?? d.parts.slice(0, i).findLast((x) => x.sql)?.sql
        if (sql) panels.push({ ...statement('q', tidy(sql), p.sql ? p.lit : []), beside: true } as SqlPanel)
        if (p.show?.length) panels.push({ id: 'rel', kind: 'rel', tables: p.show.map((x) => shown(d, x)) })
        f.step(p.ask, p.why, panels, { result: p.result })
      })
      return f.done()
    },
  }),

  overlap: view<Two>({
    problems: (d) => (d.a?.length === 2 && d.b?.length === 2 && d.span && d.b[1] - d.b[0] <= LONGEST && d.b[0] <= d.span - LONGEST ? [] : [`data needs a, b and span; b is at most ${LONGEST} long and starts at least ${LONGEST} before the end of the line`]),
    // The length is asked, not the end: whatever the reader sets, b ends after it starts and fits on the line.
    controls: (d) => [
      { kind: 'number', key: 'from', label: `${d.names?.[1] ?? 'b'} starts`, min: 0, max: d.span - LONGEST, value: d.b[0] },
      { kind: 'number', key: 'long', label: `${d.names?.[1] ?? 'b'} lasts`, min: 1, max: LONGEST, value: d.b[1] - d.b[0] },
    ],
    make: (d, input) => {
      const [p, q] = d.a
      const r = n(input.from, d.b[0])
      const s = r + n(input.long, d.b[1] - d.b[0])
      const [A, B] = d.names ?? ['a', 'b']
      const f = net('Do two periods overlap?', 'SQL')
      const [one, two] = [p < s, r < q]
      const both = one && two
      const bars = (tone: [Tone?, Tone?], shared = false): LanesPanel => ({
        id: 'bars',
        kind: 'lanes',
        span: d.span,
        unit: d.unit,
        rows: [{ id: 'a', name: A }, { id: 'b', name: B }, { id: 'c', name: 'both' }],
        bars: [{ id: 'a', row: 'a', from: p, to: q, tone: tone[0] }, { id: 'b', row: 'b', from: r, to: s, tone: tone[1] }, ...(shared && both ? [{ id: 'c', row: 'c', from: Math.max(p, r), to: Math.min(q, s), tone: 'done' as const }] : [])],
      })
      const tests = (k: number): TablePanel => ({
        id: 'tests',
        kind: 'table',
        cols: ['Test', 'Here', 'True?'],
        rows: [
          { id: 't1', cells: ['a.start < b.end', k > 0 ? `${p} < ${s}` : '', k > 0 ? (one ? 'yes' : 'no') : ''], tone: k === 1 ? 'now' : undefined },
          { id: 't2', cells: ['b.start < a.end', k > 1 ? `${r} < ${q}` : '', k > 1 ? (two ? 'yes' : 'no') : ''], tone: k === 2 ? 'now' : undefined },
        ],
      })
      f.step('Two periods on one line', `${A} runs from ${p} to ${q}, ${B} from ${r} to ${s}. Each needs a start before the end of the other.`, [bars([]), tests(0)])
      f.step('Does a start before b ends?', one ? `${p} comes before ${s}. So a does not lie wholly after b.` : `${p} does not come before ${s}. So a begins when b is already over.`, [bars(['now', undefined]), tests(1)])
      f.step('Does b start before a ends?', two ? `${r} comes before ${q}. So b does not lie wholly after a.` : `${r} does not come before ${q}. So b begins when a is already over.`, [bars([undefined, 'now']), tests(2)])
      f.step(both ? 'Both are true: they overlap' : 'One is false: no overlap', both ? 'The shared time goes from the later start to the earlier end.' : (r === q || s === p) ? 'They only touch. The end itself does not belong to a period, so one can begin where the other stops.' : 'Two periods miss each other in only two ways: a is over before b, or b is over before a.', [bars([], true), tests(3)], { result: both ? `from ${Math.max(p, r)} to ${Math.min(q, s)}` : 'nothing shared' })
      return f.done()
    },
  }),

  dialects: view<Dialects>({
    problems: (d) => (d.does && d.each?.length > 1 && d.each.every((x) => x.name && x.sql && x.say) ? [] : ['data needs "does" and at least two of "each" with name, sql and say']),
    controls: (d) => [{ kind: 'choice', key: 'home', label: 'Start from', options: d.each.map((x) => [x.name, x.name] as [string, string]) }],
    make: (d, input) => {
      const f = net('One question, several databases', 'SQL')
      const home = d.each.find((x) => x.name === input.home) ?? d.each[0]
      for (const x of [home, ...d.each.filter((y) => y !== home)]) {
        f.step(x === home ? `${x.name}: ${d.does}` : `The same in ${x.name}`, x.say, [statement('q', `-- ${x.name}\n${tidy(x.sql)}`, x.lit)])
      }
      return f.done()
    },
  }),
}

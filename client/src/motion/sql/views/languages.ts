/* One question written in algebra, calculus and SQL: a part is lit in all three at once, and beside it stands what PostgreSQL gives for that part. */
import type { Answered } from '../../../sql/fill.ts'
import { view, type Views } from '../../compiler/view.ts'
import { net } from '../../network/picture.ts'
import type { RelPanel, SqlPanel } from '../panels.ts'
import { statement, table, tidy } from '../tables.ts'

const NAMES = ['algebra', 'calculus', 'SQL'] as const

interface Question {
  name: string
  /** The question in words. */
  say: string
  algebra: string
  calculus: string
  sql: string
  /** Each part: its piece in the three texts, and the queries of `asks` whose answers are shown. */
  steps: { title: string; why: string; lit: [string[], string[], string[]]; show: string[] }[]
}
interface Steps extends Answered {
  asks: Record<string, string>
  /** What the answers are called on the stage. */
  names?: Record<string, string>
  questions: Question[]
}

export const views: Views = {
  steps: view<Steps>({
    problems: (d) => {
      const at = d.questions?.findIndex((q, i) => tidy(d.asks[`q${i + 1}`] ?? '').replace(/\s+ORDER BY [^)]*$/, '') !== tidy(q.sql))
      if (!d.got || !d.questions?.length) return ['data needs "asks" and "questions"']
      return at < 0 ? [] : [`asks.q${at + 1} must be the "sql" of question ${at + 1} (with an ORDER BY at the end, if you like)`]
    },
    controls: (d) => (d.questions.length > 1 ? [{ kind: 'choice', key: 'question', label: 'Question', options: d.questions.map((q) => [q.name, q.name]) }] : []),
    make: (d, input) => {
      const f = net('One question, three languages', 'SQL')
      const q = d.questions.find((x) => x.name === input.question) ?? d.questions[0]
      const texts = [q.algebra, q.calculus, tidy(q.sql)].map((t, i) => `-- ${NAMES[i]}\n${t}`)
      const text = texts.join('\n\n')
      const start = texts.map((_, i) => texts.slice(0, i).reduce((n, t) => n + t.length + 2, 0))
      const panel = (lit: string[][]): SqlPanel => ({
        id: 'q',
        kind: 'sql',
        text,
        lit: lit.flatMap((pieces, i) => (pieces.length ? statement('q', texts[i], pieces).lit! : []).map((l) => ({ ...l, from: l.from + start[i], to: l.to + start[i] }))),
      })
      const rel = (show: string[]): RelPanel => ({ id: 'rel', kind: 'rel', beside: true, tables: show.map((k) => table(k, d.got![k], d.names?.[k] ?? 'result')) })
      f.step(q.name, q.say, [panel([[], [], []]), rel(q.steps[0].show)])
      for (const s of q.steps) f.step(s.title, s.why, [panel(s.lit), rel(s.show)])
      return f.done()
    },
  }),
}

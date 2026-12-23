/*
  Nexora Motion, compiler: the pictures of chapter 14 (Part K). `spot` reads a
  question the way the exam gives it, and asks six things in a fixed order: the
  first yes names the chapter. `block` takes one basic block through every count
  that GATE asks about it, with the views of chapters 8, 11 and 13.
*/
import type { Lesson } from '../../model.ts'
import { motion } from '../../record.ts'
import { view, type Input, type Task, type View, type Views } from '../view.ts'
import { views as blocks } from './blocks.ts'
import { views as code } from './code.ts'
import { views as registers } from './registers.ts'

/** What a question can print, the most telling first. A grammar with braces is also a grammar, so the order matters. */
export const SIGNS = [
  { see: 'Rules with braces', topic: 'Translation', no: 'No rule carries an action.' },
  { see: 'A grammar, items', topic: 'Parsing', no: 'There is no rule with an arrow.' },
  { see: 'Procedure calls', topic: 'Run time', no: 'No procedure calls another.' },
  { see: 'Jumps or blocks', topic: 'Blocks, data flow', no: 'Nothing jumps, and no blocks are joined by arrows.' },
  { see: 'Lines, a formula', topic: 'Code, DAG, registers', no: 'There is no code to work on.' },
  { see: 'Only words', topic: 'Phases, tokens', no: '' },
] as const

export interface Question {
  /** On the button. */
  name: string
  /** What the question prints. */
  lines: string[]
  /** The sign that comes first, from 0. */
  sign: number
  /** The words that give it away. */
  why: string
  /** What the last sentence asks for, and what to do first. */
  ask: string
  move: string
}

function spot(q: Question): Lesson {
  const m = motion({ id: 'revision-spot', eyebrow: 'Revision', title: 'Which chapter is this?', code: { lang: 'text', lines: q.lines } })
  const t = m.table('signs', ['It shows', ''], [])
  t.s.tight = true
  const rows = SIGNS.map((s) => t.add([s.see, '']))
  m.step('Do not calculate yet', 'Look at what is printed, not at what is asked. Go down the list and stop at the first yes.')
  SIGNS.slice(0, q.sign + 1).forEach((s, k) => {
    if (k) t.mark(rows[k - 1], 'muted')
    t.mark(rows[k], 'active')
    t.set(rows[k], 1, k === q.sign ? 'yes' : 'no')
    m.step(k === q.sign ? `Yes. ${s.topic}` : `${s.see}: no`, k === q.sign ? q.why : s.no)
  })
  t.mark(rows[q.sign], 'done')
  m.step(q.ask, q.move)
  return m.done()
}

const problems = (d: { questions: Question[] }) =>
  (d.questions ?? []).flatMap((q) => [
    ...(SIGNS[q.sign] ? [] : [`${q.name}: sign must be 0 to ${SIGNS.length - 1}`]),
    ...(q.lines?.length && q.lines.every((l) => l.length <= 44) ? [] : [`${q.name}: lines must have 1 to 44 characters each`]),
  ])

/** Several questions at once: name the topic of each. */
function name(d: { questions: Question[] }): Task {
  const options = SIGNS.map((s) => s.topic as string)
  return {
    ask: 'Name the topic of each question. Do not solve anything.',
    lines: d.questions.flatMap((q, k) => [`${k + 1}  ${q.lines[0]}`, ...q.lines.slice(1).map((l) => `   ${l}`)]),
    clue: 'Ask in this order: braces, a grammar, calls, jumps, a few lines. The first yes wins.',
    gaps: d.questions.map((_, k) => ({ key: String(k), label: `Question ${k + 1}`, options })),
    answer: Object.fromEntries(d.questions.map((q, k) => [String(k), options[q.sign]])),
    check: (g) => {
      const bad = d.questions.findIndex((q, k) => g[String(k)] !== options[q.sign])
      return bad < 0 ? { ok: true, say: 'Right. Now you know which tool to take out.' } : { ok: false, say: `Question ${bad + 1}: not that. Go down the list.`, show: spot(d.questions[bad]) }
    },
  }
}

const COUNTS: Record<string, [name: string, view: View, more: Input]> = {
  dag: ['Nodes of the DAG', blocks.dag, { how: 'plain' }],
  names: ['Names in SSA', code.count, {}],
  registers: ['Registers', registers.bars, {}],
}

export const views: Views = {
  spot: view<{ questions: Question[] }>({
    problems,
    controls: (d) => (d.questions.length > 1 ? [{ kind: 'choice', key: 'q', label: 'Question', options: d.questions.map((q, k) => [String(k), q.name]) }] : []),
    make: (d, i) => spot(d.questions[Number(i.q ?? 0)]),
  }),
  name: view<{ questions: Question[] }>({ problems, task: name }),
  /** One block, one count at a time. The names that are needed after it stand in a last line `return a + b`. */
  block: view<{ programs: { name: string; lines: string[] }[] }>({
    controls: (d) => [
      { kind: 'choice', key: 'count', label: 'Count', options: Object.entries(COUNTS).map(([k, [n]]) => [k, n]) },
      { kind: 'lines', key: 'program', label: 'Your own block, the last line is return', tries: d.programs, max: 200 },
    ],
    make: (_, i) => {
      const [, v, more] = COUNTS[i.count]
      const lines = i.program.trim().split('\n')
      // The return line only says what is still needed: a DAG and SSA names belong to the assignments.
      const text = i.count === 'registers' ? lines.join('\n') : lines.filter((l) => !l.trim().startsWith('return')).join('\n')
      return v.make!({}, { ...more, code: text, lines: text, program: text })
    },
  }),
}

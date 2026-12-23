import { fillInputs, type PackMake } from '../pack.ts'
import type { PlLang } from '../langs'
import type { Slip } from '../../../types'

/*
 * A stage's checkpoint (docs/languages/PLAN.md §10): one useful program built
 * in four judged steps, then ten mixed questions and two programs without
 * hints. How to write one: README.md in this folder.
 *
 *   <stage>/meta.ts                what the course home reads
 *   <stage>/index.ts               Checkpoint: everything the languages share
 *   <stage>/in/<language>.ts       CheckPack: starters and question code
 *   <stage>/solutions/<language>.ts   PackSolutions, downloaded when needed
 *   <stage>/slips/<language>.ts       PackSlips, read only by the checker
 *
 * No React and no "@/" imports: the checker and the tests load this file.
 */

/** A program to write, like a lesson's `make`. */
export interface CheckTask {
  id: string
  title: string
  task: string
  tests: { input: string; output: string }[]
  /** Spaces at the ends of lines count. */
  exact?: boolean
  slips: Slip[]
}
export interface BuildStep extends CheckTask {
  hints: [string, string, string]
}
/** In Prove it there are no hints; after a wrong try the reader is sent to these stops. */
export interface ProveTask extends CheckTask {
  stops: string[]
}

/** One line of the finished program's run: typed by the user, or printed, in pieces with the step (1 to 4) that adds each. */
export type RunLine = { in: string } | { out: [text: string, step: number][] }

/** What a question holds in one of its two forms. `with` fills `{=name}` in the code and in every text. */
interface Form {
  with?: Record<string, string | number>
  stdin?: string
  why?: string
}
/** Type what the program prints. */
export interface TypeForm extends Form {
  out: string
  /** What people type when they hold a wrong belief → why it is wrong. */
  wrong: Record<string, string>
}
/** Pick one. */
export interface PickForm extends Form {
  options: string[]
  answer: number
  miss: string[]
}
/** Tap the wrong line. `want` is what the program should print. */
export interface LineForm extends Form {
  want: string
}
interface Base {
  id: string
  /** Where it is taught; shown only after a wrong answer. */
  stop: string
  q: string
}
export type ProveQuestion = Base & ({ kind: 'type'; forms: [TypeForm, TypeForm] } | { kind: 'pick'; forms: [PickForm, PickForm] } | { kind: 'line'; forms: [LineForm, LineForm] })

export interface Checkpoint {
  stage: string
  /** What the finished program is good for, in one line. */
  use: string
  run: RunLine[]
  steps: [BuildStep, BuildStep, BuildStep, BuildStep]
  questions: ProveQuestion[]
  tasks: [ProveTask, ProveTask]
}

/** A question's code in one language. The checker puts it into a complete program and runs it. */
export interface QuestionCode {
  /** Functions and types, above the main program. */
  top?: string
  code: string
  /** For a line to tap: which one (from 1, `top` and the empty line after it included), what it should be, and why. */
  line?: number | number[]
  fix?: string
  why?: string
  /** For a pick: what the code prints in each form, so the answer comes from a real run. */
  prints?: [string, string]
  /** Where the answer or a reason differs in this language. */
  forms?: [Partial<TypeForm & PickForm & LineForm>, Partial<TypeForm & PickForm & LineForm>]
}
export interface CheckPack {
  lang: PlLang
  /** The first step's editor; every later step opens with the program of the step before. */
  starter: string
  /** How this language's programmers write it, per step and task. */
  idioms: Record<string, string>
  /** The two programs of Prove it. */
  tasks: Record<string, PackMake>
  questions: Record<string, QuestionCode>
}

/** Right answers needed in Prove it, of ten. Both programs must pass too. */
export const PASS = 8

/** One question as this reader meets it: its form chosen and every gap filled. */
export interface Asked {
  id: string
  stop: string
  kind: ProveQuestion['kind']
  q: string
  code: string
  stdin?: string
  why: string
  out?: string
  wrong?: Record<string, string>
  options?: string[]
  answer?: number
  miss?: string[]
  want?: string
  lines?: number[]
}
export function ask(q: ProveQuestion, own: QuestionCode | undefined, form: 0 | 1): Asked {
  const f = { ...q.forms[form], ...own?.forms?.[form] } as TypeForm & PickForm & LineForm
  const fill = (s: string) => fillInputs(s, f.with ?? {})
  const code = own ? [own.top?.trimEnd(), own.code.trimEnd()].filter(Boolean).join('\n\n') : ''
  return {
    id: q.id,
    stop: q.stop,
    kind: q.kind,
    q: fill(q.q),
    code: fill(code),
    stdin: f.stdin,
    why: fill(own?.why ?? f.why ?? ''),
    ...(q.kind === 'type' && { out: f.out, wrong: Object.fromEntries(Object.entries(f.wrong).map(([typed, reply]) => [typed, fill(reply)])) }),
    ...(q.kind === 'pick' && { options: f.options.map(fill), answer: f.answer, miss: f.miss.map(fill) }),
    ...(q.kind === 'line' && { want: f.want, lines: [own?.line ?? []].flat() }),
  }
}

const same = (s: string) => s.trim().replace(/\s+/g, ' ')
/** The reader's answer, marked: right or not, and the reply to a known wrong one. */
export function markAnswer(a: Asked, given: string | number | undefined): { ok: boolean; reply?: string } {
  if (given === undefined || given === '') return { ok: false }
  if (a.kind === 'type') {
    const typed = same(String(given))
    if (typed === same(a.out!)) return { ok: true }
    return { ok: false, reply: Object.entries(a.wrong!).find(([w]) => same(w) === typed)?.[1] }
  }
  if (a.kind === 'pick') return given === a.answer ? { ok: true } : { ok: false, reply: a.miss![given as number] }
  return { ok: a.lines!.includes(given as number) }
}

/** The finished program's run, as the last step's first test sees it. */
export const runText = (run: RunLine[]) => ({
  input: run.flatMap((l) => ('in' in l ? [l.in + '\n'] : [])).join(''),
  output: run.flatMap((l) => ('out' in l ? [l.out.map(([t]) => t).join('') + '\n'] : [])).join(''),
})

export const topicOf = (stage: string) => `checkpoint/${stage}`
/** Progress items: a step or a task, the whole of Prove it, and "knew it all": passed on the first try. */
export const itemOf = (stage: string, id: string) => `q:${topicOf(stage)}/${id}`
export const proveItem = (stage: string) => itemOf(stage, 'prove')
export const knownItem = (stage: string) => itemOf(stage, 'known')

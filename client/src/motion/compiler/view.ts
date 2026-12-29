/*
  Nexora Motion, compiler: what one kind of picture is. A view turns the data of
  a figure file and what the reader has set into a Lesson of the recorder
  (../record.ts), so the library places, routes and moves everything. A view
  never draws, never times and never writes CSS. The guide is
  docs/ui/compiler-figures.md. No React here: the notes build loads it in Node.
*/
import type { Lesson } from '../model.ts'

/** What the reader can change under a figure. Every value is a string in `Input`. */
export type Control =
  /** One line: tries as buttons, and a field for the reader's own. */
  | { kind: 'text'; key: string; label: string; tries: string[]; max: number; empty?: string }
  /** Several lines (a grammar, a program): named examples, and an editor for the reader's own. */
  | { kind: 'lines'; key: string; label: string; tries: { name: string; lines: string[] }[]; max: number }
  | { kind: 'choice'; key: string; label: string; options: [value: string, name: string][]; value?: string }
  /**
   * Steps that the reader moves earlier or later. Steps of one group never pass each other. The value is the ids in
   * their order, with a space between them; `tries` are named orders, the first one stands there when the figure opens.
   */
  | { kind: 'order'; key: string; label: string; items: { id: string; group: string; text: string }[]; tries: { name: string; order: string }[] }
  /** No button under the figure: the reader taps it in the drawing (an item of kind 'tap'). */
  | { kind: 'tap'; key: string; label: string; options: string[]; value?: string }
  | { kind: 'number'; key: string; label: string; min: number; max: number; value: number; /** One press; 1 when left out. */ step?: number }

export type Input = Record<string, string>

/** Something the reader makes; the check is exact, and a wrong answer is shown the case that breaks it. */
export interface Task {
  ask: string
  /** The program or the table it is about, printed under the question one line each. */
  lines?: string[]
  clue?: string
  /** One gap each: options to choose from, or a short answer to type. */
  gaps: { key: string; label: string; options?: string[]; max?: number }[]
  /** The right answers, for the tests: check(answer).ok must be true. */
  answer: Input
  check: (given: Input) => { ok: boolean; say: string; show?: Lesson }
}

/** A small task inside a figure with controls: it is ticked when the reader's own input reaches it. */
export interface Goal {
  ask: string
  /** Said once it is reached: what the reader has just seen, and why it is so. */
  why: string
  met: (input: Input) => boolean
  /** An input that reaches it, for the tests. */
  solution: Input
}

export interface View<D = Record<string, unknown>> {
  /** What is wrong with a file's data, before anything is run ([] when it is good). */
  problems?: (data: D) => string[]
  controls?: (data: D) => Control[]
  /** The steps for one input; a RecordLesson (records/picture.ts) is drawn as activation records. Throws an Error with a plain sentence for input it cannot take. */
  make?: (data: D, input: Input) => Lesson
  /** What to try, under the controls: at most 4. None may be reached when the figure opens. */
  goals?: (data: D) => Goal[]
  /** In place of `make`: a task. */
  task?: (data: D) => Task
}
export type Views = Record<string, View>
/** Types one view's data where the table of views holds them all. */
export const view = <D>(v: View<D>) => v as unknown as View

export interface CompilerSpec {
  kind: 'compiler'
  /** "module/name": a file in views/, and a view in it. */
  view: string
  title: string
  /** One line under the drawing: how to read it, or what to notice. */
  hint?: string
  /** 'last' rests on the finished picture (for a figure that builds something); the first step when left out. */
  rest?: 'last'
  data?: Record<string, unknown>
}

/** What the reader finds when the figure opens. */
export const firstInput = (controls: Control[]): Input =>
  Object.fromEntries(controls.map((c) => [c.key, c.kind === 'text' ? c.tries[0] : c.kind === 'lines' ? c.tries[0].lines.join('\n') : c.kind === 'choice' ? (c.value ?? c.options[0][0]) : c.kind === 'tap' ? (c.value ?? c.options[0]) : c.kind === 'order' ? c.tries[0].order : String(c.value)]))

/** Every input the figure offers without typing: each try, option and end of a range, one at a time from the first. */
export function offered(controls: Control[]): Input[] {
  const first = firstInput(controls)
  const each = (c: Control) => (c.kind === 'text' ? c.tries : c.kind === 'lines' ? c.tries.map((t) => t.lines.join('\n')) : c.kind === 'choice' ? c.options.map((o) => o[0]) : c.kind === 'tap' ? c.options : c.kind === 'order' ? c.tries.map((t) => t.order) : [String(c.min), String(c.max)])
  return [first, ...controls.flatMap((c) => each(c).filter((v) => v !== first[c.key]).map((v) => ({ ...first, [c.key]: v })))]
}

import type { Question } from '../../questions/types'
import type { PlLang } from './langs'

/*
 * One topic in one language: <topic>/in/<language>.ts (docs/languages/PLAN.md
 * §8). The topic's pages hold the shared words and name things by id; the
 * pack holds what those ids are in this language. A reader downloads only the
 * languages on screen, and adding a language adds one file.
 *
 * How to write one: AUTHORING.md, with pl-loops as the example.
 */

/** Plain text, or a part to tap: its text and its job in at most 12 words. */
export type SyntaxPart = string | [text: string, job: string]

/** How one row of a bridge reads in this language. */
export type BridgeCell =
  | {
      /** The smallest piece of code that shows it. */
      code: string
      /** How it looks, as a key shared by the languages that write it the same way ("while (c)"). */
      look: string
      /** What it does, as a key shared by the languages where it does the same; leave out when every language agrees. */
      means?: string
      /** One short sentence: what to watch for in this language. */
      note?: string
      /** Exists in this language alone. */
      only?: true
    }
  /** Missing here, with what to write instead. */
  | NotHere

export interface BridgeSide {
  /** The whole piece of code that changes shape. Lines match by content, so write it in the same order everywhere. */
  code: string
  rows: Record<string, BridgeCell>
}

export interface PackLab {
  code: string
  /** Recorded from a real run; the checker compares byte for byte. */
  out: string
  /** Where this language's prediction differs from the page's: its own options, answer or reason. */
  ask?: Partial<Ask>
}

export interface Ask {
  q: string
  options: string[]
  /** Index of the right option. */
  answer: number
  why: string
  /** Why each wrong option is wrong, in one short line; one entry per option, '' for the right one. */
  miss?: string[]
}

/**
 * A mistake that is really made, and what really happens:
 * compile: it is refused; runtime: it stops with an error; wrong: it prints
 * the wrong thing; forever: it never stops and the time limit ends it.
 */
export interface PackBreak {
  code: string
  kind: 'compile' | 'runtime' | 'wrong' | 'forever'
  /** The wrong line of `code`, counted from 1 (several, when each is a fair answer). The reader taps it before running. */
  line?: number | number[]
  /** No line is wrong, one is missing: `line` is the one it should come after. */
  missing?: true
  /** What the reader sees: the real message (paths trimmed) or the output. */
  shows: string
  /** Words the real message must contain, on any compiler version (compile and runtime). */
  match?: string
  /** One or two sentences: what the message is telling you. */
  why: string
  /** The repaired program, and what it prints. */
  fix: string
  out: string
}

/**
 * Lines to put in order. `lines` is the solution; a blank is
 * `{{right|wrong|wrong}}`. Lines with the same text can stand in for each other.
 */
export interface PackArrange {
  /** Code already in place around the lines (shown, not moved). */
  before?: string
  lines: string[]
  after?: string
  /** What the finished program prints. */
  out: string
  /** Groups of line numbers (from 0) whose order doesn't matter. */
  free?: number[][]
}

/**
 * A program of several files, and the commands that build and run it. The
 * checker writes the files into an empty folder and runs every command there.
 */
export interface PackProject {
  /** In the order of the tabs. `name` may hold folders ("shop/prices.py"). */
  files: { name: string; code: string }[]
  run: PackCommand[]
}
export interface PackCommand {
  /** A toolchain the course already uses, or the program just built (`./shop`). */
  cmd: string
  /**
   * Everything it says, from a real run. `…` stands for text that differs from
   * run to run (a time); a line of only `…` stands for any number of lines.
   */
  out: string
  /** It is meant to fail: it must end with an error. */
  fails?: true
}

export interface PackMake {
  /**
   * What the editor opens with: it runs, reads the input if that is not the point, and fails the tests. In a
   * project's later steps, the finished step before (`done.total` from ../solutions), for those who skipped it.
   */
  starter: string
  /** Shown once the tests pass: how this language's programmers write it, in at most 20 words. */
  idiom?: string
}

/**
 * A whole program in pieces that change language one by one. Written word for word, not made to agree: where the
 * same words do something else, that is the point. Joined in the page's order, the pieces are a program that prints `out`.
 */
export interface PackMove {
  pieces: Record<string, MovePiece>
  out: string
}
export interface MovePiece {
  code: string
  /** As in a bridge: a key for how it looks, and one for what it does where languages differ. */
  look: string
  means?: string
  /** The line this piece prints, from the real run. */
  says?: string
  /** One short sentence for someone who arrives from another language. */
  note?: string
}

/** Point id → a piece of the project's finished program (`after`, word for word) and a worse way to write it that works just as well. */
export type PackReview = Record<string, { before: string; after: string }>

/**
 * This language has nothing to show here (no closures in C, no reference
 * parameters in Java): one or two sentences on what to do instead. The page
 * shows them in the block's place, and the checker accepts it.
 */
export interface NotHere {
  none: true
  instead: string
}
export const isNotHere = (x: unknown): x is NotHere => !!x && typeof x === 'object' && 'none' in x

/** An animation's code and words with the reader's own input in them: `{=n}` is the value of the input n. */
export const fillInputs = (text: string, inputs: Record<string, unknown>) => text.replace(/\{=(\w+)\}/g, (all, k: string) => (k in inputs ? (Array.isArray(inputs[k]) ? (inputs[k] as unknown[]).join(', ') : String(inputs[k])) : all))

/** `words` reach the animation as run(inputs, lang, words): the code it draws inside its boxes ("n > 0"). */
export type PackAnimation = string | { code: string; words: Record<string, string> }
export const animationOf = (a: PackAnimation) => (typeof a === 'string' ? { code: a, words: {} as Record<string, string> } : a)

/**
 * Code that changes with the picture: a line `@@ <step>` ends one version of the code, and the version under it is
 * shown from the first time that step runs. `soFar` holds the steps up to the frame on screen.
 */
export const codeVersions = (code: string) =>
  code.split(/^@@ /m).map((part, i) => (i === 0 ? { from: '', code: part } : { from: part.slice(0, part.indexOf('\n')).trim(), code: part.slice(part.indexOf('\n') + 1) }))
export const codeAt = (code: string, soFar: string[]) => codeVersions(code).findLast((v) => v.from === '' || soFar.includes(v.from))!.code

export interface LangPack {
  lang: PlLang
  /** Animation id → its code, lines tagged `@step`; with the words the drawing itself shows, when it shows code. */
  animations: Record<string, PackAnimation>
  syntax: Record<string, SyntaxPart[] | NotHere>
  bridge: Record<string, BridgeSide>
  labs: Record<string, PackLab | NotHere>
  breaks: Record<string, PackBreak | NotHere>
  arrange: Record<string, PackArrange | NotHere>
  makes: Record<string, PackMake | NotHere>
  projects?: Record<string, PackProject | NotHere>
  moves?: Record<string, PackMove | NotHere>
  reviews?: Record<string, PackReview | NotHere>
  /** Question id → what it says in this language, over the shared question. `code` is shown under the prompt. */
  questions?: Record<string, QuestionIn>
}

export interface QuestionIn {
  title?: string
  code?: string
  prompt?: string
  options?: string[]
  answer?: number | string
  miss?: string[]
  accept?: string[]
  explain?: string
  hint?: string
}

/** <topic>/solutions/<language>.ts: make id → a solution that passes its tests. */
export type PackSolutions = Record<string, string>

/** <topic>/slips/<language>.ts: make id → slip id → the wrong program. Read only by the checker, never downloaded. */
export type PackSlips = Record<string, Record<string, string>>

/** A question as this language asks it. */
export function questionIn(q: Question, pack: LangPack | null, fence: string): Question {
  const own = pack?.questions?.[q.id]
  if (!own) return q
  const { code, ...rest } = own
  const prompt = own.prompt ?? q.prompt
  return { ...q, ...rest, prompt: code ? `${prompt}\n\n\`\`\`${fence}\n${code}\n\`\`\`` : prompt } as Question
}

/* ── The bridge's five labels ── */

export type BridgeLabel = 'same' | 'words' | 'trap' | 'only' | 'not'
export const BRIDGE_LABEL: Record<BridgeLabel, string> = {
  same: 'Same',
  words: 'New words',
  trap: 'Trap',
  only: 'Only here',
  not: 'Not here',
}

/** What a reader who knows `from` meets in `to`. */
export function bridgeLabel(from: BridgeCell | undefined, to: BridgeCell): BridgeLabel {
  if ('none' in to) return 'not'
  if (to.only) return 'only'
  if (!from || 'none' in from) return 'words'
  if (from.look !== to.look) return 'words'
  return (from.means ?? '') === (to.means ?? '') ? 'same' : 'trap'
}

/* ── Arrange: lines with blanks ── */

export type ArrangePiece = string | { options: string[] }
/** A line split at its blanks; a blank's first option is the right one. */
export function arrangePieces(line: string): ArrangePiece[] {
  return line
    .split(/(\{\{.*?\}\})/)
    .filter(Boolean)
    .map((p) => (p.startsWith('{{') && p.endsWith('}}') ? { options: p.slice(2, -2).split('|') } : p))
}
/** A line with every blank filled in (the right answers by default). */
export const arrangeLine = (line: string, pick: (blank: number, options: string[]) => string = (_, o) => o[0]) => {
  let n = 0
  return arrangePieces(line)
    .map((p) => (typeof p === 'string' ? p : pick(n++, p.options)))
    .join('')
}
/** The finished program. */
export const arrangeProgram = (a: PackArrange, lines = a.lines.map((l) => arrangeLine(l))) =>
  [a.before, lines.join('\n'), a.after].filter((s): s is string => s !== undefined && s !== '').join('\n')

/** Which places hold the wrong line: [] when the order is right. `order` holds line numbers. */
export function arrangeWrong(a: PackArrange, order: number[]): number[] {
  const group = (i: number) => a.free?.findIndex((g) => g.includes(i)) ?? -1
  return order.flatMap((line, place) => {
    if (line === place || a.lines[line] === a.lines[place]) return []
    return group(line) >= 0 && group(line) === group(place) ? [] : [place]
  })
}

/** What one piece of a moving program is worth. A different result is a trap, however the piece is written. */
export function moveLabel(from: MovePiece, to: MovePiece): BridgeLabel {
  if ((from.means ?? '') !== (to.means ?? '') || from.says !== to.says) return 'trap'
  return from.look === to.look ? 'same' : 'words'
}

import type { Algorithm, Lang } from './engine/types'
import type { Question } from './questions/types'
import type { StageSpec } from '@/ai/stage/spec'
import type { PlLang } from './content/languages/langs'

export type CalloutKind = 'note' | 'tip' | 'warn' | 'insight' | 'interview' | 'pitfall'

export type Block =
  | { t: 'md'; md: string }
  /**
   * An animation. `ask` pauses it on the nth frame with step id `at` (1-based,
   * default 1) and asks quiz question `q` before it plays on (docs/dsa/LESSON-FORMAT.md §2).
   */
  | { t: 'viz'; algo: string; initial?: Record<string, string>; caption?: string; ask?: { at: string; nth?: number; q: string }[] }
  /** The one thing to remember: a sentence (inline Markdown) and up to three short points. */
  | { t: 'idea'; md: string; points?: string[] }
  /**
   * Why the idea exists, in four beats (docs/teaching/FLOW.md): a real problem,
   * the obvious way, where that way hurts, and the idea that fixes it. Inline Markdown.
   */
  | { t: 'why'; title?: string; problem: string; first: string; hurts: string; idea: string }
  /** The words a beginner needs before the lesson uses them, each in plain language. */
  | { t: 'terms'; items: { term: string; md: string }[] }
  /** Where the idea is met in the real world, one line per place. */
  | { t: 'world'; items: { place: string; md: string }[] }
  /** Folded under a "Go deeper" row: proofs, derivations, edge cases and variants. */
  /** How a person gets from the problem to the method: each question to ask yourself, and what it shows (docs/teaching/FLOW.md §3). */
  | { t: 'think'; title?: string; items: { ask: string; md: string }[] }
  /** More worked examples: the question shows, the working opens on a tap (docs/teaching/FLOW.md §3). */
  | { t: 'examples'; title?: string; items: { title: string; ask: string; work: string[]; answer: string }[] }
  | { t: 'deeper'; title: string; blocks: Block[] }
  | { t: 'code'; title?: string; code: Partial<Record<Lang, string>>; note?: string }
  | { t: 'callout'; kind: CalloutKind; title?: string; md: string }
  | { t: 'complexity'; title?: string; rows: { op: string; time: string; space?: string; note?: string }[] }
  | { t: 'check'; ids: string[]; title?: string }
  | { t: 'practice'; ids: string[]; title?: string }
  | { t: 'steps'; title?: string; items: { title: string; md: string }[] }
  /** A Nexora Stage scene (2D and 3D, client/src/ai/stage/spec.ts); loaded only when a page shows one. */
  | { t: 'stage'; scene: StageSpec; caption?: string }
  /** A derivation: one line per step, each with the reason it follows from the line before. */
  | { t: 'derive'; title?: string; lines: { tex: string; why: string }[]; result?: string }
  /**
   * Python the reader can run, step through line by line, and edit. Its output
   * is recorded from a real run (scripts/ai-courses/record-python.mjs).
   * `browser: false` for code the in-browser Python cannot run (PyTorch, or a
   * feature newer than the browser's Python): it shows the recorded output only.
   * `error: true` marks an example that ends in an error on purpose (the tests
   * fail if any other example errors).
   */
  | { t: 'python'; code: string; title?: string; note?: string; stdin?: string; browser?: boolean; step?: boolean; error?: boolean }
  /**
   * Programming Languages course (docs/languages/README.md): a live example,
   * one complete program per language, with its exact recorded output. The
   * reader sees the program in the language they chose and can edit it, run
   * it and step through it in the code visualizer.
   */
  | { t: 'lab'; code: Partial<Record<PlLang, string>>; out: Partial<Record<PlLang, string>>; title?: string; note?: string; stdin?: string }
  /** The same idea in every language, side by side (cells are inline Markdown). */
  | { t: 'compare'; title?: string; rows: { aspect: string; cells: Partial<Record<PlLang, string>> }[] }
  /** Blocks shown only to readers of these languages. */
  | { t: 'only'; langs: PlLang[]; blocks: Block[] }
  /** Books and chapters to read alongside (ids from docs/ai-courses/sources/books.json). */
  | { t: 'readmore'; items: { book: string; where: string; why: string }[] }

export interface Page {
  id: string
  title: string
  summary: string
  minutes: number
  blocks: Block[]
}

export interface Topic {
  id: string
  title: string
  blurb: string
  pages: Page[]
  questions: Question[]
  /** Animations this topic's lessons embed (registered when the topic loads). */
  algorithms?: Algorithm[]
}

/** Per-topic status read by the syllabus without loading the topic itself. */
export interface TopicMeta {
  ready: boolean
  pages: number
  /** 2: rebuilt in the short, animation-first lesson format (docs/dsa/LESSON-FORMAT.md), with its text budget checked. */
  format?: 2
  /**
   * The chapter follows the teaching flow (docs/teaching/FLOW.md): every lesson opens with why, words and steps, and check-learn checks it.
   * 'full' also asks for a story animation and more worked examples in every lesson.
   */
  flow?: true | 'full'
}

export interface SyllabusEntry {
  id: string
  title: string
  blurb: string
  unit: string
  /** Lazy-loaded content; absent while the topic is still being written. */
  load?: () => Promise<Topic>
  /** Rough size, shown on the syllabus. */
  pages?: number
}

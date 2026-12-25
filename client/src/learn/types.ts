import type { Algorithm, Lang } from './engine/types'
import type { Question } from './questions/types'
import type { StageSpec } from '@/ai/stage/spec'
import type { PlLang } from './content/languages/langs'
import type { Ask } from './content/languages/pack'

export type CalloutKind = 'note' | 'tip' | 'warn' | 'insight' | 'interview' | 'pitfall'

/** A sentence (inline Markdown), or one for each language that needs its own; `any` is for the rest. */
export type Said = string | ({ any?: string } & Partial<Record<PlLang, string>>)

/** One step of a worked example: what happens and why, what the values are after it, and what it prints. */
export type TryItem = { title: Said; ask: Said; answer: Said } & ({ work: Said[] } | { algo: string; input: Record<string, string> })
/** One step of a written example. */
export interface WorkedRow {
  do: Said
  /** Name → value after this step. */
  now?: Record<string, string>
  /** The lines this step prints. */
  out?: Said
}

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
  /** How a person gets from the problem to the method: each question to ask yourself, and what it shows (docs/teaching/FLOW.md §3). */
  | { t: 'think'; title?: string; items: { ask: string; md: string }[] }
  /** More worked examples: the question shows, the working opens on a tap (docs/teaching/FLOW.md §3). */
  | { t: 'examples'; title?: string; items: { title: string; ask: string; work: string[]; answer: string }[] }
  /** A closed "Go deeper" fold: proofs, derivations, edge cases, variants, details, history, sources. */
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
  /*
   * The languages course's lesson format (docs/languages/PLAN.md §5). Each of
   * these names something by `id`; what it is in the reader's language comes
   * from the topic's pack (content/languages/pack.ts).
   */
  /** One piece of code taken apart: tap a part, it says its job. */
  | { t: 'syntax'; id: string; title?: string }
  /** The same code in another language: it changes shape piece by piece, each difference labelled. */
  | { t: 'bridge'; id: string; /** Opens in the language picked for the whole stop, and picks it (the stop about moving on). */ next?: true; title?: string; rows: { id: string; name: string }[] }
  /** A program to predict, then run. */
  | { t: 'lab'; id: string; title: string; ask: Ask; stdin?: string }
  /** A common mistake: tap the line that is wrong, run it, read the real message, see the fix. `title` and `say` never give it away. */
  | { t: 'breakit'; id: string; title: string; /** What should come out, so that the reader can tell what is wrong. */ say?: Said; stdin?: string }
  /** A program of several files: read each one, then the commands that build and run it and what they really print. */
  | { t: 'project'; id: string; title: string; say?: string }
  /** Shuffled lines to put in order, some with a blank to fill. */
  | { t: 'arrange'; id: string; title: string; goal: string; stdin?: string }
  /** A small program to write, judged on several inputs. */
  | { t: 'make'; id: string; /** The step before, in a project: the editor opens with the student's own program from there, else with `starter`. */ from?: string; /** Written in the reader's next language, with the finished program in their own beside it. */ translate?: true; title: string; task: string; /** `input: ''` for a program that reads nothing. */ tests: { input: string; output: string }[]; /** Spaces at the ends of lines count (star patterns). */ exact?: boolean; /** Reading input is not taught yet at this stop, so the task has none. */ noInput?: true; hints: [string, string, string]; /** Mistakes students make here, each with its own reply. */ slips?: Slip[] }
  /** A whole program that turns into another language piece by piece; `ask` where the reader first says whether it does the same there. */
  | { t: 'move'; id: string; title: string; say?: string; pieces: { id: string; name: string; ask?: true }[] }
  /** The end of a project: what can be counted in the student's own program (`make`, its last step), then questions a reader would ask, each with a piece of our program before and after. */
  | { t: 'review'; id: string; title: string; make: string; points: { id: string; ask: string }[] }
  /** A way into another stop or a track's chapter, for readers of these languages; hidden until that topic is written. */
  | { t: 'door'; topic: string; langs?: PlLang[]; say: string }
  /*
   * The ten steps (docs/languages/PLAN.md §5): what stands around the beats, so that a first-time reader knows why
   * the idea exists before meeting its syntax. Short points only; every sentence may differ by language (`Said`).
   */
  /** Opens the page: an everyday problem, what people did before and what went wrong, the idea in simple words, and every term the page needs. */
  | { t: 'start'; title: string; scene: Said; /** Owed on a stop's first page. */ before?: Said; trouble?: Said; idea: Said; /** The picture: [icon (ui/pl/icons.ts), everyday thing, its place in the program]. */ like: [icon: string, thing: Said, place: Said][]; /** Where the comparison stops being true, if it could mislead. */ but?: Said; /** [term, meaning], for terms first met here. */ terms?: [Said, Said][] }
  /**
   * Opens a stage of the path or a language's track, on its first page only: why this part of programming exists, what it is
   * made of ([icon, label, text]), and what each stop adds ([its name, what you can do after it]).
   */
  | { t: 'opening'; title: string; points: [icon: string, label: Said, text: Said][]; stops: [name: string, then: Said][] }
  /** The path from the problem to the code: a question you can ask yourself, and what it shows. The last answer is the method, by its name. */
  | { t: 'reason'; title?: string; steps: [ask: Said, answer: Said][] }
  /** More examples from other settings: the question shows, the working opens on a tap. With `algo`, that animation works it out from `input`. */
  | { t: 'tries'; title?: string; items: TryItem[] }
  /** The rule as numbered steps, each with the reason it is there. */
  | { t: 'recipe'; title: string; steps: [act: Said, why: Said][] }
  /**
   * A second example, one step at a time. `algo`: the rows are worked out by that animation from `input`, so they
   * can't be wrong. `lab`: the rows are written, under a lab the page has already shown, and the lines they print
   * together are what the lab prints.
   */
  | { t: 'worked'; title: string; goal: Said; algo: string; input: Record<string, string> }
  | { t: 'worked'; title: string; goal: Said; lab: string; rows: WorkedRow[] }
  /** Where the idea earns its place: [where, what it does there], and when something else is better. */
  | { t: 'use'; title?: string; good: [where: Said, how: Said][]; avoid: Said[] }
  /** Before the questions: [mistake, what you then see, what to do instead], then the page in a few points for someone revising. */
  | { t: 'recap'; mistakes: [wrong: Said, seen: Said, right: Said][]; points: Said[] }
  /** Books and chapters to read alongside (ids from docs/ai-courses/sources/books.json). */
  | { t: 'readmore'; items: { book: string; where: string; why: string }[] }

/**
 * A known mistake in a `make`: when a student's program prints exactly this,
 * they get this reply. The wrong program itself, in every language, is in
 * slips/<language>.ts, and the checker runs it.
 */
export interface Slip {
  id: string
  /**
   * What it prints for each test, in order; null for a test it never finishes;
   * `{ stops }` for a test it ends with an error, with a word its message holds
   * (one for every language, or one for each).
   */
  out: (string | null | { stops: string | Partial<Record<PlLang, string>> })[]
  /** At most 25 words: what the output shows, and where to look. Never the answer. */
  say: string
  /** Only in these languages. */
  langs?: PlLang[]
}

export interface Page {
  id: string
  title: string
  summary: string
  /** Left out in the languages course: worked out from the blocks (minutes.ts). */
  minutes?: number
  /** Course words (words.ts) that mean something else on this page, so they are not underlined: 'key' where it is a lock's. */
  plainWords?: string[]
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
  /** 2: the second lesson format, which turns its checks on (DSA: docs/dsa/LESSON-FORMAT.md; languages: content/languages/AUTHORING.md). */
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

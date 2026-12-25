/*
  The syntax atlas (docs/languages/PLAN.md §2, PARTS.md parts 20 and 21): one
  file per language in learn/content/languages/atlas/<language>.ts, named by
  the judge's id, found here by folder. A language is on the site once its file
  is there and says `ready`.

    const ruby: AtlasLanguage = {
      ready: true,
      version: '3.4',
      line: 'Everything is an object, and code reads like English.',
      about: { why: 'What people did before.', use: 'Where it runs.', not: 'When to choose another.' },
      docs: [{ label: 'Ruby documentation', href: 'https://docs.ruby-lang.org/en/3.4/' }],
      stops: {
        'pl-loops': { code: "3.times { |i| puts i }", out: '0\n1\n2', note: 'Blocks do the repeating; for is rare.' },
        'pl-bits': { none: 'What to write instead, when the idea is missing.' },
      },
    }
    export default ruby

  Every program is run by the real compiler or interpreter, and has to print
  exactly this: node scripts/languages/atlas/verify.mjs <language>. The rules
  (lengths, every stop there) are in scripts/languages/atlas/shape.mjs.
*/
export interface AtlasProgram {
  code: string
  /** Other files the program needs, shown under it. */
  files?: { name: string; code: string }[]
  /** What is typed in while it runs. */
  in?: string
  /** What the program prints, exactly. "…" stands for a part that changes with every run. */
  out?: string
  /** The real error message, when the program is meant to stop with one. */
  err?: string
  /** One line: what is different here. */
  note: string
}
export type AtlasStop = AtlasProgram | { none: string }

export interface AtlasLanguage {
  /** Every program on the page has been run by the language's real compiler or interpreter. */
  ready: boolean
  /** The version that ran them; the check reads it from the compiler. */
  version: string
  /** One line on the language. */
  line: string
  /** So a first-time reader knows what the language is for. Each at most 150 characters. */
  about: {
    /** What people did before, and what went wrong. */
    why: string
    /** Real places where it runs. */
    use: string
    /** When another language is the better choice. */
    not: string
  }
  /** The official documents the page was checked against. */
  docs: { label: string; href: string }[]
  /** Topic id → the stop in this language; a published page has every stop of the path. */
  stops: Record<string, AtlasStop>
}

const FILES = import.meta.glob<{ default: AtlasLanguage }>('../../../learn/content/languages/atlas/*.ts')
const idOf = (file: string) => file.slice(file.lastIndexOf('/') + 1, -3)

export const ATLAS_IDS: readonly string[] = Object.keys(FILES).map(idOf)
export const loadAtlas = (id: string): Promise<AtlasLanguage> => {
  const file = Object.keys(FILES).find((f) => idOf(f) === id)
  return file ? FILES[file]().then((m) => m.default) : Promise.reject(new Error(`${id} has no atlas page`))
}

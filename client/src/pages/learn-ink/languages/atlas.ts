/*
  The syntax atlas (docs/languages/PLAN.md §2, PARTS.md parts 20 and 21): one
  file per language in learn/content/languages/atlas/<language>.ts, named by
  the judge's id, found here by folder. A language is on the site once its file
  is there and says `ready`.

    const ruby: AtlasLanguage = {
      ready: true,
      line: 'Everything is an object, and code reads like English.',
      stops: {
        'pl-loops': { code: "3.times { |i| puts i }", out: '0\n1\n2', note: 'Blocks do the repeating; for is rare.' },
        'pl-bits': { none: 'What to write instead, when the idea is missing.' },
      },
    }
    export default ruby
*/
export type AtlasStop =
  | { code: string; /** What the program prints, exactly. */ out: string; /** One line: what is different here. */ note: string }
  | { none: string }

export interface AtlasLanguage {
  /** Every program on the page has been run by the language's real compiler or interpreter. */
  ready: boolean
  /** One line on the language. */
  line: string
  /** Topic id → the stop in this language; a stop left out isn't shown. */
  stops: Record<string, AtlasStop>
}

const FILES = import.meta.glob<{ default: AtlasLanguage }>('../../../learn/content/languages/atlas/*.ts')
const idOf = (file: string) => file.slice(file.lastIndexOf('/') + 1, -3)

export const ATLAS_IDS: readonly string[] = Object.keys(FILES).map(idOf)
export const loadAtlas = (id: string): Promise<AtlasLanguage> => {
  const file = Object.keys(FILES).find((f) => idOf(f) === id)
  return file ? FILES[file]().then((m) => m.default) : Promise.reject(new Error(`${id} has no atlas page`))
}

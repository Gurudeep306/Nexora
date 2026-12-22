/*
  The addresses of the languages (docs/languages/PLAN.md §7):
  /learn/languages/<language>. Topic ids all start with pl-, so a language and
  a topic never share an address. Pure data, light enough for the router.
*/

/** Languages with the whole path: the course's id → its address. */
const FULL: Record<string, string> = {
  python: 'python', c: 'c', cpp: 'cpp', java: 'java', js: 'javascript', go: 'go', rust: 'rust', ts: 'typescript', csharp: 'csharp', kotlin: 'kotlin', swift: 'swift',
}

/** The syntax atlas: every other language the site runs, by the judge's id (src/judge.js), in the order parts 20 and 21 write them. */
export const ATLAS_LANGS: Record<string, string> = {
  ruby: 'Ruby', php: 'PHP', perl: 'Perl', lua: 'Lua', shell: 'Shell', r: 'R', scala: 'Scala', dart: 'Dart', powershell: 'PowerShell', julia: 'Julia',
  fsharp: 'F#', groovy: 'Groovy', objectivec: 'Objective-C', haskell: 'Haskell', ocaml: 'OCaml', clojure: 'Clojure', scheme: 'Scheme',
  commonlisp: 'Common Lisp', elixir: 'Elixir', pascal: 'Pascal', d: 'D', nim: 'Nim', zig: 'Zig', crystal: 'Crystal', tcl: 'Tcl',
}

export const HOME = '/learn/languages'
export const languageHref = (id: string) => `${HOME}/${FULL[id] ?? id}`
export const LANGUAGE_SLUGS: readonly string[] = [...Object.values(FULL), ...Object.keys(ATLAS_LANGS)]
/** The course's id for an address ("javascript" → "js"); null for an atlas language or anything else. */
export const fullLangOf = (slug: string): string | null => Object.keys(FULL).find((k) => FULL[k] === slug) ?? null

const NAMES: Record<string, string> = { ...ATLAS_LANGS, python: 'Python', c: 'C', cpp: 'C++', java: 'Java', javascript: 'JavaScript', go: 'Go', rust: 'Rust', typescript: 'TypeScript', csharp: 'C#', kotlin: 'Kotlin', swift: 'Swift' }
/** A language's name from its address; undefined for a topic. */
export const languageName = (slug: string): string | undefined => NAMES[slug]

/** Subjects of Courses that this course teaches (the subject's id → the language's address). Their own pages have no lessons; these do. */
const SUBJECTS: Record<string, string> = { python: 'python', c: 'c', cpp: 'cpp', java: 'java', javascript: 'javascript', go: 'go', rust: 'rust' }
export const subjectLanguageHref = (subject: string): string | null => (SUBJECTS[subject] ? `${HOME}/${SUBJECTS[subject]}` : null)

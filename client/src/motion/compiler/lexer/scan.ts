/*
  Nexora Motion, compiler, chapter 2: the scanner. It cuts a line of C or Pascal
  into tokens by longest match, and says where and why it is stuck. The same
  rules are written again in content/gate-notes/_checks/cd/_lib02.py, and
  tests/compiler-scanner.test.js compares the two.

  The patterns are the simple ones of the textbooks: a number is digits with an
  optional fraction, so `2x` is the number 2 and then the name x.
*/
export type Kind = 'keyword' | 'name' | 'number' | 'string' | 'character' | 'operator' | 'mark'
/** What is cut off but handed to nobody. */
export type Skipped = 'space' | 'comment'
export interface Piece {
  kind: Kind | Skipped
  text: string
  /** Index of its first character. */
  at: number
}
export interface Stuck {
  at: number
  text: string
  why: string
}
export interface Scan {
  /** Every piece in order, with the skipped ones. */
  pieces: Piece[]
  tokens: Piece[]
  /** The place where no token fits; the scan ends there. */
  stuck: Stuck | null
}
export type Language = 'c' | 'pascal'

const WORDS: Record<Language, Set<string>> = {
  c: new Set('auto break case char const continue default do double else enum extern float for goto if int long register return short signed sizeof static struct switch typedef union unsigned void volatile while'.split(' ')),
  pascal: new Set('and array begin case const div do downto else end for function goto if in label mod nil not of or packed procedure program record repeat set then to type until var while with'.split(' ')),
}
const SIGNS: Record<Language, string[]> = {
  c: '<<= >>= ... -> ++ -- << >> <= >= == != && || += -= *= /= %= &= |= ^= + - * / % = < > ! & | ^ ~ ? : .'.split(' '),
  pascal: ':= <> <= >= .. + - * / = < > ^ . :'.split(' '),
}
const MARKS: Record<Language, string> = { c: '(){}[],;', pascal: '()[],;' }

/** A comment that starts at i, up to its end; null when none starts there, 'open' when it never ends. */
function comment(s: string, i: number, lang: Language): string | null | 'open' {
  const pairs: [string, string][] = lang === 'c' ? [['/*', '*/']] : [['{', '}'], ['(*', '*)']]
  if (lang === 'c' && s.startsWith('//', i)) return s.slice(i).split('\n')[0]
  for (const [a, b] of pairs)
    if (s.startsWith(a, i)) {
      const end = s.indexOf(b, i + a.length)
      return end < 0 ? 'open' : s.slice(i, end + b.length)
    }
  return null
}

/** A quoted piece that starts at i, or 'open' when its line ends first. */
function quoted(s: string, i: number, lang: Language): string | 'open' {
  const q = s[i]
  /** In Pascal '' may be a whole string or the first half of a doubled quote: kept in case the longer reading fails. */
  let whole = 0
  for (let j = i + 1; j < s.length && s[j] !== '\n'; j++) {
    if (lang === 'c' && s[j] === '\\') j++
    // Pascal writes a quote inside a string twice: 'it''s'.
    else if (lang === 'pascal' && s[j] === q && s[j + 1] === q) whole = ++j
    else if (s[j] === q) return s.slice(i, j + 1)
  }
  return whole ? s.slice(i, whole) : 'open'
}

export function scan(s: string, lang: Language = 'c'): Scan {
  const pieces: Piece[] = []
  let i = 0
  const done = (stuck: Stuck | null): Scan => ({ pieces, tokens: pieces.filter((p) => p.kind !== 'space' && p.kind !== 'comment'), stuck })
  while (i < s.length) {
    const c = s[i]
    const rest = s.slice(i)
    const take = (kind: Piece['kind'], text: string) => {
      pieces.push({ kind, text, at: i })
      i += text.length
    }
    const blank = /^\s+/.exec(rest)
    if (blank) {
      take('space', blank[0])
      continue
    }
    const note = comment(s, i, lang)
    if (note === 'open') return done({ at: i, text: rest, why: 'The comment is never closed, so it swallows everything to the end.' })
    if (note) {
      take('comment', note)
      continue
    }
    const word = /^[A-Za-z_][A-Za-z_0-9]*/.exec(rest)
    if (word) {
      take(WORDS[lang].has(lang === 'pascal' ? word[0].toLowerCase() : word[0]) ? 'keyword' : 'name', word[0])
      continue
    }
    // In Pascal 1..9 is a range, so a dot belongs to the number only before a digit.
    const num = (lang === 'c' ? /^(0[xX][0-9A-Fa-f]+|(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?)/ : /^\d+(\.\d+)?([eE][+-]?\d+)?/).exec(rest)
    if (num) {
      take('number', num[0])
      continue
    }
    if (c === "'" || (c === '"' && lang === 'c')) {
      const q = quoted(s, i, lang)
      if (q === 'open') return done({ at: i, text: rest.split('\n')[0], why: `The ${c} is never closed before the line ends, so no token can be made.` })
      if (lang === 'c' && c === "'" && q.length === 2) return done({ at: i, text: q, why: 'A character constant needs a character between its quotes.' })
      take(c === "'" && lang === 'c' ? 'character' : 'string', q)
      continue
    }
    const sign = SIGNS[lang].find((x) => rest.startsWith(x))
    if (sign) {
      take('operator', sign)
      continue
    }
    if (MARKS[lang].includes(c)) {
      take('mark', c)
      continue
    }
    return done({ at: i, text: c, why: `No token of ${lang === 'c' ? 'C' : 'Pascal'} starts with ${c}, and no longer token holds it here.` })
  }
  return done(null)
}

export const KIND_NAME: Record<Piece['kind'], string> = { keyword: 'keyword', name: 'name', number: 'number', string: 'string', character: 'character constant', operator: 'operator', mark: 'punctuation mark', space: 'blank', comment: 'comment' }

/** Every sign of a language, longest first. */
export const signsOf = (lang: Language) => SIGNS[lang]
export const isWord = (w: string, lang: Language) => WORDS[lang].has(lang === 'pascal' ? w.toLowerCase() : w)

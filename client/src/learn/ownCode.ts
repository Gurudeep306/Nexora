import type { PlLang } from './content/languages/langs'

/*
  What can be counted about a student's own program: its longest function, the
  lines that stand there twice, and names of one letter. These are facts to
  look at, not a mark: nothing here says whether the code is good.
*/

export interface OwnCode {
  /** The longest function, or the code outside all functions (name null). */
  longest: { name: string | null; lines: number }
  /** The longest run of lines found in two places, by line number from 1. */
  twice: { first: number; second: number; lines: number } | null
  /** Names of one letter that the program itself makes. Counters and places on a map don't count. */
  letters: string[]
}

/** Letters everyone reads at once: counters, a row and a column, a character. */
const USUAL = new Set(['i', 'j', 'k', 'n', 'r', 'c', '_'])
/** Shorter lines are alike by accident ("continue", "i++"). */
const LONG_ENOUGH = 24

/** The program without the text inside its quotes and without its comments; every line keeps its number. */
export function bare(code: string, lang: PlLang): string[] {
  let out = ''
  let i = 0
  const skipTo = (end: number) => {
    out += code.slice(i, end).replace(/[^\n]/g, '')
    i = end
  }
  while (i < code.length) {
    const two = code.slice(i, i + 2)
    const ch = code[i]
    if (lang === 'python' ? ch === '#' : two === '//') {
      const end = code.indexOf('\n', i)
      skipTo(end < 0 ? code.length : end)
    } else if (lang !== 'python' && two === '/*') {
      const end = code.indexOf('*/', i + 2)
      skipTo(end < 0 ? code.length : end + 2)
    } else if (ch === "'" && lang === 'rust' && !/^'(\\.[^']*|[^\\'])'/.test(code.slice(i, i + 12))) {
      out += ch // a lifetime such as 'a, not a character
      i++
    } else if (ch === '"' || ch === "'" || ch === '`') {
      const triple = lang === 'python' && code.slice(i, i + 3) === ch.repeat(3)
      const quote = triple ? ch.repeat(3) : ch
      let end = i + quote.length
      while (end < code.length && code.slice(end, end + quote.length) !== quote) end += code[end] === '\\' ? 2 : 1
      out += '"'
      skipTo(Math.min(code.length, end + quote.length))
      out += '"'
    } else {
      out += ch
      i++
    }
  }
  return out.split('\n')
}

/** How a function begins, with its name in the first group that matches. */
const HEAD: Partial<Record<PlLang, RegExp>> = {
  python: /^\s*def\s+(\w+)/,
  js: /^\s*(?:export\s+)?(?:async\s+)?function\s+(\w+)|^\s*(?:const|let)\s+(\w+)\s*=\s*(?:async\s*)?(?:\([^)]*\)|\w+)\s*=>/,
  go: /^func\s+(?:\([^)]*\)\s*)?(\w+)/,
  rust: /^\s*(?:pub\s+)?fn\s+(\w+)/,
  java: /^\s+(?:(?:public|private|protected|static|final)\s+)*[\w<>[\], .]+\s+(\w+)\s*\([^;]*$/,
  c: /^(?!\s|else|return|typedef|struct)[\w\s*]+?\b(\w+)\s*\([^;]*$/,
  cpp: /^(?!\s|else|return|using|namespace)[\w\s:<>,*&]+?\b(\w+)\s*\([^;]*$/,
}

interface Piece {
  name: string
  from: number
  to: number
}

/** Every function, by the numbers of its lines (from 0). */
function functions(lines: string[], lang: PlLang): Piece[] {
  const out: Piece[] = []
  const head = HEAD[lang]
  if (!head) return out
  for (let i = 0; i < lines.length; i++) {
    const m = head.exec(lines[i])
    const name = m?.[1] ?? m?.[2]
    if (!name || ['if', 'for', 'while', 'switch', 'catch', 'new'].includes(name)) continue
    if (lang === 'java' && /\bnew\b|=/.test(lines[i].split('(')[0])) continue
    let to = i
    if (lang === 'python') {
      const indent = lines[i].search(/\S/)
      for (let j = i + 1; j < lines.length && (!lines[j].trim() || lines[j].search(/\S/) > indent); j++) if (lines[j].trim()) to = j
    } else {
      let depth = 0
      let opened = false
      for (let j = i; j < lines.length; j++) {
        for (const ch of lines[j]) {
          if (ch === '{') {
            depth++
            opened = true
          } else if (ch === '}') depth--
        }
        to = j
        if (opened ? depth <= 0 : lang === 'js' && !/[,([=>]\s*$/.test(lines[j])) break
      }
    }
    out.push({ name, from: i, to })
  }
  return out
}

/** Names of one letter the program makes: declared, looped over, or taken in. */
function lettersOf(lines: string[], lang: PlLang): string[] {
  const found = new Set<string>()
  const add = (s?: string) => {
    for (const w of s?.match(/[A-Za-z_]\w*/g) ?? []) if (w.length === 1 && !USUAL.has(w)) found.add(w)
  }
  for (const line of lines) {
    // A comparison is two short names by custom, `(a, b) => …`, and so is what a one-line function takes in.
    if (/sort|=>|->|lambda|cmp|\|[^|]*\|/i.test(line) && !/^\s*(pub )?fn\b/.test(line)) continue
    if (/^\s*a, b :=/.test(line)) continue
    if (lang === 'python') {
      add(/^\s*([\w, ]+?)\s*=(?!=)/.exec(line)?.[1])
      add(/\bfor\s+([\w, ()]+?)\s+in\b/.exec(line)?.[1])
      add(/^\s*def\s+\w+\(([^)]*)\)/.exec(line)?.[1])
    } else if (lang === 'js') {
      add(/\b(?:let|const|var)\s+([\w[\], {}]+?)\s*(?:=|of\b|;|$)/.exec(line)?.[1])
      add(/\bfunction\s+\w+\(([^)]*)\)/.exec(line)?.[1])
    } else if (lang === 'go') {
      add(/^\s*(?:for\s+|if\s+)?([\w, ]+?)\s*:=/.exec(line)?.[1])
      add(/^\s*var\s+([\w, ]+?)\s+\S/.exec(line)?.[1])
      add(/^func\s+\w+\(([^)]*)\)/.exec(line)?.[1]?.replace(/(\w+)\s+[^,]+/g, '$1'))
    } else if (lang === 'rust') {
      add(/\blet\s+(?:mut\s+)?\(?((?:mut\s+)?\w+(?:\s*,\s*(?:mut\s+)?\w+)*)/.exec(line)?.[1])
      add(/\bfor\s+([\w, ()&]+?)\s+in\b/.exec(line)?.[1])
      add(/\bfn\s+\w+(?:<[^>]*>)?\(([^)]*)\)/.exec(line)?.[1]?.replace(/(\w+)\s*:\s*[^,]+/g, '$1'))
    } else {
      // Type, then name: int x, const std::string& s, char *w.
      for (const m of line.matchAll(/\b(?:int|long|size_t|double|float|bool|boolean|char|auto|String|string|var)\b[\s*&]*(?:\[\])?\s*\b([A-Za-z_])\b(?=\s*(?:=|;|,|\)|:|\[|$))/g)) add(m[1])
    }
  }
  return [...found]
}

export function lookAt(code: string, lang: PlLang): OwnCode {
  const source = code.replace(/\s+$/, '').split('\n')
  const lines = bare(code.replace(/\s+$/, ''), lang)
  const all = functions(lines, lang)
  const real = (from: number, to: number) => lines.slice(from, to + 1).filter((l) => l.trim()).length
  // A function inside another one belongs to it.
  const outer = all.filter((f) => !all.some((g) => g !== f && g.from <= f.from && g.to >= f.to))
  let longest: OwnCode['longest'] = { name: null, lines: 0 }
  if (lang === 'python' || lang === 'js') {
    const outside = lines.filter((l, i) => l.trim() && !/^\s*(import|from)\b/.test(l) && !outer.some((f) => i >= f.from && i <= f.to)).length
    longest = { name: null, lines: outside }
  }
  for (const f of outer) if (real(f.from, f.to) > longest.lines) longest = { name: f.name, lines: real(f.from, f.to) }

  let twice: OwnCode['twice'] = null
  const same = (a: number, b: number) => source[a]?.trim() === source[b]?.trim() && /\w/.test(lines[a] ?? '')
  for (let a = 0; a < source.length; a++)
    for (let b = a + 1; b < source.length; b++) {
      if (!same(a, b) || same(a - 1, b - 1)) continue
      let n = 1
      while (a + n < b && same(a + n, b + n)) n++
      const letters = source.slice(a, a + n).join('').replace(/\s/g, '').length
      // One loop or question alone, written twice, often has two different bodies.
      if (n === 1 && /^\s*(for|while|if)\b/.test(source[a])) continue
      if (letters < LONG_ENOUGH * (n > 1 ? 1.5 : 1)) continue
      if (!twice || n > twice.lines) twice = { first: a + 1, second: b + 1, lines: n }
    }
  return { longest, twice, letters: lettersOf(lines, lang) }
}

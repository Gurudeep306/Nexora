/* A statement as coloured pieces, for the drawings and for the text of a lesson. */
import { KEYWORDS } from './keywords.ts'
import { tokens } from './tokens.ts'

export interface Bit { from: number; to: number; cls: string }

export function bits(sql: string): Bit[] {
  const out: Bit[] = []
  const add = (from: number, to: number, cls: string) => {
    const last = out.at(-1)
    if (from >= to) return
    // Neighbours of one colour on one line are one piece of text.
    if (last && last.cls === cls && !sql.slice(last.to, from).trim() && !sql.slice(last.from, to).includes('\n')) last.to = to
    else out.push({ from, to, cls })
  }
  /** What stands between two words: spaces, or a comment. */
  const between = (from: number, to: number) => {
    for (const m of sql.slice(from, to).matchAll(/--[^\n]*|\/\*[^]*?\*\/|\S+/g)) {
      let at = from + m.index
      for (const l of m[0].split('\n')) {
        add(at, at + l.length, 'sq-quiet')
        at += l.length + 1
      }
    }
  }
  let at = 0
  for (const t of tokens(sql)) {
    between(at, t.from)
    add(t.from, t.to, t.k === 'word' ? (KEYWORDS.has(t.v) ? 'sq-key' : 'sq-name') : t.k === 'string' || t.k === 'number' ? 'sq-value' : t.k === 'quoted' ? 'sq-name' : 'sq-quiet')
    at = t.to
  }
  between(at, sql.length)
  return out
}

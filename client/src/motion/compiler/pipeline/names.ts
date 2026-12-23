/*
  Nexora Motion, compiler, chapter 1: the symbol table. Declarations fill it, uses read it, and nested blocks search it
  from the inside out. Checked against _checks/cd/_lib01.py.
*/
import { scan, type Piece } from '../lexer/scan.ts'

export const BYTES: Record<string, number> = { char: 1, int: 4, float: 4, double: 8 }

export type Line =
  | { k: 'open' | 'close' }
  | { k: 'decl'; type: string; names: Piece[]; uses: Piece[] }
  | { k: 'use'; uses: Piece[] }

/** Each line is a brace, a declaration or a statement that uses names. */
export function readLines(lines: string[]): Line[] {
  let depth = 0
  return lines.map((text) => {
    const { tokens, stuck } = scan(text, 'c')
    if (stuck) throw new Error(stuck.why)
    if (tokens.length === 1 && tokens[0].text === '{') {
      depth++
      return { k: 'open' }
    }
    if (tokens.length === 1 && tokens[0].text === '}') {
      if (--depth < 0) throw new Error('A } closes a block that was never opened.')
      return { k: 'close' }
    }
    if (tokens.some((t) => '{}'.includes(t.text))) throw new Error('Give every { and } a line of its own.')
    if (BYTES[tokens[0]?.text]) {
      const names: Piece[] = []
      const uses: Piece[] = []
      let value = false
      for (const t of tokens.slice(1)) {
        if (t.text === '=') value = true
        else if (t.text === ',') value = false
        else if (t.kind === 'name') (value ? uses : names).push(t)
        else if (!value && t.text !== ';') throw new Error('Declare plain variables only, such as int x, y;')
      }
      if (!names.length) throw new Error('A declaration needs a name.')
      return { k: 'decl', type: tokens[0].text, names, uses }
    }
    return { k: 'use', uses: tokens.filter((t) => t.kind === 'name') }
  })
}

export interface Binding {
  line: number
  name: string
  /** The line of the declaration it means, or null when there is none. */
  to: number | null
  /** How many tables were searched. */
  tables: number
}
/** Every use of a name and the declaration it means: the nearest enclosing block wins. */
export function bindings(lines: string[]): Binding[] {
  const scopes: Map<string, number>[] = [new Map()]
  const out: Binding[] = []
  const look = (name: string, line: number) => {
    for (let i = scopes.length - 1; i >= 0; i--) if (scopes[i].has(name)) return void out.push({ line, name, to: scopes[i].get(name)!, tables: scopes.length - i })
    out.push({ line, name, to: null, tables: scopes.length })
  }
  readLines(lines).forEach((l, i) => {
    if (l.k === 'open') scopes.push(new Map())
    else if (l.k === 'close') scopes.pop()
    else if ('uses' in l) {
      l.uses.forEach((u) => look(u.text, i + 1))
      if (l.k === 'decl') l.names.forEach((n) => scopes[scopes.length - 1].set(n.text, i + 1))
    }
  })
  return out
}

/** The offsets of the variables: one behind the other, each at a multiple of its size. */
export function offsets(types: string[]): number[] {
  let at = 0
  return types.map((t) => {
    const n = BYTES[t]
    at = Math.ceil(at / n) * n
    const here = at
    at += n
    return here
  })
}

/** Where a name goes in a small hash table: its letters added up (a = 1), and the remainder. */
export const hashOf = (name: string, buckets: number) => [...name.toLowerCase()].reduce((s, c) => s + (c >= 'a' && c <= 'z' ? c.charCodeAt(0) - 96 : Number(c) || 0), 0) % buckets

/*
  Adapter: parsing JavaScript with acorn (MIT, pinned; TECH.md §4). jsrun's
  instrumentation pass reads ESTree nodes through this file only, and its
  reader (jsrun/core/read.ts) the program's words.
*/
import { parse, tokenizer } from 'acorn'

/** An ESTree node, loosely typed: the instrumentation reads and rewrites it by its `type`. */
// oxlint-disable-next-line typescript/no-explicit-any -- ESTree nodes are open-ended records
export type EsNode = { type: string; start: number; end: number; loc?: { start: { line: number; column: number }; end: { line: number; column: number } } } & Record<string, any>

export interface ParseOptions {
  /** an ES module (import/export, always strict) or a classic script */
  module: boolean
}

/**
 * Parses with the program's own rules: modules are strict, scripts follow
 * their own "use strict" directives (RISKS.md R5: never accept code the
 * engine would reject). Throws SyntaxError with a line and column.
 */
export function parseProgram(source: string, { module }: ParseOptions): EsNode {
  return parse(source, {
    ecmaVersion: 'latest',
    sourceType: module ? 'module' : 'script',
    locations: true,
    allowHashBang: true,
    allowReturnOutsideFunction: false,
    allowAwaitOutsideFunction: false,
  }) as unknown as EsNode
}

/** One word of a program as acorn's tokenizer reads it: its token type's label ('name', 'num', 'string', '+/-'…), whether it is a keyword, its text and place. */
export interface Token {
  type: string
  keyword: boolean
  text: string
  line: number
  col: number
}

/** A program's words, in order, with the same rules as parseProgram. Throws SyntaxError at a character no word can start with. */
export function tokenize(source: string, { module }: ParseOptions): Token[] {
  const out: Token[] = []
  for (const t of tokenizer(source, { ecmaVersion: 'latest', sourceType: module ? 'module' : 'script', locations: true, allowHashBang: true })) {
    out.push({ type: t.type.label, keyword: !!t.type.keyword, text: source.slice(t.start, t.end), line: t.loc?.start.line ?? 1, col: (t.loc?.start.column ?? 0) + 1 })
  }
  return out
}

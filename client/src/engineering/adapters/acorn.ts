/*
  Adapter: parsing JavaScript with acorn (MIT, pinned; TECH.md §4). jsrun's
  instrumentation pass reads ESTree nodes through this file only.
*/
import { parse } from 'acorn'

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

/*
  Adapter: printing ESTree back to JavaScript with astring (MIT, pinned;
  TECH.md §4).
*/
import { generate } from 'astring'
import type { EsNode } from './acorn.ts'

export function printProgram(ast: EsNode): string {
  return generate(ast as unknown as Parameters<typeof generate>[0])
}

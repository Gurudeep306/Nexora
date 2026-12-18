/*
  The browser's grammars: web-tree-sitter when a map is first read, and each
  language's grammar file only when a project uses it (adapters/tree-sitter.ts).
*/
import type { Grammars } from './core/read.ts'
import { loadGrammars } from './core/grammars.ts'
import { treeSitterModules } from '../../adapters/tree-sitter.ts'

let once: Promise<Grammars> | null = null

export function browserGrammars(): Promise<Grammars> {
  once ??= (async () => {
    const { ts, runtime, grammar } = await treeSitterModules()
    return loadGrammars(ts as never, { runtime, grammar })
  })()
  once.catch(() => (once = null))
  return once
}

/*
  The browser's grammars: web-tree-sitter and the four grammar files, fetched
  only when a map is first read (adapters/tree-sitter.ts).
*/
import type { Grammars } from './core/read.ts'
import { loadGrammars } from './core/grammars.ts'
import { treeSitterModules } from '../../adapters/tree-sitter.ts'

let once: Promise<Grammars> | null = null

export function browserGrammars(): Promise<Grammars> {
  once ??= (async () => {
    const { ts, runtime, grammars } = await treeSitterModules()
    return loadGrammars(ts as never, { runtime, grammar: (l) => grammars[l] })
  })()
  once.catch(() => (once = null))
  return once
}

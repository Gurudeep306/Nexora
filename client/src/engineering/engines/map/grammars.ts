/*
  The browser's grammars: web-tree-sitter and the four grammar files are
  fetched only when a map is first read (Vite gives each .wasm its own URL),
  so pages without a map never download them.
*/
import type { Grammars } from './core/read.ts'
import { loadGrammars } from './core/grammars.ts'

let once: Promise<Grammars> | null = null

export function browserGrammars(): Promise<Grammars> {
  once ??= (async () => {
    const [ts, runtime, js, typescript, tsx, python] = await Promise.all([
      import('web-tree-sitter'),
      import('web-tree-sitter/web-tree-sitter.wasm?url'),
      import('tree-sitter-javascript/tree-sitter-javascript.wasm?url'),
      import('tree-sitter-typescript/tree-sitter-typescript.wasm?url'),
      import('tree-sitter-typescript/tree-sitter-tsx.wasm?url'),
      import('tree-sitter-python/tree-sitter-python.wasm?url'),
    ])
    const urls = { javascript: js.default, typescript: typescript.default, tsx: tsx.default, python: python.default }
    return loadGrammars(ts as never, { runtime: runtime.default, grammar: (l) => urls[l] })
  })()
  once.catch(() => (once = null))
  return once
}

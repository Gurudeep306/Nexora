/*
  Adapter: tree-sitter in the browser (web-tree-sitter 0.27, MIT) and the
  grammars the Project map reads (tree-sitter-javascript, -typescript with
  TSX, -python, -java and -cpp; all MIT). The runtime is fetched when a map is
  first read, and each grammar only when a project has a file in its language
  (Vite gives every .wasm its own URL), so pages without a map never download
  them and a JavaScript project never downloads the C++ grammar.
*/
import type { MapLanguage } from '../engines/map/core/types.ts'

const GRAMMARS: Record<MapLanguage, () => Promise<{ default: string }>> = {
  javascript: () => import('tree-sitter-javascript/tree-sitter-javascript.wasm?url'),
  typescript: () => import('tree-sitter-typescript/tree-sitter-typescript.wasm?url'),
  tsx: () => import('tree-sitter-typescript/tree-sitter-tsx.wasm?url'),
  python: () => import('tree-sitter-python/tree-sitter-python.wasm?url'),
  java: () => import('tree-sitter-java/tree-sitter-java.wasm?url'),
  cpp: () => import('tree-sitter-cpp/tree-sitter-cpp.wasm?url'),
}

export async function treeSitterModules() {
  const [ts, runtime] = await Promise.all([import('web-tree-sitter'), import('web-tree-sitter/web-tree-sitter.wasm?url')])
  return { ts, runtime: runtime.default, grammar: async (l: MapLanguage) => (await GRAMMARS[l]()).default }
}

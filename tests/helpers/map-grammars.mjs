// The Project map's grammars in Node: web-tree-sitter and the grammar files read from client/node_modules.
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..')
const NM = path.join(ROOT, 'client', 'node_modules')
const FILES = {
  javascript: 'tree-sitter-javascript/tree-sitter-javascript.wasm',
  typescript: 'tree-sitter-typescript/tree-sitter-typescript.wasm',
  tsx: 'tree-sitter-typescript/tree-sitter-tsx.wasm',
  python: 'tree-sitter-python/tree-sitter-python.wasm',
  java: 'tree-sitter-java/tree-sitter-java.wasm',
  cpp: 'tree-sitter-cpp/tree-sitter-cpp.wasm',
}

let once = null
export function nodeGrammars() {
  once ??= (async () => {
    const ts = await import(pathToFileURL(path.join(NM, 'web-tree-sitter', 'web-tree-sitter.js')).href)
    const { loadGrammars } = await import(pathToFileURL(path.join(ROOT, 'client/src/engineering/engines/map/core/grammars.ts')).href)
    return loadGrammars(ts, { grammar: (l) => path.join(NM, FILES[l]) }, ['javascript', 'typescript', 'tsx', 'python'])
  })()
  return once
}

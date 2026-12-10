/*
  Adapter: tree-sitter in the browser (web-tree-sitter 0.27, MIT) and the
  grammars the Project map reads (tree-sitter-javascript, -typescript with
  TSX, -python; MIT). Each is fetched only when a map is first read (Vite
  gives every .wasm its own URL), so pages without a map never download them.
*/
export async function treeSitterModules() {
  const [ts, runtime, javascript, typescript, tsx, python] = await Promise.all([
    import('web-tree-sitter'),
    import('web-tree-sitter/web-tree-sitter.wasm?url'),
    import('tree-sitter-javascript/tree-sitter-javascript.wasm?url'),
    import('tree-sitter-typescript/tree-sitter-typescript.wasm?url'),
    import('tree-sitter-typescript/tree-sitter-tsx.wasm?url'),
    import('tree-sitter-python/tree-sitter-python.wasm?url'),
  ])
  return { ts, runtime: runtime.default, grammars: { javascript: javascript.default, typescript: typescript.default, tsx: tsx.default, python: python.default } }
}

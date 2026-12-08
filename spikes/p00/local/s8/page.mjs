// S8: web-tree-sitter in the browser on 200 real files: load the runtime and the grammars,
// parse every file and pull out its imports with a query (what the Project map does first).
import { Parser, Language, Query } from 'web-tree-sitter'
const Q = {
  javascript: '(import_statement source: (string) @s) (call_expression function: (identifier) @f arguments: (arguments (string) @s) (#eq? @f "require"))',
  typescript: '(import_statement source: (string) @s)',
  tsx: '(import_statement source: (string) @s)',
  python: '(import_statement name: (dotted_name) @s) (import_from_statement module_name: (dotted_name) @s)',
}
window.__go = async () => {
  const t0 = performance.now()
  await Parser.init({ locateFile: (f) => './' + f })
  const langs = {}
  for (const [k, f] of [['javascript', 'tree-sitter-javascript.wasm'], ['typescript', 'tree-sitter-typescript.wasm'], ['tsx', 'tree-sitter-tsx.wasm'], ['python', 'tree-sitter-python.wasm']]) langs[k] = await Language.load('./' + f)
  const tLoad = performance.now() - t0
  const man = await (await fetch('./manifest.json')).json()
  const texts = await Promise.all(man.map(async (m) => [m.lang, await (await fetch('./files/' + encodeURIComponent(m.n))).text()]))
  const tFetch = performance.now() - t0 - tLoad
  const p = new Parser(); const qs = Object.fromEntries(Object.entries(Q).map(([k, q]) => [k, new Query(langs[k], q)]))
  const t1 = performance.now(); let imports = 0, errors = 0
  for (const [lang, src] of texts) { p.setLanguage(langs[lang]); const tree = p.parse(src); if (tree.rootNode.hasError) errors++; imports += qs[lang].captures(tree.rootNode).filter((c) => c.name === 's').length; tree.delete() }
  const tParse = performance.now() - t1
  return { files: texts.length, imports, filesWithParseErrors: errors, loadRuntimeAndGrammarsMs: Math.round(tLoad), fetchFilesMs: Math.round(tFetch), parseAndQueryMs: Math.round(tParse), totalMs: Math.round(performance.now() - t0), jsHeapMB: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null }
}
window.__ready = true

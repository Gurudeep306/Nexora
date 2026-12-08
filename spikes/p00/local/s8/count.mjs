import { Parser, Language, Query } from 'web-tree-sitter'
import fs from 'node:fs'
await Parser.init()
const Q = {
  javascript: '(import_statement source: (string) @s) (call_expression function: (identifier) @f arguments: (arguments (string) @s) (#eq? @f "require"))',
  typescript: '(import_statement source: (string) @s)', tsx: '(import_statement source: (string) @s)',
  python: '(import_statement name: (dotted_name) @s) (import_from_statement module_name: (dotted_name) @s)',
}
const W = { javascript: 'tree-sitter-javascript', typescript: 'tree-sitter-typescript', tsx: 'tree-sitter-tsx', python: 'tree-sitter-python' }
const man = JSON.parse(fs.readFileSync('s8/www/manifest.json', 'utf8')); const p = new Parser(); const out = {}
for (const [k, w] of Object.entries(W)) {
  const L = await Language.load(`s8/www/${w}.wasm`); const q = new Query(L, Q[k]); p.setLanguage(L); let n = 0, all = 0
  for (const m of man.filter((m) => m.lang === k)) { const t = p.parse(fs.readFileSync('s8/www/files/' + m.n, 'utf8')); const c = q.captures(t.rootNode); all += c.length; n += c.filter((c) => c.name === 's').length; t.delete() }
  out[k] = { sCaptures: n, allCaptures: all }
}
console.log(out)

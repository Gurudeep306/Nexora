import { Parser, Language, Query } from 'web-tree-sitter'
import fs from 'node:fs'
await Parser.init()
const js = await Language.load('s8/www/tree-sitter-javascript.wasm')
const p = new Parser(); p.setLanguage(js)
const f = process.argv[2].split('/').pop()
const tree = p.parse(fs.readFileSync('s8/www/files/' + f, 'utf8'))
const q = new Query(js, '(import_statement source: (string) @s) (call_expression function: (identifier) @f arguments: (arguments (string) @s) (#eq? @f "require"))')
const caps = q.captures(tree.rootNode).filter((c) => c.name === 's')
console.log(f, 'captures', caps.length, 'unique nodes', new Set(caps.map((c) => c.node.id)).size, caps.slice(0, 4).map((c) => c.node.text))
const m = q.matches(tree.rootNode); console.log('matches', m.length)

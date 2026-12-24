#!/usr/bin/env node
/**
 * Brings a topic's pages.ts to the second lesson format as far as a script
 * can: every bridge moves to just after its page's last make, and typed
 * minutes go (they are worked out from the blocks). Then it lists what is
 * left to write by hand. Safe to run twice.
 *
 *   node scripts/languages/second-format.mjs pl-loops [pl-if …]
 */
import fs from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')
const ts = createRequire(path.join(repo, 'client', 'package.json'))('typescript')

const prop = (o, name) => o.properties.find((p) => ts.isPropertyAssignment(p) && p.name.getText() === name)
const kind = (e) => ts.isObjectLiteralExpression(e) && prop(e, 't')?.initializer.text

function rework(source) {
  const file = ts.createSourceFile('pages.ts', source, ts.ScriptTarget.Latest, true)
  /** [from, to, text], applied from the end of the file. */
  const edits = []
  let moved = 0
  const visit = (node) => {
    if (ts.isObjectLiteralExpression(node) && prop(node, 'blocks') && prop(node, 'summary')) {
      const minutes = prop(node, 'minutes')
      if (minutes) edits.push([minutes.getFullStart(), minutes.getEnd() + (source[minutes.getEnd()] === ',' ? 1 : 0), ''])
      const list = prop(node, 'blocks').initializer
      if (ts.isArrayLiteralExpression(list)) {
        const kinds = list.elements.map(kind)
        const last = kinds.lastIndexOf('make')
        const early = list.elements.filter((_, i) => kinds[i] === 'bridge' && i < last)
        for (const b of early) edits.push([b.getFullStart(), b.getEnd() + 1, ''])
        if (early.length) edits.push([list.elements[last].getEnd(), list.elements[last].getEnd(), early.map((b) => ',' + b.getFullText()).join('')])
        moved += early.length
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(file)
  let out = source
  for (const [from, to, text] of edits.sort((a, b) => b[0] - a[0])) out = out.slice(0, from) + text + out.slice(to)
  return { out, moved }
}

const topics = process.argv.slice(2)
if (!topics.length) {
  console.error('Name a topic: node scripts/languages/second-format.mjs pl-loops')
  process.exit(1)
}
for (const T of topics) {
  const dir = path.join(repo, 'client/src/learn/content/languages', T)
  const file = path.join(dir, 'pages.ts')
  const source = fs.readFileSync(file, 'utf8')
  const { out, moved } = rework(source)
  if (out !== source) fs.writeFileSync(file, out)
  console.log(`${T}: ${moved} bridge${moved === 1 ? '' : 's'} moved after the make${out === source ? ' (nothing to change)' : ''}`)
}
console.log(`
Left to write by hand (client/src/learn/content/languages/AUTHORING.md):
  · an ask in the first animation of each page: t.ask({ q, answer, wrong })
  · \`line\` on every mistake, in every language, and titles that don't give it away
  · two slips or more for every make, their programs in slips/<language>.ts, and an \`idiom\`
  · a second arrange in the stop
  · format: 2 in meta.ts, then: node scripts/languages/verify.mjs ${topics.join(' ')}`)

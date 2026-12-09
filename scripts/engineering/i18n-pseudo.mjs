#!/usr/bin/env node
// Writes client/src/engineering/i18n/pseudo.json from en.json: every message
// in the pseudo-language (VISUALS.md §6.1; the same pseudo() as Nexora Motion's
// label tests), so layouts can be checked with 40% longer, accented words.
// Only literal text changes: ICU arguments, plural and select keys, and
// number formats stay exactly as in English.
//   node scripts/engineering/i18n-pseudo.mjs           write pseudo.json
//   node scripts/engineering/i18n-pseudo.mjs --check   fail if it is out of date
import { readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

const ROOT = new URL('../../', import.meta.url).pathname
const DIR = join(ROOT, 'client/src/engineering/i18n')
const requireClient = createRequire(join(ROOT, 'client/package.json'))
const { parse } = await import(pathToFileURL(requireClient.resolve('@formatjs/icu-messageformat-parser')).href)
const { printAST } = await import(pathToFileURL(requireClient.resolve('@formatjs/icu-messageformat-parser/printer.js')).href)
const { accent, padding } = await import(pathToFileURL(join(ROOT, 'client/src/motion/pseudo.ts')).href)

// TYPE values in @formatjs/icu-messageformat-parser: 0 literal, 5 select, 6 plural, 8 tag.
// Every literal is accented in place; the padding (to 40% longer) is added once
// at the end of each sentence: the message itself and each plural or select
// branch, so it never lands between a word and a value.
const letters = (nodes) => nodes.reduce((n, x) => n + (x.type === 0 ? x.value.length : 0), 0)

function walk(nodes) {
  for (const n of nodes) {
    if (n.type === 0) n.value = accent(n.value)
    if (n.type === 5 || n.type === 6) for (const opt of Object.values(n.options)) opt.value = walk(opt.value)
    if (n.type === 8) n.children = walk(n.children)
  }
  const len = letters(nodes)
  if (!nodes.some((x) => x.type === 0 && /[A-Za-z\u00C0-\u024F]/.test(x.value))) return nodes
  const pad = padding(len)
  if (pad) nodes.push({ type: 0, value: pad })
  return nodes
}

export function pseudoMessage(message) {
  return printAST(walk(parse(message)))
}

export function pseudoCatalog(en) {
  return Object.fromEntries(Object.entries(en).map(([id, msg]) => [id, pseudoMessage(msg)]))
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const en = JSON.parse(readFileSync(join(DIR, 'en.json'), 'utf8'))
  const text = JSON.stringify(pseudoCatalog(en), null, 2) + '\n'
  const file = join(DIR, 'pseudo.json')
  if (process.argv.includes('--check')) {
    let now = ''
    try {
      now = readFileSync(file, 'utf8')
    } catch {}
    if (now !== text) {
      console.error('client/src/engineering/i18n/pseudo.json is out of date: run node scripts/engineering/i18n-pseudo.mjs')
      process.exit(1)
    }
    console.log('pseudo.json is up to date')
  } else {
    writeFileSync(file, text)
    console.log(`wrote pseudo.json (${Object.keys(en).length} messages)`)
  }
}

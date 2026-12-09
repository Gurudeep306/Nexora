#!/usr/bin/env node
// XLIFF 2.0 for translators (LESSON-SPEC.md §5, RISKS.md R39). Exports a
// lesson's English blocks, or the interface words, with their ids and a note
// on where each appears; imports a translated file back into <lang>.md or
// i18n/<lang>.json, refusing it if any block or placeholder was lost.
//
//   node scripts/engineering/i18n-xliff.mjs export <lesson-dir> --to hi [--out file.xlf]
//   node scripts/engineering/i18n-xliff.mjs export --ui --to hi [--out file.xlf]
//   node scripts/engineering/i18n-xliff.mjs import <file.xlf> <lesson-dir>
//   node scripts/engineering/i18n-xliff.mjs import <file.xlf> --ui
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join, relative, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const ROOT = new URL('../../', import.meta.url).pathname
const UI_DIR = join(ROOT, 'client/src/engineering/i18n')
const requireClient = createRequire(join(ROOT, 'client/package.json'))
const { parse: parseIcu } = await import(pathToFileURL(requireClient.resolve('@formatjs/icu-messageformat-parser')).href)
const { parseBlocksDetailed } = await import(pathToFileURL(join(ROOT, 'client/src/engineering/lesson/blocks.ts')).href)

const NS = 'urn:oasis:names:tc:xliff:document:2.0'

// ---------------------------------------------------------------- XML

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const ENTITIES = { lt: '<', gt: '>', amp: '&', quot: '"', apos: "'" }
const unesc = (s) =>
  s.replace(/&(#x[0-9a-fA-F]+|#[0-9]+|[a-z]+);/g, (m, e) => {
    if (e[0] === '#') return String.fromCodePoint(e[1] === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10))
    if (e in ENTITIES) return ENTITIES[e]
    throw new Error(`unknown XML entity ${m}`)
  })

/** A small XML reader: elements, attributes, text, CDATA; comments and declarations skipped. */
export function parseXml(xml) {
  const root = { name: '#root', attrs: {}, children: [] }
  const stack = [root]
  const re = /<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!\[CDATA\[([\s\S]*?)\]\]>|<!DOCTYPE[^>]*>|<\/([\w:.-]+)\s*>|<([\w:.-]+)((?:\s+[\w:.-]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>|([^<]+)/g
  let m
  while ((m = re.exec(xml))) {
    const top = stack[stack.length - 1]
    if (m[1] !== undefined) top.children.push(m[1])
    else if (m[2]) {
      const el = stack.pop()
      const name = m[2].replace(/^.*:/, '')
      if (el.name !== name) throw new Error(`XML: </${m[2]}> closes <${el.name}>`)
    } else if (m[3]) {
      const attrs = {}
      for (const a of m[4].matchAll(/([\w:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) attrs[a[1]] = unesc(a[2] ?? a[3])
      const el = { name: m[3].replace(/^.*:/, ''), attrs, children: [] }
      top.children.push(el)
      if (!m[5]) stack.push(el)
    } else if (m[6] !== undefined) top.children.push(unesc(m[6]))
  }
  if (stack.length !== 1) throw new Error(`XML: <${stack[stack.length - 1].name}> is never closed`)
  return root
}
const kids = (el, name) => el.children.filter((c) => typeof c === 'object' && c.name === name)
const textOf = (el) =>
  el.children
    .map((c) => {
      if (typeof c === 'string') return c
      throw new Error(`inline element <${c.name}> in a translation: keep placeholders as plain text`)
    })
    .join('')

// ---------------------------------------------------------------- placeholders

/** What must survive translation unchanged: ICU arguments, inline code, links, section numbers. */
export function placeholders(text, { icu = false } = {}) {
  const out = []
  if (icu) {
    const walk = (nodes) => {
      for (const n of nodes) {
        if (n.type !== 0 && n.value !== undefined) out.push(`{${n.value}}`)
        if (n.options) for (const o of Object.values(n.options)) walk(o.value)
        if (n.children) walk(n.children)
      }
    }
    walk(parseIcu(text))
  } else {
    for (const m of text.matchAll(/`[^`\n]+`/g)) out.push(m[0])
    for (const m of text.matchAll(/\]\(([^)\s]+)\)/g)) out.push(m[1])
    for (const m of text.matchAll(/§\s?[0-9]+(?:\.[0-9]+)*/g)) out.push(m[0].replace(/\s/g, ''))
    for (const m of text.matchAll(/\{[a-zA-Z][\w]*\}/g)) out.push(m[0])
  }
  return out.sort()
}

// ---------------------------------------------------------------- export

const where = (key) => {
  if (key.startsWith('line ')) return `Explains one line of code (${key.slice(5)}); the code stays in English.`
  if (key.startsWith('label ')) return 'Words shown inside a picture; keep them short.'
  if (key.startsWith('file ')) return `One line saying what ${key.slice(5)} is for.`
  if (key.startsWith('source ')) return 'A citation: keep the standard\'s name, number and section as they are.'
  if (key.startsWith('drill ')) return key.endsWith('.model') ? 'A model interview answer.' : 'An interview question.'
  if (key.endsWith('.why')) return 'Why this option is right or wrong.'
  return 'Lesson text.'
}

function unitXml(i, name, source, note, target) {
  return [
    `    <unit id="u${i + 1}" name="${esc(name)}">`,
    `      <notes><note category="location">${esc(note)}</note></notes>`,
    `      <segment>`,
    `        <source xml:space="preserve">${esc(source)}</source>`,
    ...(target !== undefined ? [`        <target xml:space="preserve">${esc(target)}</target>`] : []),
    `      </segment>`,
    `    </unit>`,
  ].join('\n')
}

function doc(lang, fileId, original, units) {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<xliff xmlns="${NS}" version="2.0" srcLang="en" trgLang="${esc(lang)}">\n  <file id="${esc(fileId)}" original="${esc(original)}">\n${units.join('\n')}\n  </file>\n</xliff>\n`
}

/** XLIFF for a lesson: every English block, with the existing translation as the target when there is one. */
export function exportLesson(dir, lang) {
  const en = parseBlocksDetailed(readFileSync(join(dir, 'en.md'), 'utf8'))
  if (en.problems.length) throw new Error(`en.md: ${en.problems[0].message} (line ${en.problems[0].at})`)
  const mineFile = join(dir, `${lang}.md`)
  const mine = existsSync(mineFile) ? parseBlocksDetailed(readFileSync(mineFile, 'utf8')).blocks : {}
  const lesson = JSON.parse(readFileSync(join(dir, 'lesson.json'), 'utf8'))
  const units = en.markers.map((m, i) => unitXml(i, m.key, en.blocks[m.key], where(m.key), mine[m.key]))
  return doc(lang, `lesson-${lesson.id}`, relative(ROOT, join(dir, 'en.md')), units)
}

/** XLIFF for the interface words. */
export function exportUi(lang, dir = UI_DIR) {
  const en = JSON.parse(readFileSync(join(dir, 'en.json'), 'utf8'))
  const mineFile = join(dir, `${lang}.json`)
  const mine = existsSync(mineFile) ? JSON.parse(readFileSync(mineFile, 'utf8')) : {}
  const units = Object.entries(en).map(([id, text], i) => unitXml(i, id, text, 'Interface words (ICU MessageFormat: keep {…} placeholders and plural keywords).', mine[id]))
  return doc(lang, 'ui', relative(ROOT, join(dir, 'en.json')), units)
}

// ---------------------------------------------------------------- import

/** Reads a translated XLIFF: { lang, units: [{ name, source, target }] }. */
export function readXliff(xml) {
  const root = parseXml(xml)
  const x = kids(root, 'xliff')[0]
  if (!x || x.attrs.version !== '2.0') throw new Error('not an XLIFF 2.0 document')
  const lang = x.attrs.trgLang
  if (!lang) throw new Error('the document has no trgLang')
  const units = []
  for (const file of kids(x, 'file'))
    for (const unit of kids(file, 'unit')) {
      const segs = kids(unit, 'segment')
      const source = segs.map((s) => textOf(kids(s, 'source')[0])).join('')
      const targets = segs.map((s) => kids(s, 'target')[0])
      const target = targets.every(Boolean) ? targets.map(textOf).join('') : undefined
      units.push({ name: unit.attrs.name ?? unit.attrs.id, source, target })
    }
  return { lang, units }
}

/** Checks a translation against the English: every block present and translated, every placeholder kept. Returns problems. */
export function checkTranslation(english, units, { icu = false } = {}) {
  const problems = []
  const byName = new Map(units.map((u) => [u.name, u]))
  for (const [key, text] of Object.entries(english)) {
    const u = byName.get(key)
    if (!u) {
      problems.push(`"${key}" is missing from the translation`)
      continue
    }
    if (u.target === undefined || !u.target.trim()) {
      problems.push(`"${key}" has no translation`)
      continue
    }
    const want = placeholders(text, { icu })
    let got
    try {
      got = placeholders(u.target, { icu })
    } catch (e) {
      problems.push(`"${key}": the translation is not a valid message (${e.message})`)
      continue
    }
    if (JSON.stringify(want) !== JSON.stringify(got)) problems.push(`"${key}": placeholders changed (English ${want.join(' ') || 'none'}; translation ${got.join(' ') || 'none'})`)
  }
  for (const u of units) if (!(u.name in english)) problems.push(`"${u.name}" is not in the English source`)
  return problems
}

export function importLesson(xml, dir) {
  const { lang, units } = readXliff(xml)
  const en = parseBlocksDetailed(readFileSync(join(dir, 'en.md'), 'utf8'))
  const problems = checkTranslation(en.blocks, units)
  if (problems.length) return { lang, problems }
  const byName = new Map(units.map((u) => [u.name, u.target]))
  const text = en.markers.map((m) => `@@ ${m.key}\n${byName.get(m.key).trim()}\n`).join('\n')
  writeFileSync(join(dir, `${lang}.md`), text)
  return { lang, problems: [], file: join(dir, `${lang}.md`) }
}

export function importUi(xml, dir = UI_DIR) {
  const { lang, units } = readXliff(xml)
  const en = JSON.parse(readFileSync(join(dir, 'en.json'), 'utf8'))
  const problems = checkTranslation(en, units, { icu: true })
  if (problems.length) return { lang, problems }
  const out = Object.fromEntries(Object.keys(en).map((id) => [id, units.find((u) => u.name === id).target]))
  writeFileSync(join(dir, `${lang}.json`), JSON.stringify(out, null, 2) + '\n')
  return { lang, problems: [], file: join(dir, `${lang}.json`) }
}

// ---------------------------------------------------------------- command line

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [cmd, a, b] = process.argv.slice(2)
  const opt = (k) => {
    const i = process.argv.indexOf(k)
    return i > 0 ? process.argv[i + 1] : undefined
  }
  const ui = process.argv.includes('--ui')
  try {
    if (cmd === 'export') {
      const lang = opt('--to')
      if (!lang) throw new Error('say which language: --to hi')
      const xml = ui ? exportUi(lang) : exportLesson(resolve(a), lang)
      const out = opt('--out')
      if (out) writeFileSync(out, xml)
      else process.stdout.write(xml)
    } else if (cmd === 'import') {
      const xml = readFileSync(resolve(a), 'utf8')
      const r = ui ? importUi(xml) : importLesson(xml, resolve(b))
      if (r.problems.length) {
        for (const p of r.problems) console.error(p)
        console.error(`\nNot imported: ${r.problems.length} problem(s).`)
        process.exit(1)
      }
      console.log(`Imported ${r.lang}: ${relative(ROOT, r.file)}`)
    } else {
      console.error('usage: i18n-xliff.mjs export <lesson-dir>|--ui --to <lang> [--out file] | import <file.xlf> <lesson-dir>|--ui')
      process.exit(2)
    }
  } catch (e) {
    console.error(e.message)
    process.exit(1)
  }
}

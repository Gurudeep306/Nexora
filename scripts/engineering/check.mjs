#!/usr/bin/env node
// npm run engineering:check: the course's content and source checker.
// Fails when any of rules 1–12 of docs/engineering/LESSON-SPEC.md §6 is
// broken in any lesson under content/engineering/ (rules 13 and 14, the
// university bar and coverage, join in phase P46), and checks what every lesson shares
// (languages, rules, glossary, misconceptions, superseded standards, the
// interface words and their pseudo-language) and the source rules of
// CONTRACTS.md C1 (scripts/engineering/lint.mjs).
//
//   npm run engineering:check
//   node scripts/engineering/check.mjs --content <dir>   check another content folder (tests)
//   node scripts/engineering/check.mjs --offline         never fetch sources (rule 9 then needs a filled cache)
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { basename, dirname, extname, join, relative } from 'node:path'
import { pathToFileURL } from 'node:url'

const ROOT = new URL('../../', import.meta.url).pathname
const requireClient = createRequire(join(ROOT, 'client/package.json'))
const ts = requireClient('typescript')
const Ajv2020 = createRequire(import.meta.url)('ajv/dist/2020').default
const { parseBlocksDetailed } = await import(pathToFileURL(join(ROOT, 'client/src/engineering/lesson/blocks.ts')).href)

const SCHEMA = JSON.parse(readFileSync(join(ROOT, 'scripts/engineering/lesson.schema.json'), 'utf8'))
const validateSchema = new Ajv2020({ allErrors: true, strict: true, strictRequired: false, allowUnionTypes: true }).compile(SCHEMA)

/** Step kinds that are assessment or reference, not taught on the stage (exempt from rule 12's scene). */
const NO_PICTURE_KINDS = new Set(['check', 'drill', 'sources'])
const MEDIA_EXT = new Set(['.mp4', '.webm', '.mov', '.avi', '.mkv', '.m4v', '.ogv', '.gif', '.apng', '.lottie', '.flv', '.wmv'])

const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'))
const walk = (dir) =>
  existsSync(dir)
    ? readdirSync(dir).flatMap((n) => {
        const p = join(dir, n)
        return statSync(p).isDirectory() ? walk(p) : [p]
      })
    : []

// ---------------------------------------------------------------- shared content

/** Everything lessons share, read once. Problems in it are reported under rule 0. */
export function loadShared(contentDir) {
  const problems = []
  const p = (file, message) => problems.push({ rule: 0, file: relative(ROOT, join(contentDir, file)), message })
  const get = (file, fallback) => {
    try {
      return readJson(join(contentDir, file))
    } catch (e) {
      p(file, existsSync(join(contentDir, file)) ? `is not valid JSON (${e.message})` : 'is missing')
      return fallback
    }
  }
  const languages = get('languages.json', [{ code: 'en' }])
  if (!Array.isArray(languages) || !languages.some((l) => l.code === 'en')) p('languages.json', 'must be a list that includes English ({ "code": "en" })')
  for (const l of Array.isArray(languages) ? languages : []) {
    if (!/^[a-z]{2,3}(-[A-Z]{2})?$/.test(l.code ?? '')) p('languages.json', `"${l.code}" is not a language code`)
    if (!l.name || !['ltr', 'rtl'].includes(l.dir)) p('languages.json', `${l.code}: needs a name and dir "ltr" or "rtl"`)
  }
  const codes = (Array.isArray(languages) ? languages : []).map((l) => l.code)

  const rules = get('rules.json', {})
  for (const [id, r] of Object.entries(rules)) {
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) p('rules.json', `rule id "${id}" must be lowercase words joined by hyphens`)
    if (!r?.source?.title || !/^https:\/\//.test(r?.source?.url ?? '')) p('rules.json', `rule "${id}" needs its source: a title and an https URL`)
  }

  const glossary = {}
  const misconceptions = {}
  for (const code of codes) {
    if (code === 'en' || existsSync(join(contentDir, `glossary/${code}.json`))) glossary[code] = get(`glossary/${code}.json`, {})
    if (code === 'en' || existsSync(join(contentDir, `misconceptions/${code}.json`))) misconceptions[code] = get(`misconceptions/${code}.json`, {})
  }
  for (const [code, g] of Object.entries(glossary))
    for (const [id, e] of Object.entries(g)) if (!e?.term || !e?.definition) p(`glossary/${code}.json`, `"${id}" needs a term and a definition`)
  for (const [code, m] of Object.entries(misconceptions))
    for (const [id, text] of Object.entries(m)) if (typeof text !== 'string' || !text.trim()) p(`misconceptions/${code}.json`, `"${id}" needs a one-line statement of the wrong idea`)

  const superseded = get('superseded.json', [])
  if (!Array.isArray(superseded)) p('superseded.json', 'must be a list')
  for (const s of Array.isArray(superseded) ? superseded : []) if (!s.old || !s.by || !/^https:\/\//.test(s.url ?? '')) p('superseded.json', `each entry needs old, by and an https url (${JSON.stringify(s)})`)

  return { contentDir, languages: codes, rules, glossary, misconceptions, superseded: Array.isArray(superseded) ? superseded : [], problems }
}

// ---------------------------------------------------------------- scenes.ts

/** The scenes a lesson's scenes.ts exports, with the views and parts each declares (LESSON-SPEC.md §3). */
export function readScenes(file) {
  if (!existsSync(file)) return null
  const sf = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TS)
  const scenes = new Map()
  const strings = (obj, key) => {
    const prop = obj.properties.find((x) => ts.isPropertyAssignment(x) && x.name.getText(sf) === key)
    if (!prop) return []
    if (!ts.isArrayLiteralExpression(prop.initializer)) return null
    const out = prop.initializer.elements.map((e) => (ts.isStringLiteral(e) ? e.text : null))
    return out.includes(null) ? null : out
  }
  for (const st of sf.statements) {
    const exported = st.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)
    if (!exported) continue
    if (ts.isFunctionDeclaration(st) && st.name) scenes.set(st.name.text, { views: null, parts: null })
    if (!ts.isVariableStatement(st)) continue
    for (const d of st.declarationList.declarations) {
      if (!ts.isIdentifier(d.name)) continue
      let init = d.initializer
      while (init && (ts.isAsExpression(init) || ts.isSatisfiesExpression?.(init) || ts.isParenthesizedExpression(init))) init = init.expression
      if (init && ts.isCallExpression(init) && init.arguments[0] && ts.isObjectLiteralExpression(init.arguments[0])) init = init.arguments[0]
      scenes.set(d.name.text, init && ts.isObjectLiteralExpression(init) ? { views: strings(init, 'views'), parts: strings(init, 'parts') } : { views: null, parts: null })
    }
  }
  return scenes
}

// ---------------------------------------------------------------- text helpers

/** Words of a text for the originality check: lowercase letters and digits, with quotations and code left out. */
export function words(text, { dropQuotes = true } = {}) {
  let t = text.replace(/```[\s\S]*?```/g, ' ').replace(/`[^`\n]*`/g, ' ')
  if (dropQuotes) t = t.replace(/"[^"\n]*"/g, ' ').replace(/“[^”]*”/g, ' ')
  t = t.replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;|&#\d+;/g, ' ')
  return t.toLowerCase().match(/[a-z0-9]+(?:'[a-z]+)?/g) ?? []
}

/** The first run of n or more words the two texts share, or null. */
export function sharedRun(mine, theirs, n = 12) {
  if (mine.length < n || theirs.length < n) return null
  const grams = new Set()
  for (let i = 0; i + n <= theirs.length; i++) grams.add(theirs.slice(i, i + n).join(' '))
  for (let i = 0; i + n <= mine.length; i++) {
    const g = mine.slice(i, i + n).join(' ')
    if (grams.has(g)) return g
  }
  return null
}

const CITE_SECTION = /\(([^()\n]+?),\s*(§\s?[0-9]+(?:\.[0-9]+)*)\)/g
const hasSection = (text, section) => new RegExp(`${section.replace(/\s/g, '\\s?').replace(/\./g, '\\.')}(?![0-9]|\\.[0-9])`).test(text)

// ---------------------------------------------------------------- one lesson

/**
 * Checks one lesson folder. Returns problems as { rule, file, line?, message }.
 * `sources` reads a source's text for rule 9: (url) => string | null.
 */
export function checkLesson(dir, shared, { sources } = {}) {
  const problems = []
  const rel = (f) => relative(ROOT, f)
  const add = (rule, file, message, line) => problems.push({ rule, file: rel(file), ...(line ? { line } : {}), message })
  const lessonFile = join(dir, 'lesson.json')

  // Rule 1: the schema, ids, kinds, scenes.
  let lesson
  try {
    lesson = readJson(lessonFile)
  } catch (e) {
    add(1, lessonFile, `cannot be read as JSON (${e.message})`)
    return problems
  }
  if (!validateSchema(lesson)) {
    for (const e of validateSchema.errors) add(1, lessonFile, `${e.instancePath || '(root)'} ${e.message}${e.params?.allowedValues ? `: ${e.params.allowedValues.join(', ')}` : ''}${e.params?.additionalProperty ? ` ("${e.params.additionalProperty}")` : ''}`)
    return problems
  }
  const folder = basename(dir)
  const moduleFolder = basename(dirname(dir))
  if (moduleFolder !== lesson.module) add(1, lessonFile, `module is "${lesson.module}" but the lesson sits in ${moduleFolder}/`)
  if (folder !== `${lesson.id.slice(3)}-${lesson.slug}`) add(1, lessonFile, `the folder should be named ${lesson.id.slice(3)}-${lesson.slug}`)
  if (lesson.id.slice(0, 2) !== lesson.module.slice(0, 2)) add(1, lessonFile, `id ${lesson.id} is not in module ${lesson.module}`)

  const seen = new Map()
  for (const [what, id] of [...lesson.steps.map((s) => ['step', s.id]), ...lesson.check.map((c) => ['check question', c.id])]) {
    if (seen.has(id)) add(1, lessonFile, `id "${id}" is used twice (${seen.get(id)} and ${what})`)
    seen.set(id, what)
  }
  const sourceIds = new Set()
  for (const s of lesson.sources) {
    if (sourceIds.has(s.id)) add(1, lessonFile, `source id "${s.id}" is used twice`)
    sourceIds.add(s.id)
  }
  for (const s of lesson.steps) {
    if (s.options && s.answer !== undefined && !s.options.includes(String(s.answer))) add(1, lessonFile, `step ${s.id}: the answer "${s.answer}" is not one of its options`)
    if (s.options && s.kind !== 'predict') add(1, lessonFile, `step ${s.id}: only predictions have options`)
  }
  for (const c of lesson.check) if (!c.options.includes(c.answer)) add(1, lessonFile, `check ${c.id}: the answer "${c.answer}" is not one of its options`)

  const scenesFile = join(dir, 'scenes.ts')
  const scenes = readScenes(scenesFile)
  const usedScenes = lesson.steps.filter((s) => s.scene)
  if (usedScenes.length && !scenes) add(1, scenesFile, 'is missing, but steps name scenes')
  for (const s of usedScenes) if (scenes && !scenes.has(s.scene)) add(1, lessonFile, `step ${s.id}: scene "${s.scene}" is not exported by scenes.ts`)

  // Code files (rules 3 and 12 read them).
  const codeText = {}
  for (const f of [...lesson.code, ...(lesson.support ?? [])]) {
    const file = join(dir, f)
    if (!existsSync(file)) add(1, lessonFile, `${f} is listed but missing`)
    else codeText[f] = readFileSync(file, 'utf8').replace(/\r\n?/g, '\n').replace(/\n$/, '').split('\n')
  }
  const base = (f) => basename(f)
  const codeByBase = new Map(lesson.code.map((f) => [base(f), f]))
  const supportByBase = new Map((lesson.support ?? []).map((f) => [base(f), f]))

  // Language files.
  const langFiles = {}
  for (const f of readdirSync(dir).filter((n) => n.endsWith('.md'))) {
    const code = f.slice(0, -3)
    if (!shared.languages.includes(code)) add(2, join(dir, f), `"${code}" is not a language in content/engineering/languages.json`)
    else langFiles[code] = parseBlocksDetailed(readFileSync(join(dir, f), 'utf8'))
  }
  const en = langFiles.en
  if (!en) {
    add(2, join(dir, 'en.md'), 'the English text is missing')
    return problems
  }
  for (const [code, parsed] of Object.entries(langFiles)) for (const pr of parsed.problems) add(2, join(dir, `${code}.md`), pr.message, pr.at)
  const has = (key) => key in en.blocks
  const enFile = join(dir, 'en.md')

  // Rule 2: the markers English must have, and nothing unknown.
  const required = new Set()
  const need = (key, rule = 2) => {
    required.add(key)
    if (!has(key)) add(rule, enFile, `block "@@ ${key}" is missing`)
  }
  for (const s of lesson.steps) {
    need(s.kind === 'indepth' ? `indepth ${s.id}` : s.id)
    if (s.kind === 'predict' && s.options) for (const o of s.options) need(`${s.id}.${o}`)
    if (s.kind === 'ai-check') {
      need(`${s.id}.answer`)
      need(`${s.id}.prompt`)
    }
  }
  for (const c of lesson.check) {
    need(c.id)
    for (const o of c.options) need(`${c.id}.${o}`)
  }
  for (const d of lesson.drill) need(`drill ${d}`)
  for (const s of lesson.sources) need(`source ${s.id}`)
  // Rule 4 and 5 add their own required blocks (so they are not "unknown" below).
  for (const s of lesson.steps) if (s.kind === 'predict' && s.options) for (const o of s.options) need(`${s.id}.${o}.why`, 4)
  for (const c of lesson.check) for (const o of c.options) need(`${c.id}.${o}.why`, 4)
  for (const d of lesson.drill) need(`drill ${d}.model`, 5)

  for (const m of en.markers) {
    if (required.has(m.key)) continue
    if (m.kind === 'label' || m.kind === 'indepth') continue
    if (m.kind === 'line') {
      const f = codeByBase.get(m.file)
      if (!f) add(2, enFile, `"@@ ${m.key}": ${m.file} is not one of the lesson's code files`, m.at)
      else if (codeText[f] && !(codeText[f][m.line - 1] ?? '').trim()) add(2, enFile, `"@@ ${m.key}": line ${m.line} of ${m.file} is blank or past the end`, m.at)
      continue
    }
    if (m.kind === 'file') {
      if (!supportByBase.has(m.name)) add(2, enFile, `"@@ ${m.key}": ${m.name} is not one of the lesson's support files`, m.at)
      continue
    }
    add(2, enFile, `"@@ ${m.key}" is not an id of lesson.json`, m.at)
  }
  for (const [code, parsed] of Object.entries(langFiles)) {
    if (code === 'en') continue
    const mine = new Set(parsed.markers.map((m) => m.key))
    for (const m of en.markers) if (!mine.has(m.key)) add(2, join(dir, `${code}.md`), `block "@@ ${m.key}" is missing (English has it)`)
    for (const m of parsed.markers) if (!(m.key in en.blocks)) add(2, join(dir, `${code}.md`), `block "@@ ${m.key}" is not in English`, m.at)
  }

  // Rule 3: every non-blank code line explained once; every support file's purpose.
  const explained = new Set()
  for (const f of lesson.code) {
    const lines = codeText[f]
    if (!lines) continue
    lines.forEach((text, i) => {
      if (!text.trim()) return
      const key = `line ${base(f)}:${i + 1}`
      if (has(key)) explained.add(text.trim())
      else if (!explained.has(text.trim())) add(3, enFile, `line ${i + 1} of ${base(f)} has no "@@ ${key}" block: ${text.trim().slice(0, 60)}`)
    })
  }
  for (const f of lesson.support ?? []) if (!has(`file ${base(f)}`)) add(3, enFile, `support file ${base(f)} has no "@@ file ${base(f)}" block (one line on what it is for)`)

  // Rule 6: sources cited, citations resolve, nothing superseded.
  const sourceText = Object.fromEntries(lesson.sources.map((s) => [s.id, en.blocks[`source ${s.id}`] ?? '']))
  const textBlocks = Object.entries(en.blocks).filter(([k]) => !k.startsWith('source ') && k !== 'sources')
  const cited = new Set()
  for (const [key, text] of textBlocks) {
    for (const m of text.matchAll(CITE_SECTION)) {
      const doc = m[1].trim()
      const hits = lesson.sources.filter((s) => sourceText[s.id].includes(doc) && hasSection(sourceText[s.id], m[2]))
      if (!hits.length) add(6, enFile, `"${m[0]}" in "@@ ${key}" points at no listed source (no source block names ${doc} and ${m[2]})`)
      for (const h of hits) cited.add(h.id)
    }
    for (const m of text.matchAll(/\(([^()\n]{6,})\)/g)) for (const s of lesson.sources) if (sourceText[s.id].includes(m[1].trim())) cited.add(s.id)
  }
  for (const s of lesson.sources) if (!cited.has(s.id)) add(6, lessonFile, `source "${s.id}" is never cited in the text`)
  for (const old of shared.superseded) {
    const re = new RegExp(`\\b${old.old.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`)
    for (const [key, text] of Object.entries(en.blocks)) if (re.test(text)) add(6, enFile, `"@@ ${key}" cites ${old.old}, which ${old.by} replaced (content/engineering/superseded.json)`)
  }

  // Rule 7: glossary terms exist in every language the lesson is written in.
  for (const term of lesson.glossary)
    for (const code of Object.keys(langFiles)) {
      const g = shared.glossary[code]
      if (!g) add(7, join(shared.contentDir, `glossary/${code}.json`), `is missing (the lesson has ${code}.md)`)
      else if (!g[term]) add(7, lessonFile, `glossary term "${term}" is not in content/engineering/glossary/${code}.json`)
    }

  // Rule 9: originality against the cited sources' text.
  if (sources) {
    const mine = words(Object.entries(en.blocks).filter(([k]) => !k.startsWith('source ') && !k.startsWith('label ')).map(([, t]) => t).join('\n'))
    for (const s of lesson.sources) {
      const text = sources(s.url)
      if (text == null) {
        add(9, lessonFile, `source "${s.id}" (${s.url}) could not be read for the originality check`)
        continue
      }
      const run = sharedRun(mine, words(text, { dropQuotes: false }))
      if (run) add(9, enFile, `shares 12 or more words in a row with source "${s.id}" outside a quotation: "${run}…"`)
    }
  }

  // Rule 10: wrong prediction options name a known misconception.
  const misc = lesson.misconceptions ?? {}
  for (const s of lesson.steps)
    if (s.kind === 'predict' && s.options)
      for (const o of s.options) if (o !== String(s.answer) && !misc[`${s.id}.${o}`]) add(10, lessonFile, `wrong option ${s.id}.${o} names no misconception`)
  for (const [key, id] of Object.entries(misc)) {
    const [step, opt] = key.split('.')
    const st = lesson.steps.find((s) => s.id === step)
    if (!st || st.kind !== 'predict' || !st.options?.includes(opt)) add(10, lessonFile, `misconceptions: "${key}" is not an option of a prediction`)
    else if (opt === String(st.answer)) add(10, lessonFile, `misconceptions: "${key}" is the right answer`)
    for (const code of Object.keys(langFiles)) {
      const m = shared.misconceptions[code]
      if (!m) add(10, join(shared.contentDir, `misconceptions/${code}.json`), `is missing (the lesson has ${code}.md)`)
      else if (!m[id]) add(10, lessonFile, `misconception "${id}" is not in content/engineering/misconceptions/${code}.json`)
    }
  }

  // Rule 12: picture first.
  const slicesMax = lesson.module.startsWith('15-') ? 6 : 12
  for (const s of lesson.steps) {
    if (!NO_PICTURE_KINDS.has(s.kind)) {
      if (!s.scene) add(12, lessonFile, `step ${s.id} has no scene: every step shows a picture (VISUALS.md §7.1)`)
      else {
        const sc = scenes?.get(s.scene)
        if (sc && (sc.views === null)) add(12, scenesFile, `scene "${s.scene}" must list its views as an array of strings`)
        else if (sc && !sc.views.length) add(12, scenesFile, `scene "${s.scene}" shows no view`)
      }
    }
    const sl = s.slice
    if (!sl) continue
    if (!lesson.code.includes(sl.file)) {
      add(12, lessonFile, `step ${s.id}: slice file ${sl.file} is not one of the lesson's code files`)
      continue
    }
    const lines = codeText[sl.file] ?? []
    if (sl.to < sl.from) add(12, lessonFile, `step ${s.id}: slice runs backwards (${sl.from}–${sl.to})`)
    if (sl.to > lines.length) add(12, lessonFile, `step ${s.id}: slice ends at line ${sl.to}, past the end of ${base(sl.file)}`)
    if (sl.to - sl.from + 1 > slicesMax) add(12, lessonFile, `step ${s.id}: the highlighted slice is ${sl.to - sl.from + 1} lines; at most ${slicesMax} in this module`)
    const parts = scenes?.get(s.scene ?? '')?.parts ?? []
    for (let n = sl.from; n <= Math.min(sl.to, lines.length); n++) {
      if (!(lines[n - 1] ?? '').trim()) continue
      const link = sl.links[String(n)]
      if (!link) add(12, lessonFile, `step ${s.id}: line ${n} of ${base(sl.file)} is shown but linked to no part of the picture`)
      else if (!parts.includes(link)) add(12, lessonFile, `step ${s.id}: line ${n} links to "${link}", which scene "${s.scene}" does not list in its parts`)
    }
    for (const n of Object.keys(sl.links)) if (Number(n) < sl.from || Number(n) > sl.to) add(12, lessonFile, `step ${s.id}: link for line ${n} is outside the slice`)
  }

  return problems
}

// ---------------------------------------------------------------- rule 11: media

/** Pre-rendered media anywhere under the content folder (videos, GIFs, Lottie, animated SVG, WebP or PNG). */
export function checkMedia(contentDir) {
  const problems = []
  for (const file of walk(contentDir)) {
    const ext = extname(file).toLowerCase()
    const add = (why) => problems.push({ rule: 11, file: relative(ROOT, file), message: `${why}: every picture is computed live (PRESENTATION.md §1)` })
    if (MEDIA_EXT.has(ext)) add('a video or animation file')
    else if (ext === '.svg' && /<animate|<animateTransform|<animateMotion|<set\b|@keyframes|animation\s*:/i.test(readFileSync(file, 'utf8'))) add('an animated SVG')
    else if (ext === '.json' && !file.includes(`${'/'}glossary${'/'}`)) {
      try {
        const j = readJson(file)
        if (j && typeof j === 'object' && 'layers' in j && 'fr' in j && 'v' in j) add('a Lottie animation')
      } catch {}
    } else if (ext === '.webp') {
      const b = readFileSync(file)
      if (b.includes(Buffer.from('ANIM'))) add('an animated WebP')
    } else if (ext === '.png') {
      const b = readFileSync(file)
      if (b.includes(Buffer.from('acTL'))) add('an animated PNG')
    }
  }
  return problems
}

// ---------------------------------------------------------------- sources cache (rule 9)

/** Reads a source's text through the git-ignored cache, fetching it once when online. */
export function sourceReader({ cacheDir = join(ROOT, '.cache/engineering-sources'), offline = false } = {}) {
  const pending = new Map()
  const fileOf = (url) => join(cacheDir, createHash('sha256').update(url).digest('hex').slice(0, 32) + '.txt')
  const read = (url) => {
    const f = fileOf(url)
    return existsSync(f) ? readFileSync(f, 'utf8') : null
  }
  /** Fills the cache for these URLs (fetching what is missing); call before checking. */
  read.prefetch = async (urls) => {
    if (offline) return
    mkdirSync(cacheDir, { recursive: true })
    for (const url of urls) {
      if (read(url) !== null || pending.has(url)) continue
      try {
        const res = await fetch(url, { signal: AbortSignal.timeout(20000), headers: { 'user-agent': 'nexora-engineering-check' } })
        if (res.ok) writeFileSync(fileOf(url), await res.text())
      } catch {}
      pending.set(url, true)
    }
  }
  return read
}

// ---------------------------------------------------------------- the interface words

export async function checkInterfaceWords() {
  const problems = []
  const dir = join(ROOT, 'client/src/engineering/i18n')
  const add = (message) => problems.push({ rule: 0, file: 'client/src/engineering/i18n/en.json', message })
  const en = readJson(join(dir, 'en.json'))
  const { IntlMessageFormat } = requireClient('intl-messageformat')
  for (const [id, msg] of Object.entries(en)) {
    if (!/^eng\.(ui|event|rule|label)\.[a-z0-9][a-z0-9.-]*$/.test(id)) add(`message id "${id}" is not eng.ui.*, eng.event.*, eng.rule.* or eng.label.* (CONTRACTS.md C6)`)
    try {
      new IntlMessageFormat(msg, 'en')
    } catch (e) {
      add(`"${id}" is not a valid ICU message: ${e.message}`)
    }
  }
  const rules = readJson(join(ROOT, 'content/engineering/rules.json'))
  for (const id of Object.keys(rules)) if (!en[`eng.rule.${id}`]) add(`rule "${id}" has no message eng.rule.${id}`)
  const { KINDS, messageIdOf } = await import(pathToFileURL(join(ROOT, 'client/src/engineering/engines/kinds.ts')).href)
  for (const kind of Object.keys(KINDS)) if (!en[messageIdOf(kind)]) add(`event kind "${kind}" has no step-list line ${messageIdOf(kind)}`)
  const { pseudoCatalog } = await import(pathToFileURL(join(ROOT, 'scripts/engineering/i18n-pseudo.mjs')).href)
  const want = JSON.stringify(pseudoCatalog(en), null, 2) + '\n'
  if (readFileSync(join(dir, 'pseudo.json'), 'utf8') !== want) problems.push({ rule: 0, file: 'client/src/engineering/i18n/pseudo.json', message: 'is out of date: run node scripts/engineering/i18n-pseudo.mjs' })
  return problems
}

// ---------------------------------------------------------------- everything

/** The lesson folders under a content folder: <module>/<lesson>/lesson.json. */
export function lessonDirs(contentDir) {
  if (!existsSync(contentDir)) return []
  return readdirSync(contentDir)
    .filter((m) => /^[0-9]{2}-/.test(m) && statSync(join(contentDir, m)).isDirectory())
    .flatMap((m) => readdirSync(join(contentDir, m)).map((l) => join(contentDir, m, l)))
    .filter((d) => existsSync(join(d, 'lesson.json')))
}

export async function checkAll({ contentDir = join(ROOT, 'content/engineering'), offline = false, cacheDir, sourcesAndLint = true } = {}) {
  const shared = loadShared(contentDir)
  const problems = [...shared.problems]
  const dirs = lessonDirs(contentDir)
  const reader = sourceReader({ offline, ...(cacheDir ? { cacheDir } : {}) })
  await reader.prefetch(dirs.flatMap((d) => {
    try {
      return readJson(join(d, 'lesson.json')).sources?.map((s) => s.url) ?? []
    } catch {
      return []
    }
  }))
  for (const d of dirs) problems.push(...checkLesson(d, shared, { sources: reader }))
  problems.push(...checkMedia(contentDir))
  if (sourcesAndLint) {
    const { lintEngineering } = await import(pathToFileURL(join(ROOT, 'scripts/engineering/lint.mjs')).href)
    problems.push(...lintEngineering({ contentDir }).map((p) => ({ rule: 'C1', ...p })))
    problems.push(...(await checkInterfaceWords()))
  }
  return { problems, lessons: dirs.length }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const arg = (k) => {
    const i = process.argv.indexOf(k)
    return i > 0 ? process.argv[i + 1] : undefined
  }
  const contentDir = arg('--content') ? join(process.cwd(), arg('--content')) : undefined
  const { problems, lessons } = await checkAll({ ...(contentDir ? { contentDir } : {}), offline: process.argv.includes('--offline') })
  for (const p of problems) console.error(`${p.file}${p.line ? `:${p.line}` : ''}  [rule ${p.rule}] ${p.message}`)
  if (problems.length) {
    console.error(`\n${problems.length} problem(s).`)
    process.exit(1)
  }
  console.log(`Engineering check OK: ${lessons} lesson(s), shared content, interface words and sources.`)
}

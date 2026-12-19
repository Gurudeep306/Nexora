#!/usr/bin/env node
// npm run engineering:check: the course's content and source checker.
// Fails when any of rules 1–16 of docs/engineering/LESSON-SPEC.md §6 is
// broken in any lesson under content/engineering/ (rules 13 and 14, the
// university bar and coverage, joined in phase P46), and checks what every lesson shares
// (languages, rules, glossary, misconceptions, superseded standards, the
// interface words and their pseudo-language) and the source rules of
// CONTRACTS.md C1 (scripts/engineering/lint.mjs).
//
//   npm run engineering:check
//   node scripts/engineering/check.mjs --content <dir>   check another content folder (tests)
//   node scripts/engineering/check.mjs --offline         never fetch sources (rule 9 then needs a filled cache)
//   node scripts/engineering/check.mjs --labs <dir>      where the labs' hidden tests live (default src/engineering/labs)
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
const { checkDeeper } = await import(pathToFileURL(join(ROOT, 'client/src/engineering/lesson/deeper.ts')).href)

const SCHEMA = JSON.parse(readFileSync(join(ROOT, 'scripts/engineering/lesson.schema.json'), 'utf8'))
const ajv = new Ajv2020({ allErrors: true, strict: true, strictRequired: false, allowUnionTypes: true })
const validateSchema = ajv.compile(SCHEMA)
const validateLab = ajv.getSchema(`${SCHEMA.$id}#/$defs/lab`)
const validatePlacement = ajv.getSchema(`${SCHEMA.$id}#/$defs/placement`)
const validateCoverage = ajv.compile(JSON.parse(readFileSync(join(ROOT, 'scripts/engineering/coverage.schema.json'), 'utf8')))
const schemaErrors = (errors) => errors.map((e) => `${e.instancePath || '(root)'} ${e.message}${e.params?.allowedValues ? `: ${e.params.allowedValues.join(', ')}` : ''}${e.params?.additionalProperty ? ` ("${e.params.additionalProperty}")` : ''}`)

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
    if (s.options && s.kind !== 'predict' && s.kind !== 'ai-check') add(1, lessonFile, `step ${s.id}: only predictions and AI checks have options`)
  }
  for (const c of lesson.check) if (c.answer !== 'variant' && !c.options.includes(c.answer)) add(1, lessonFile, `check ${c.id}: the answer "${c.answer}" is not one of its options`)
  if (lesson.check.some((c) => c.answer === 'variant') && !existsSync(join(dir, 'variants.ts'))) add(16, lessonFile, `a check answer is "variant", so the lesson needs its variants.ts`)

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
  need('title')
  for (const s of lesson.steps) {
    need(s.kind === 'indepth' ? `indepth ${s.id}` : s.id)
    if ((s.kind === 'predict' || s.kind === 'ai-check') && s.options) for (const o of s.options) need(`${s.id}.${o}`)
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
  for (const s of lesson.steps) if ((s.kind === 'predict' || s.kind === 'ai-check') && s.options) for (const o of s.options) need(`${s.id}.${o}.why`, 4)
  for (const c of lesson.check) for (const o of c.options) need(`${c.id}.${o}.why`, 4)
  for (const d of lesson.drill) need(`drill ${d}.model`, 5)
  // Rule 13 asks for the Go deeper blocks: the formal model, each problem, a
  // model answer where nothing checks the answer automatically, each choice.
  if (lesson.deeper) {
    need('deeper model', 13)
    for (const pr of lesson.deeper.problems) {
      need(`deeper ${pr.id}`, 13)
      if (!pr.check) need(`deeper ${pr.id}.model`, 13)
      if (pr.check?.type === 'choice') for (const o of pr.check.options) need(`deeper ${pr.id}.${o}`, 13)
    }
  }

  for (const m of en.markers) {
    if (required.has(m.key)) continue
    if (m.kind === 'label' || m.kind === 'indepth') continue
    // a model answer is welcome on a problem that is also checked automatically
    if (m.kind === 'deeper' && /\.model$/.test(m.name) && lesson.deeper?.problems.some((p) => `${p.id}.model` === m.name)) continue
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

  // Rule 13: the university bar (UNIVERSITY.md §2). The blocks are asked for
  // above; the examples of automatic checks are run by checkDeeperExamples.
  const dp = lesson.deeper
  if (!dp) add(13, lessonFile, 'has no "deeper" part: every lesson has Go deeper (its formal model, a primary source and two to four problems; UNIVERSITY.md §2)')
  else {
    for (const id of dp.sources) if (!sourceIds.has(id)) add(13, lessonFile, `deeper: source "${id}" is not one of the lesson's sources`)
    if (dp.scene && scenes && !scenes.has(dp.scene)) add(13, lessonFile, `deeper: scene "${dp.scene}" is not exported by scenes.ts`)
    const pids = new Set()
    for (const pr of dp.problems) {
      if (pids.has(pr.id) || seen.has(pr.id)) add(13, lessonFile, `deeper: problem id "${pr.id}" is used twice`)
      pids.add(pr.id)
      if (pr.check?.type === 'choice' && !pr.check.options.includes(pr.check.answer)) add(13, lessonFile, `deeper ${pr.id}: the answer "${pr.check.answer}" is not one of its options`)
      if (pr.check?.type === 'run' && !(pr.check.engine in lesson.engines)) add(13, lessonFile, `deeper ${pr.id}: engine "${pr.check.engine}" is not in the lesson's engines`)
      if (pr.check?.type === 'run' && !existsSync(join(dir, 'deeper.ts'))) add(13, lessonFile, `deeper ${pr.id}: a run check needs the lesson's deeper.ts`)
    }
  }

  return problems
}

// ---------------------------------------------------------------- rule 13: Go deeper examples

/**
 * Every problem with an automatic check passes each of its "pass" examples
 * and fails each of its "fail" examples, through the same function the page
 * and the server use (client/src/engineering/lesson/deeper.ts).
 */
/** The engines a Go deeper run check may use, here in Node (the page passes its own). */
let nodeEngines = null
async function deeperEngines() {
  if (nodeEngines) return nodeEngines
  const { Sandbox } = await import(pathToFileURL(join(ROOT, 'client/src/engineering/engines/sandbox/engine.ts')).href)
  const serverSource = readFileSync(join(ROOT, 'client/src/engineering/engines/sandbox/server.js'), 'utf8')
  nodeEngines = { sandbox: (options) => Sandbox.app(options, { serverSource }) }
  return nodeEngines
}

export async function checkDeeperExamples(dir) {
  const problems = []
  const lessonFile = join(dir, 'lesson.json')
  let lesson
  try {
    lesson = readJson(lessonFile)
  } catch {
    return problems // rule 1 reports it
  }
  const list = lesson.deeper?.problems?.filter((p) => p.check && p.examples) ?? []
  if (!list.length) return problems
  const add = (message) => problems.push({ rule: 13, file: relative(ROOT, lessonFile), message })
  let run = {}
  if (list.some((p) => p.check.type === 'run')) {
    const file = join(dir, 'deeper.ts')
    if (!existsSync(file)) return problems // reported by checkLesson
    try {
      run = await import(pathToFileURL(file).href)
    } catch (e) {
      add(`deeper.ts cannot be loaded (${e.message})`)
      return problems
    }
  }
  for (const pr of list) {
    for (const [want, answers] of [[true, pr.examples.pass], [false, pr.examples.fail]])
      for (const a of answers) {
        let got
        try {
          got = await checkDeeper(pr, a, run, pr.check.type === 'run' ? await deeperEngines() : {})
        } catch (e) {
          add(`deeper ${pr.id}: checking ${JSON.stringify(a)} threw ${e.message}`)
          continue
        }
        if (got !== want) add(`deeper ${pr.id}: the ${want ? 'pass' : 'fail'} example ${JSON.stringify(a)} ${want ? 'fails' : 'passes'} its check`)
      }
  }
  return problems
}

// ---------------------------------------------------------------- rule 16: seeded variants

/** Seeds the checker draws per lesson (the tests draw 1,000). */
export const VARIANT_SEEDS = 100

/**
 * Seeded variants (VALUE.md V2, CONTRACTS.md C6): every seed gives a
 * solvable variant (each "variant" question has exactly one right option, and
 * no two options read the same once filled), the same seed gives the same
 * variant, and every {name} the check's text uses is a value the variant has.
 */
export async function checkVariants(dir, { seeds = VARIANT_SEEDS } = {}) {
  const problems = []
  const lessonFile = join(dir, 'lesson.json')
  let lesson
  try {
    lesson = readJson(lessonFile)
  } catch {
    return problems // rule 1 reports it
  }
  const { hasVariants, makeVariant, namesIn, VARIANT } = await import(pathToFileURL(join(ROOT, 'client/src/engineering/variants/variants.ts')).href)
  if (!hasVariants(lesson.params, lesson.check)) return problems
  const add = (message) => problems.push({ rule: 16, file: relative(ROOT, lessonFile), message })
  const enFile = join(dir, 'en.md')
  if (!existsSync(enFile)) return problems // rule 2 reports it
  const blocks = parseBlocksDetailed(readFileSync(enFile, 'utf8')).blocks
  let module = {}
  if (existsSync(join(dir, 'variants.ts'))) {
    try {
      module = await import(pathToFileURL(join(dir, 'variants.ts')).href)
    } catch (e) {
      add(`variants.ts cannot be loaded (${e.message})`)
      return problems
    }
  }
  for (const q of lesson.check) if (q.answer === VARIANT && typeof module[q.id] !== 'function') add(`check ${q.id}: variants.ts exports no ${q.id}(values, engines, files)`)
  if (problems.length) return problems
  const files = {}
  for (const f of [...lesson.code, ...(lesson.support ?? [])]) if (existsSync(join(dir, f))) files[f] = readFileSync(join(dir, f), 'utf8')
  const make = async (seed) => makeVariant({ params: lesson.params, questions: lesson.check, module, blocks, engines: await deeperEngines(), files, seed })
  const used = new Set()
  for (const q of lesson.check) for (const [k, v] of Object.entries(blocks)) if (k === q.id || k.startsWith(`${q.id}.`)) for (const n of namesIn(v)) used.add(n)
  for (let i = 0; i < seeds; i++) {
    const seed = `check-seed:${i}`
    let v
    try {
      v = await make(seed)
    } catch (e) {
      add(`seed "${seed}": ${e.message}`)
      continue
    }
    if (i === 0) {
      const again = await make(seed)
      if (JSON.stringify(again) !== JSON.stringify(v)) add(`seed "${seed}" gave two different variants`)
      for (const n of used) if (!(n in v.values)) add(`the check's text uses {${n}}, which no parameter or values() gives`)
    }
  }
  return problems
}

/**
 * The daily incidents (CONTRACTS.md C6): content/engineering/daily/<id>/ has
 * case.json, en.md with its blocks, and variants.ts when its answer is
 * "variant"; the lesson it runs exists; and a hundred days' seeds each give a
 * solvable case with every {name} filled.
 */
export async function checkDailies(contentDir, { seeds = VARIANT_SEEDS } = {}) {
  const problems = []
  const root = join(contentDir, 'daily')
  if (!existsSync(root)) return problems
  const { makeVariant, namesIn, fill, VARIANT } = await import(pathToFileURL(join(ROOT, 'client/src/engineering/variants/variants.ts')).href)
  const { caseBlocks, dailyQuestion, dailySeed } = await import(pathToFileURL(join(ROOT, 'client/src/engineering/variants/daily.ts')).href)
  const lessons = new Map(lessonDirs(contentDir).flatMap((d) => {
    try {
      const l = readJson(join(d, 'lesson.json'))
      return [[l.id, { lesson: l, dir: d }]]
    } catch {
      return []
    }
  }))
  for (const id of readdirSync(root)) {
    const dir = join(root, id)
    if (!statSync(dir).isDirectory()) continue
    const file = join(dir, 'case.json')
    const add = (message) => problems.push({ rule: 16, file: relative(ROOT, existsSync(file) ? file : dir), message })
    if (!existsSync(file)) {
      add('a daily incident needs its case.json')
      continue
    }
    let c
    try {
      c = readJson(file)
    } catch (e) {
      add(`case.json does not parse (${e.message})`)
      continue
    }
    if (c.id !== id) add(`its id "${c.id}" is not its folder's name`)
    if (!Number.isInteger(c.version) || c.version < 1) add('version must be a whole number from 1')
    if (!Number.isInteger(c.minutes) || c.minutes < 1 || c.minutes > 10) add('minutes must be 1 to 10: a daily incident is short')
    if (!Array.isArray(c.options) || c.options.length < 2 || new Set(c.options).size !== c.options.length) add('options must be two or more, each once')
    if (c.answer !== VARIANT && !c.options?.includes(c.answer)) add(`the answer "${c.answer}" is not one of its options`)
    const found = lessons.get(c.lesson)
    if (!found) add(`lesson "${c.lesson}" does not exist`)
    else if (found.lesson.module !== c.module) add(`module "${c.module}" is not lesson ${c.lesson}'s module`)
    const en = join(dir, 'en.md')
    if (!existsSync(en)) {
      add('a daily incident needs its en.md')
      continue
    }
    const parsed = parseBlocksDetailed(readFileSync(en, 'utf8'))
    for (const p of parsed.problems) add(`en.md: ${p.message}`)
    const want = ['title', 'case', ...(c.options ?? []).flatMap((o) => [o, `${o}.why`]), 'explain']
    for (const k of want) if (!parsed.blocks[k]) add(`en.md has no "${k}" block`)
    for (const k of Object.keys(parsed.blocks)) if (!want.includes(k)) add(`en.md has a block "${k}" that a daily incident does not use`)
    if (problems.some((p) => p.file.includes(`daily/${id}`)) || !found) continue
    let mod = {}
    if (existsSync(join(dir, 'variants.ts'))) mod = await import(pathToFileURL(join(dir, 'variants.ts')).href)
    if (c.answer === VARIANT && typeof mod.answer !== 'function') {
      add('its answer is "variant", so variants.ts must export answer(values, engines, files)')
      continue
    }
    const files = {}
    for (const f of [...found.lesson.code, ...(found.lesson.support ?? [])]) if (existsSync(join(found.dir, f))) files[f] = readFileSync(join(found.dir, f), 'utf8')
    const blocks = caseBlocks(c, parsed.blocks)
    const used = new Set(Object.values(parsed.blocks).flatMap((t) => namesIn(t)))
    for (let i = 0; i < seeds; i++) {
      const day = new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10)
      let v
      try {
        v = await makeVariant({ params: c.params, questions: [dailyQuestion(c)], module: { values: mod.values, answer: mod.answer }, blocks, engines: await deeperEngines(), files, seed: dailySeed(day) })
      } catch (e) {
        add(`day ${day}: ${e.message}`)
        continue
      }
      if (i === 0) for (const n of used) if (!(n in v.values)) add(`its text uses {${n}}, which no parameter or values() gives`)
      if (i === 0 && fill(parsed.blocks.title, v.values).includes('{')) add('its title is not filled')
    }
  }
  return problems
}

// ---------------------------------------------------------------- rule 13: a lab in every module

/** Names a TypeScript file exports (read, not run). */
function exportedNames(file) {
  const sf = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TS)
  const names = new Set()
  for (const st of sf.statements) {
    if (!st.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)) continue
    if ((ts.isFunctionDeclaration(st) || ts.isClassDeclaration(st)) && st.name) names.add(st.name.text)
    if (ts.isVariableStatement(st)) for (const d of st.declarationList.declarations) if (ts.isIdentifier(d.name)) names.add(d.name.text)
  }
  return names
}

/**
 * Every module with lessons has a lab (UNIVERSITY.md §4): lab/lab.json, its
 * starter files, lab/en.md with the task and one line per test, lab/visible.ts
 * with the visible tests, and the hidden tests as server code in
 * <labsDir>/<module>.js (never under client/ or content/: RISKS.md R46).
 */
export function checkLabs(contentDir, { labsDir = join(ROOT, 'src/engineering/labs'), languages = ['en'] } = {}) {
  const problems = []
  const add = (file, message) => problems.push({ rule: 13, file: relative(ROOT, file), message })
  const r = relative(ROOT, labsDir)
  if (r.startsWith('client') || r.startsWith('content')) add(labsDir, 'hidden lab tests must live in server code, never where the browser can load them')
  const modules = existsSync(contentDir) ? readdirSync(contentDir).filter((m) => /^[0-9]{2}-/.test(m) && statSync(join(contentDir, m)).isDirectory()) : []
  for (const mod of modules) {
    if (!lessonDirs(contentDir).some((d) => basename(dirname(d)) === mod)) continue
    const labDir = join(contentDir, mod, 'lab')
    const labFile = join(labDir, 'lab.json')
    if (!existsSync(labFile)) {
      add(labFile, `module ${mod} has no lab: every module ends with one (UNIVERSITY.md §4)`)
      continue
    }
    let lab
    try {
      lab = readJson(labFile)
    } catch (e) {
      add(labFile, `cannot be read as JSON (${e.message})`)
      continue
    }
    if (!validateLab(lab)) {
      for (const m of schemaErrors(validateLab.errors)) add(labFile, m)
      continue
    }
    if (lab.module !== mod) add(labFile, `module is "${lab.module}" but the lab sits in ${mod}/`)
    let bytes = 0
    for (const f of lab.starter) {
      if (!existsSync(join(labDir, f))) add(labFile, `${f} is listed but missing`)
      else bytes += statSync(join(labDir, f)).size
    }
    if (lab.starter.length > lab.limits.files) add(labFile, `${lab.starter.length} starter files, more than its own limit of ${lab.limits.files}`)
    if (bytes > lab.limits.bytes) add(labFile, `the starter files are ${bytes} bytes, more than its own limit of ${lab.limits.bytes}`)
    const both = [...lab.visible, ...lab.hidden.tests]
    for (const id of lab.visible) if (lab.hidden.tests.includes(id)) add(labFile, `test "${id}" is both visible and hidden`)
    // the text
    const enFile = join(labDir, 'en.md')
    for (const code of languages) {
      const f = join(labDir, `${code}.md`)
      if (code !== 'en' && !existsSync(f)) continue
      if (!existsSync(f)) {
        add(f, 'the English text of the lab is missing')
        continue
      }
      const parsed = parseBlocksDetailed(readFileSync(f, 'utf8'))
      for (const pr of parsed.problems) problems.push({ rule: 13, file: relative(ROOT, f), line: pr.at, message: pr.message })
      const want = new Set(['task', ...both.map((t) => `test ${t}`)])
      for (const k of want) if (!(k in parsed.blocks)) add(f, `block "@@ ${k}" is missing`)
      for (const m of parsed.markers) if (!want.has(m.key)) add(f, `"@@ ${m.key}" is not the task or one of the lab's tests`)
    }
    // the visible tests
    const visibleFile = join(labDir, 'visible.ts')
    if (!existsSync(visibleFile)) add(visibleFile, 'is missing: the visible tests the learner runs while working')
    else {
      const names = exportedNames(visibleFile)
      for (const id of lab.visible) if (!names.has(id.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase()))) add(visibleFile, `exports no test for "${id}" (as ${id.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase())})`)
    }
    // the hidden tests: server code
    const hiddenFile = join(labsDir, `${mod}.js`)
    if (!existsSync(hiddenFile)) {
      add(hiddenFile, `is missing: the hidden tests of module ${mod}'s lab (server code, RISKS.md R46)`)
      continue
    }
    let hidden
    try {
      hidden = createRequire(import.meta.url)(hiddenFile)
    } catch (e) {
      add(hiddenFile, `cannot be loaded (${e.message})`)
      continue
    }
    if (hidden.module !== mod) add(hiddenFile, `module is "${hidden.module}", not ${mod}`)
    if (hidden.version !== lab.version) add(hiddenFile, `version ${hidden.version} differs from lab.json's ${lab.version}`)
    if (typeof hidden.variant !== 'function') add(hiddenFile, 'exports no variant(rng): the seeded hidden variants')
    const ids = Array.isArray(hidden.tests) ? hidden.tests.map((t) => t?.id) : []
    if (!Array.isArray(hidden.tests) || hidden.tests.some((t) => typeof t?.run !== 'function')) add(hiddenFile, 'tests must be a list of { id, run }')
    for (const id of lab.hidden.tests) if (!ids.includes(id)) add(hiddenFile, `has no hidden test "${id}" (lab.json lists it)`)
    for (const id of ids) if (!lab.hidden.tests.includes(id)) add(hiddenFile, `hidden test "${id}" is not in lab.json`)
  }
  return problems
}

// ---------------------------------------------------------------- rule 14: coverage

/** The lesson ids the plan fixes (docs/engineering/CURRICULUM.md), as check-plan.mjs reads them. */
/** Rule 15: every module with lessons has a placement check, complete in every language. */
export function checkPlacements(contentDir, { languages = ['en'] } = {}) {
  const problems = []
  const add = (file, message, line) => problems.push({ rule: 15, file: relative(ROOT, file), ...(line ? { line } : {}), message })
  const modules = existsSync(contentDir) ? readdirSync(contentDir).filter((m) => /^[0-9]{2}-/.test(m) && statSync(join(contentDir, m)).isDirectory()) : []
  for (const mod of modules) {
    if (!lessonDirs(contentDir).some((d) => basename(dirname(d)) === mod)) continue
    const dir = join(contentDir, mod, 'placement')
    const file = join(dir, 'placement.json')
    if (!existsSync(file)) {
      add(file, `module ${mod} has no placement check ("I already know this", PEDAGOGY.md §4)`)
      continue
    }
    let placement
    try {
      placement = readJson(file)
    } catch (e) {
      add(file, `cannot be read as JSON (${e.message})`)
      continue
    }
    if (!validatePlacement(placement)) {
      for (const e of validatePlacement.errors) add(file, `${e.instancePath || '(root)'} ${e.message}${e.params?.additionalProperty ? ` ("${e.params.additionalProperty}")` : ''}`)
      continue
    }
    if (placement.module !== mod) add(file, `module is "${placement.module}" but the check sits in ${mod}/`)
    const ids = new Set()
    for (const q of placement.questions) {
      if (ids.has(q.id)) add(file, `question id "${q.id}" is used twice`)
      ids.add(q.id)
      if (!q.options.includes(q.answer)) add(file, `question ${q.id}: the answer "${q.answer}" is not one of its options`)
    }
    const required = ['placement', ...placement.questions.flatMap((q) => [q.id, ...q.options.flatMap((o) => [`${q.id}.${o}`, `${q.id}.${o}.why`])])]
    const en = join(dir, 'en.md')
    if (!existsSync(en)) {
      add(en, 'the English text is missing')
      continue
    }
    for (const f of readdirSync(dir).filter((n) => n.endsWith('.md'))) {
      const code = f.slice(0, -3)
      if (!languages.includes(code)) {
        add(join(dir, f), `"${code}" is not a language in content/engineering/languages.json`)
        continue
      }
      const parsed = parseBlocksDetailed(readFileSync(join(dir, f), 'utf8'))
      for (const pr of parsed.problems) add(join(dir, f), pr.message, pr.at)
      for (const k of required) if (!(k in parsed.blocks)) add(join(dir, f), `block "@@ ${k}" is missing`)
      for (const m of parsed.markers) if (!required.includes(m.key)) add(join(dir, f), `"@@ ${m.key}" is not a part of the placement check`, m.at)
    }
  }
  return problems
}

export function curriculumLessons(file = join(ROOT, 'docs/engineering/CURRICULUM.md')) {
  return new Set([...readFileSync(file, 'utf8').matchAll(/^\| (\d{2}-\d{2}) \|/gm)].map((m) => m[1]))
}

/**
 * The coverage map (UNIVERSITY.md §3): every unit names the lessons that
 * teach it or the reason it is out of scope, every lesson it names exists,
 * and every unit's source is listed.
 */
export function checkCoverage(contentDir, { lessons = curriculumLessons() } = {}) {
  const problems = []
  const file = join(contentDir, 'coverage.json')
  const add = (message) => problems.push({ rule: 14, file: relative(ROOT, file), message })
  if (!existsSync(file)) {
    add('is missing: the coverage map of CS2023 and the benchmark courses (UNIVERSITY.md §3)')
    return problems
  }
  let cov
  try {
    cov = readJson(file)
  } catch (e) {
    add(`cannot be read as JSON (${e.message})`)
    return problems
  }
  if (!validateCoverage(cov)) {
    // a unit with neither lessons nor a reason fails the schema's oneOf; say it plainly
    for (const [i, u] of (Array.isArray(cov.units) ? cov.units : []).entries())
      if (u && !u.lessons && !u.out) add(`unit ${u.id ?? i} names no lesson that teaches it and no reason it is out of scope`)
    for (const m of schemaErrors(validateCoverage.errors)) if (!/must match exactly one schema|must have required property '(lessons|out)'|must NOT be valid/.test(m)) add(m)
    if (!problems.length) for (const m of schemaErrors(validateCoverage.errors)) add(m)
    return problems
  }
  const ids = new Set()
  for (const u of cov.units) {
    if (ids.has(u.id)) add(`unit ${u.id} is listed twice`)
    ids.add(u.id)
    if (!cov.sources[u.source]) add(`unit ${u.id}: source "${u.source}" is not in sources`)
    if (u.id.includes(':') && u.id.split(':')[0] !== u.source) add(`unit ${u.id}: its id names another source than "${u.source}"`)
    for (const l of u.lessons ?? []) if (!lessons.has(l)) add(`unit ${u.id}: lesson ${l} does not exist (docs/engineering/CURRICULUM.md)`)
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
      // A site that is slow or briefly down must not fail every pull request: three tries, 2 s and 6 s apart.
      for (let attempt = 0; attempt < 3; attempt++) {
        if (attempt) await new Promise((r) => setTimeout(r, attempt === 1 ? 2000 : 6000))
        try {
          const res = await fetch(url, { signal: AbortSignal.timeout(20000), headers: { 'user-agent': 'nexora-engineering-check' } })
          if (res.ok) {
            writeFileSync(fileOf(url), await res.text())
            break
          }
          if (res.status < 500 && res.status !== 429) break // a 404 or 403 will not change on a retry
        } catch {}
      }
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

export async function checkAll({ contentDir = join(ROOT, 'content/engineering'), offline = false, cacheDir, sourcesAndLint = true, labsDir } = {}) {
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
  for (const d of dirs) problems.push(...(await checkDeeperExamples(d)))
  for (const d of dirs) problems.push(...(await checkVariants(d)))
  problems.push(...(await checkDailies(contentDir)))
  problems.push(...checkLabs(contentDir, { ...(labsDir ? { labsDir } : {}), languages: shared.languages }))
  problems.push(...checkPlacements(contentDir, { languages: shared.languages }))
  problems.push(...checkCoverage(contentDir))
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
  const labsDir = arg('--labs') ? join(process.cwd(), arg('--labs')) : undefined
  const { problems, lessons } = await checkAll({ ...(contentDir ? { contentDir } : {}), ...(labsDir ? { labsDir } : {}), offline: process.argv.includes('--offline') })
  for (const p of problems) console.error(`${p.file}${p.line ? `:${p.line}` : ''}  [rule ${p.rule}] ${p.message}`)
  if (problems.length) {
    console.error(`\n${problems.length} problem(s).`)
    process.exit(1)
  }
  console.log(`Engineering check OK: ${lessons} lesson(s), their labs and placement checks, the coverage map, shared content, interface words and sources.`)
}

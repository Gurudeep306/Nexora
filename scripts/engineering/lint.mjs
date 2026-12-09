// Source rules for client/src/engineering/ (CONTRACTS.md C1; LESSON-SPEC.md §6
// rule 8), read with the TypeScript parser so comments and strings never
// confuse them:
//
// 1. Engine cores (engines/core/ and engines/<name>/core/) are deterministic
//    (RISKS.md R38): only the exactly specified Math functions; no Date,
//    Math.random, `**`, Intl or locale formatting, timers, DOM, network or
//    globals; only relative imports.
// 2. Third-party packages are imported only in adapters/ (TECH.md §1 rule 3).
// 3. No learner-facing literal text in views/, engines/ or a lesson's
//    scenes.ts: words on screen are message ids, read through t().
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join, relative, sep } from 'node:path'

const ROOT = new URL('../../', import.meta.url).pathname
const ts = createRequire(join(ROOT, 'client/package.json'))('typescript')

/** Math members the standard specifies exactly (C1 lists sqrt, floor, round, abs, min, max and integer operations). */
const MATH_OK = new Set(['sqrt', 'floor', 'round', 'abs', 'min', 'max', 'ceil', 'trunc', 'sign', 'imul', 'clz32', 'fround', 'PI', 'E', 'LN2', 'LN10', 'LOG2E', 'LOG10E', 'SQRT2', 'SQRT1_2'])
/** Globals an engine core may not touch: time, randomness, the page, the network, timers, locale. */
const CORE_GLOBALS = new Set([
  'Date', 'performance', 'crypto', 'window', 'document', 'globalThis', 'self', 'navigator', 'location', 'localStorage', 'sessionStorage', 'indexedDB',
  'fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource', 'setTimeout', 'setInterval', 'setImmediate', 'requestAnimationFrame', 'queueMicrotask', 'Intl', 'process', 'require',
])
const LOCALE_METHODS = new Set(['toLocaleString', 'toLocaleDateString', 'toLocaleTimeString', 'localeCompare', 'toLocaleUpperCase', 'toLocaleLowerCase'])

const posOf = (sf, node) => sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1

function parse(file, text) {
  const kind = file.endsWith('.tsx') ? ts.ScriptKind.TSX : file.endsWith('.ts') ? ts.ScriptKind.TS : ts.ScriptKind.JS
  return ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, kind)
}

const isPackage = (spec) => !spec.startsWith('.') && !spec.startsWith('/') && !spec.startsWith('@/') && !spec.startsWith('node:')

function importSpecifiers(sf) {
  const out = []
  const visit = (n) => {
    if ((ts.isImportDeclaration(n) || ts.isExportDeclaration(n)) && n.moduleSpecifier && ts.isStringLiteral(n.moduleSpecifier)) out.push([n.moduleSpecifier.text, n])
    if (ts.isCallExpression(n) && n.expression.kind === ts.SyntaxKind.ImportKeyword && n.arguments[0] && ts.isStringLiteral(n.arguments[0])) out.push([n.arguments[0].text, n])
    ts.forEachChild(n, visit)
  }
  visit(sf)
  return out
}

/** Rule 1: what an engine core may not do. */
export function lintCore(file, text) {
  const sf = parse(file, text)
  const problems = []
  const add = (node, message) => problems.push({ file, line: posOf(sf, node), message })
  for (const [spec, node] of importSpecifiers(sf)) if (!spec.startsWith('.')) add(node, `engine cores import only relative files, not "${spec}"`)
  const visit = (n) => {
    if (ts.isPropertyAccessExpression(n) && ts.isIdentifier(n.expression) && n.expression.text === 'Math') {
      const name = n.name.text
      if (name === 'random') add(n, 'Math.random is not deterministic: use rng() from engines/core/seed.ts')
      else if (!MATH_OK.has(name)) add(n, `Math.${name} is approximate and differs between browsers: use engines/core/math.ts`)
    }
    if (ts.isElementAccessExpression(n) && ts.isIdentifier(n.expression) && n.expression.text === 'Math') add(n, 'Math[…] hides which function is called; name it')
    if (ts.isBinaryExpression(n) && (n.operatorToken.kind === ts.SyntaxKind.AsteriskAsteriskToken || n.operatorToken.kind === ts.SyntaxKind.AsteriskAsteriskEqualsToken))
      add(n, '`**` is Math.pow, which is approximate: use powInt() or pow() from engines/core/math.ts')
    if (ts.isIdentifier(n) && CORE_GLOBALS.has(n.text)) {
      const p = n.parent
      const isDeclName = p && (ts.isVariableDeclaration(p) || ts.isParameter(p) || ts.isFunctionDeclaration(p) || ts.isPropertyAssignment(p) || ts.isPropertySignature(p) || ts.isMethodDeclaration(p)) && p.name === n
      const isMember = p && ts.isPropertyAccessExpression(p) && p.name === n
      const isTypeRef = p && (ts.isTypeReferenceNode(p) || ts.isQualifiedName(p) || ts.isImportSpecifier(p))
      if (!isDeclName && !isMember && !isTypeRef) add(n, `engine cores may not use ${n.text} (time, randomness, the page, the network and locale come in as inputs)`)
    }
    if (ts.isPropertyAccessExpression(n) && LOCALE_METHODS.has(n.name.text)) add(n, `${n.name.text} depends on the device's locale`)
    ts.forEachChild(n, visit)
  }
  visit(sf)
  return problems
}

/** Rule 2: packages only in adapters/. */
export function lintImports(file, text) {
  const sf = parse(file, text)
  return importSpecifiers(sf)
    .filter(([spec]) => isPackage(spec))
    .map(([spec, node]) => ({ file, line: posOf(sf, node), message: `"${spec}" is a third-party package: import it only in client/src/engineering/adapters/` }))
}

/*
  Rule 3: learner-facing words. A string reaches the screen as JSX text, a
  JSX attribute a person reads (title, alt, aria-label, placeholder, label),
  or a plain string literal that reads as words: two or more words with a
  space and at least one capital letter or sentence punctuation. Message ids
  ('eng.ui.next-step'), kinds, CSS classes and paths never match. A literal
  that is not shown can be marked with a comment on the line before:
  // not-shown: <reason>
  An engine core that reproduces a real system's own output (NexoraDB prints
  PostgreSQL's error messages, EXPLAIN lines and command tags, which are
  never translated) says so once, on a line of its own near the top:
  // verbatim-output: <the system whose output it reproduces>
  Only files under engines/<name>/core/ may use it.
*/
const SHOWN_ATTRS = new Set(['title', 'alt', 'aria-label', 'placeholder', 'label', 'aria-description'])
const looksLikeWords = (s) => /[A-Za-z]{2,}\s+[A-Za-z]{2,}/.test(s) && (/[A-Z]/.test(s) || /[.!?:,;]\s|[.!?]$/.test(s)) && !/^eng\.[a-z]/.test(s)

export function lintShownText(file, text) {
  const sf = parse(file, text)
  const lines = text.split('\n')
  const problems = []
  // Developer messages never reach a learner: text inside `new …Error(…)` or console.*(…).
  const forDevelopers = (node) => {
    for (let p = node.parent; p; p = p.parent) {
      if (ts.isNewExpression(p) && ts.isIdentifier(p.expression) && /Error$/.test(p.expression.text)) return true
      if (ts.isCallExpression(p) && ts.isPropertyAccessExpression(p.expression) && ts.isIdentifier(p.expression.expression) && p.expression.expression.text === 'console') return true
      if (ts.isFunctionLike(p) || ts.isSourceFile(p)) return false
    }
    return false
  }
  const verbatim = /\/engines\/[a-z]+\/core\//.test(file.replace(/\\/g, '/')) && /^\/\/[ \t]*verbatim-output:[ \t]*\S/m.test(lines.slice(0, 40).join('\n'))
  const allowed = (node) => {
    if (verbatim || forDevelopers(node)) return true
    const line = posOf(sf, node)
    return /\/\/\s*not-shown\b/.test(lines[line - 2] ?? '') || /\/\/\s*not-shown\b/.test(lines[line - 1] ?? '')
  }
  const add = (node, s) => {
    if (!allowed(node)) problems.push({ file, line: posOf(sf, node), message: `learner-facing text "${s.slice(0, 60)}" must be a message id read through t()` })
  }
  const visit = (n) => {
    if (ts.isJsxText(n) && /[A-Za-z]{2,}/.test(n.text)) add(n, n.text.trim())
    else if (ts.isJsxAttribute(n) && n.initializer && ts.isStringLiteral(n.initializer) && SHOWN_ATTRS.has(n.name.getText(sf)) && /[A-Za-z]{2,}/.test(n.initializer.text)) add(n, n.initializer.text)
    else if ((ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) && looksLikeWords(n.text)) {
      const p = n.parent
      const isImport = p && (ts.isImportDeclaration(p) || ts.isExportDeclaration(p) || ts.isExternalModuleReference(p))
      const isKey = p && ts.isPropertyAssignment(p) && p.name === n
      const isType = p && ts.isLiteralTypeNode(p)
      const isAttr = p && ts.isJsxAttribute(p)
      if (!isImport && !isKey && !isType && !isAttr) add(n, n.text)
    } else if (ts.isTemplateExpression(n)) {
      const words = n.head.text + n.templateSpans.map((s) => ' ' + s.literal.text).join('')
      if (looksLikeWords(words)) add(n, words.trim())
    }
    ts.forEachChild(n, visit)
  }
  visit(sf)
  return problems
}

function walk(dir) {
  if (!existsSync(dir)) return []
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name)
    return statSync(p).isDirectory() ? walk(p) : [p]
  })
}

/** Every rule over the course's source tree (and lessons' scenes.ts under contentDir). */
export function lintEngineering({ srcDir = join(ROOT, 'client/src/engineering'), contentDir = join(ROOT, 'content/engineering') } = {}) {
  const problems = []
  const rel = (f) => relative(ROOT, f)
  for (const file of walk(srcDir).filter((f) => /\.(ts|tsx)$/.test(f))) {
    const text = readFileSync(file, 'utf8')
    const r = relative(srcDir, file).split(sep)
    const inCore = r[0] === 'engines' && (r[1] === 'core' || r[2] === 'core')
    const inAdapters = r[0] === 'adapters'
    if (inCore) problems.push(...lintCore(rel(file), text))
    if (!inAdapters) problems.push(...lintImports(rel(file), text))
    if (r[0] === 'views' || r[0] === 'engines') problems.push(...lintShownText(rel(file), text))
  }
  for (const file of walk(contentDir).filter((f) => f.endsWith(`${sep}scenes.ts`))) problems.push(...lintShownText(rel(file), readFileSync(file, 'utf8')))
  return problems
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const problems = lintEngineering()
  for (const p of problems) console.error(`${p.file}:${p.line}  ${p.message}`)
  if (problems.length) process.exit(1)
  console.log('engineering sources: no problems')
}

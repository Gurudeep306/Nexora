// S10 (throwaway): the first subset of each test suite, run by a small harness that
// reads the suite's own format, against a stub engine (and, where useful, a reference).
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { newQuickJSWASMModuleFromVariant } from 'quickjs-emscripten-core'
import variant from '@jitl/quickjs-wasmfile-release-sync'
import { instrument } from '../s1/spike.mjs'
import { PGlite } from '@electric-sql/pglite'

const SU = path.join(import.meta.dirname, '../suites')
const which = process.argv[2] || 'all'
const out = {}

// ---------- test262: does the step-recording pass change what JavaScript does? ----------
if (which === 'all' || which === 'test262') {
  const QuickJS = await newQuickJSWASMModuleFromVariant(variant)
  const H = (f) => fs.readFileSync(path.join(SU, 'test262/harness', f), 'utf8')
  const harness = H('assert.js') + '\n' + H('sta.js') + '\n' + H('compareArray.js')
  const dir = path.join(SU, 'test262/test/language', process.env.T262 || 'statements/for')
  const files = fs.readdirSync(dir, { recursive: true }).filter((f) => f.endsWith('.js') && !f.includes('_FIXTURE'))
  const PRE = 'var __ev=[];function __r(id){__ev.push(id)}\n'
  const run = (code) => {
    const rt = QuickJS.newRuntime(); rt.setMemoryLimit(64 << 20); let n = 0; rt.setInterruptHandler(() => ++n > 2e6)
    const vm = rt.newContext()
    try { const r = vm.evalCode(code); if (r.error) { const e = vm.dump(r.error); r.error.dispose(); return { ok: false, err: (e && e.name) || String(e) } } r.value.dispose(); return { ok: true } }
    finally { vm.dispose(); rt.dispose() }
  }
  const res = { files: files.length, skipped: {}, plain: { pass: 0, fail: 0 }, instrumented: { pass: 0, fail: 0 }, differ: [] }
  for (const f of files) {
    const src = fs.readFileSync(path.join(dir, f), 'utf8')
    const meta = (src.match(/\/\*---([\s\S]*?)---\*\//) || [])[1] || ''
    const flags = (meta.match(/flags:\s*\[([^\]]*)\]/) || [])[1] || ''
    const includes = ((meta.match(/includes:\s*\[([^\]]*)\]/) || [])[1] || '').split(',').map((s) => s.trim()).filter(Boolean)
    const neg = (meta.match(/negative:\s*\n\s*phase:\s*(\w+)\s*\n\s*type:\s*(\w+)/) || []).slice(1)
    const skip = /module|async|raw/.test(flags) ? 'module/async/raw' : includes.some((i) => !['compareArray.js'].includes(i)) ? 'needs more harness files' : null
    if (skip) { res.skipped[skip] = (res.skipped[skip] || 0) + 1; continue }
    const strict = /onlyStrict/.test(flags)
    const judge = (r) => (neg.length ? !r.ok && r.err === neg[1] : r.ok)
    const plain = run((strict ? '"use strict";\n' : '') + harness + '\n' + src)
    let inst
    try { inst = run((strict ? '"use strict";\n' : '') + harness + '\n' + PRE + instrument((strict ? '"use strict";\n' : '') + src).code) }
    catch (e) { inst = { ok: false, err: e instanceof SyntaxError ? 'SyntaxError' : e.name } } // the instrumenter's own parser refused it
    const a = judge(plain), b = judge(inst)
    res.plain[a ? 'pass' : 'fail']++; res.instrumented[b ? 'pass' : 'fail']++
    if (a !== b) res.differ.push({ file: f, plain: a ? 'pass' : plain.err, instrumented: b ? 'pass' : inst.err, strict })
  }
  out.test262 = res
}

// ---------- sqllogictest select1.test: a stub engine and PGlite ----------
if (which === 'all' || which === 'slt') {
  const lines = fs.readFileSync(path.join(SU, 'slt-mirror/test/select1.test'), 'utf8').split('\n')
  const recs = []; let skipNext = false
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i]
    if (/^(skipif|onlyif)\s+(\S+)/.test(l)) { const [, k, db] = l.match(/^(skipif|onlyif)\s+(\S+)/); if ((k === 'skipif' && db === 'postgresql') || (k === 'onlyif' && db !== 'postgresql')) skipNext = true; continue }
    const st = l.match(/^statement (ok|error)/), q = l.match(/^query (\S+) (\S+)/)
    if (!st && !q) continue
    const sql = []; i++
    while (i < lines.length && lines[i] !== '' && lines[i] !== '----') sql.push(lines[i++])
    const want = []
    if (lines[i] === '----') { i++; while (i < lines.length && lines[i] !== '') want.push(lines[i++]) }
    if (!skipNext) recs.push(st ? { kind: 'statement', expect: st[1], sql: sql.join('\n') } : { kind: 'query', types: q[1], sort: q[2], sql: sql.join('\n'), want })
    skipNext = false
  }
  const fmt = (v, t) => (v === null ? 'NULL' : t === 'I' ? String(Math.trunc(Number(v))) : t === 'R' ? Number(v).toFixed(3) : v === '' ? '(empty)' : String(v).replace(/[^\x20-\x7e]/g, '@'))
  const check = (rows, r) => {
    let rs = rows.map((row) => Object.values(row).map((v, j) => fmt(v, r.types[j])))
    if (r.sort === 'rowsort') rs.sort((a, b) => (a.join('\n') < b.join('\n') ? -1 : 1))
    let vals = rs.flat(); if (r.sort === 'valuesort') vals.sort()
    const m = r.want[0] && r.want[0].match(/^(\d+) values hashing to ([0-9a-f]+)$/)
    if (m) return vals.length === +m[1] && crypto.createHash('md5').update(vals.map((v) => v + '\n').join('')).digest('hex') === m[2]
    return vals.length === r.want.length && vals.every((v, k) => v === r.want[k])
  }
  const engines = { stub: { query: async () => { throw new Error('not built') }, exec: async () => { throw new Error('not built') } } }
  const pg = new PGlite(); await pg.waitReady; engines.pglite = pg
  const res = { records: recs.length, statements: recs.filter((r) => r.kind === 'statement').length, queries: recs.filter((r) => r.kind === 'query').length }
  for (const [name, db] of Object.entries(engines)) {
    let pass = 0, fail = 0; const firstFails = []; const t0 = performance.now()
    for (const r of recs) {
      let ok
      try {
        if (r.kind === 'statement') { await db.exec(r.sql); ok = r.expect === 'ok' }
        else ok = check((await db.query(r.sql, [], { rowMode: 'array' })).rows, r)
      } catch (e) { ok = r.kind === 'statement' && r.expect === 'error'; if (!ok && firstFails.length < 3 && name !== 'stub') firstFails.push(e.message.slice(0, 120)) }
      ok ? pass++ : fail++
      if (!ok && name !== 'stub' && firstFails.length < 3 && r.kind === 'query') firstFails.push(r.sql.slice(0, 120))
    }
    res[name] = { pass, fail, ms: Math.round(performance.now() - t0), firstFails }
  }
  out.sqllogictest = res
}

// ---------- HTTP cache-tests: every test read, run against a cache that never stores ----------
if (which === 'all' || which === 'cache') {
  const suites = (await import(path.join(SU, 'cache-tests/tests/index.mjs'))).default
  let tests = 0, meets = 0
  const kinds = {}
  for (const s of suites) for (const t of s.tests) {
    tests++; kinds[t.kind || 'required'] = (kinds[t.kind || 'required'] || 0) + 1
    // A cache that never stores answers every request from the server: it meets a test only
    // when no request expects a cached or validated answer.
    if (!t.requests.some((r) => r.expected_type && r.expected_type !== 'not_cached')) meets++
  }
  out.cacheTests = { suites: suites.length, tests, byKind: kinds, noCacheStubMeets: meets }
}

// ---------- web-platform-tests: cookie name and value tables, against an empty jar ----------
if (which === 'all' || which === 'wpt') {
  const res = {}
  for (const f of ['cookies/name/name.html', 'cookies/value/value.html']) {
    const html = fs.readFileSync(path.join(SU, 'wpt', f), 'utf8')
    const cases = [...html.matchAll(/cookie:\s*("(?:[^"\\]|\\.)*"|`[^`]*`|\[[^\]]*\]|'(?:[^'\\]|\\.)*')\s*,\s*expected:\s*("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`[^`]*`)/g)]
    const stubJar = () => '' // a jar that keeps nothing
    res[f] = { cases: cases.length, emptyJarPasses: cases.filter((c) => Function(`return ${c[2]}`)() === stubJar()).length }
  }
  out.wptCookies = res
}
console.log(JSON.stringify(out, null, 1))

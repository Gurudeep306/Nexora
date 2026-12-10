#!/usr/bin/env node
// test262 through jsrun (ENGINES.md §5, RISKS.md R5): every test of the
// vendored subset (tests/fixtures/engineering/test262) runs twice in jsrun,
// plain and instrumented, with the same prelude and harness. Recording steps
// must never change a result.
//
//   node scripts/engineering/test262.mjs            summary
//   node scripts/engineering/test262.mjs --list     every test whose two runs differ
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { pathToFileURL } from 'node:url'

const ROOT = new URL('../../', import.meta.url).pathname
export const SUITE = join(ROOT, 'tests/fixtures/engineering/test262')
const { jsrun } = await import(pathToFileURL(join(ROOT, 'client/src/engineering/engines/jsrun/host.ts')).href)

const harness = (f) => readFileSync(join(SUITE, 'harness', f), 'utf8')

/** The test's metadata block (/*--- … ---*\/): includes, flags and the negative expectation. */
export function meta(src) {
  const m = (src.match(/\/\*---([\s\S]*?)---\*\//) || [])[1] || ''
  const list = (key) => ((m.match(new RegExp(`${key}:\\s*\\[([^\\]]*)\\]`)) || [])[1] || '').split(',').map((s) => s.trim()).filter(Boolean)
  const neg = m.match(/negative:\s*\n\s*phase:\s*(\w+)\s*\n\s*type:\s*(\w+)/)
  return { includes: list('includes'), flags: list('flags'), negative: neg ? { phase: neg[1], type: neg[2] } : null }
}

export function tests() {
  const out = []
  const walk = (d) => {
    for (const n of readdirSync(d)) {
      const p = join(d, n)
      if (statSync(p).isDirectory()) walk(p)
      else if (n.endsWith('.js') && !n.includes('_FIXTURE')) out.push(p)
    }
  }
  walk(join(SUITE, 'test'))
  return out.sort()
}

/** Runs one test once. Returns { pass, why }. */
export async function runOne(file, { instrument, threads = false }) {
  const src = readFileSync(file, 'utf8')
  const { includes, flags, negative } = meta(src)
  const raw = flags.includes('raw')
  const async = flags.includes('async')
  const strict = flags.includes('onlyStrict')
  const setup = raw
    ? ''
    : ['var print = function () { console.log.apply(console, arguments) };', harness('assert.js'), harness('sta.js'), async ? harness('doneprintHandle.js') : '', ...includes.map(harness)].join('\n')
  const e = jsrun()
  await e.start({
    engine: 'jsrun',
    engineVersion: '1.0.0',
    seed: 1,
    knobs: { maxSteps: 2_000_000, maxMs: 20_000, instrument, threads },
    actions: [],
    inputs: { entry: 'test.js', module: false, setup, files: { 'test.js': (strict ? '"use strict";\n' : '') + src } },
  })
  const events = e.events()
  e.stop()
  const errors = events.filter((x) => x.kind === 'error').map((x) => x.data.name)
  const out = events.filter((x) => x.kind === 'console').map((x) => x.data.text).join('\n')
  const limit = events.find((x) => x.kind === 'limit.hit')
  if (limit) return { pass: false, why: `limit: ${limit.data.limit}` }
  if (negative) return errors[0] === negative.type ? { pass: true, why: `${negative.type} as expected` } : { pass: false, why: `expected ${negative.type}, got ${errors[0] ?? 'no error'}` }
  if (errors.length) return { pass: false, why: errors[0] }
  if (async) return /Test262:AsyncTestComplete/.test(out) ? { pass: true, why: 'async complete' } : { pass: false, why: out.slice(0, 120) || 'async test never finished' }
  return { pass: true, why: '' }
}

/** Every test, plain and instrumented. */
export async function runAll({ onProgress } = {}) {
  const files = tests()
  const res = { total: files.length, plain: { pass: 0, fail: 0 }, instrumented: { pass: 0, fail: 0 }, differ: [], failing: [] }
  for (const [i, f] of files.entries()) {
    const a = await runOne(f, { instrument: false })
    const b = await runOne(f, { instrument: true })
    res.plain[a.pass ? 'pass' : 'fail']++
    res.instrumented[b.pass ? 'pass' : 'fail']++
    const name = relative(join(SUITE, 'test'), f)
    if (a.pass !== b.pass) res.differ.push({ file: name, plain: a.pass ? 'pass' : a.why, instrumented: b.pass ? 'pass' : b.why })
    else if (!a.pass) res.failing.push({ file: name, why: a.why })
    onProgress?.(i + 1, files.length)
  }
  return res
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const t0 = performance.now()
  const res = await runAll()
  console.log(`test262 subset: ${res.total} tests; plain ${res.plain.pass} pass, instrumented ${res.instrumented.pass} pass; ${res.differ.length} differ (${Math.round((performance.now() - t0) / 1000)} s)`)
  if (process.argv.includes('--list')) {
    for (const d of res.differ) console.log(`DIFFER ${d.file}: plain ${d.plain} | instrumented ${d.instrumented}`)
    for (const d of res.failing) console.log(`both fail ${d.file}: ${d.why}`)
  }
  if (res.differ.length) process.exit(1)
}

/*
  Checks client/src/pages/learn-ink/languages/compare-data.ts against the real
  compilers and interpreters: node scripts/languages/compare/verify.mjs

  For each fact and language: the program beside this file contains the code
  exactly as shown and prints the result exactly as shown; "won't compile" is
  refused by the compiler (rejects.mjs) while the corrected program compiles.
  What ran is recorded in tests/fixtures/languages-compare.json, which
  `npm test` holds the page's data to, so data can't change without a new run.
*/
import { execFile } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { FACTS, NO_COMPILE } from '../../../client/src/pages/learn-ink/languages/compare-data.ts'
import { REJECTS } from './rejects.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const tmp = mkdtempSync(path.join(tmpdir(), 'pl-compare-'))
const run = (cmd, args, input = '') =>
  new Promise((done) => {
    const p = execFile(cmd, args, { cwd: tmp, timeout: 90_000, env: { ...process.env, GOFLAGS: '-mod=mod', GO111MODULE: 'off' } }, (e, out, err) => {
      if (e?.code === 'ENOENT') throw new Error(`${cmd} is not installed`)
      done({ ok: !e, out, err })
    })
    p.stdin.end(input)
  })
const LANG = {
  python: { file: 'python.py', run: (f) => run('python3', [f], '42\n') },
  c: { file: 'c.c', build: (f, o) => run('gcc', ['-std=c17', '-O1', '-o', o, f]) },
  cpp: { file: 'cpp.cpp', build: (f, o) => run('g++', ['-std=c++20', '-O1', '-o', o, f]) },
  java: { file: 'Main.java', build: (f, o) => run('javac', ['-d', `${o}.d`, f]), run: (_f, o) => run('java', ['-cp', `${o}.d`, 'Main'], '42\n') },
  js: { file: 'js.js', run: (f) => run('node', [f], '42\n') },
  go: { file: 'go.go', build: (f, o) => run('go', ['build', '-o', o, f]) },
  rust: { file: 'rust.rs', build: (f, o) => run('rustc', ['--edition=2021', '-C', 'debug-assertions=on', '-o', o, f]) },
}
const facts = Object.entries(FACTS).flatMap(([stop, fs]) => fs.map((f) => ({ ...f, stop })))
const bad = []
const record = {}

async function language(lang) {
  const L = LANG[lang]
  const src = path.join(here, L.file)
  const text = readFileSync(src, 'utf8')
  const bin = path.join(tmp, lang)
  if (L.build) {
    const b = await L.build(src, bin)
    if (!b.ok) return bad.push(`${lang}: the program doesn't compile\n${b.err}`)
  }
  const r = await (L.run ? L.run(src, bin) : run(bin, [], '42\n'))
  if (!r.ok) return bad.push(`${lang}: the program failed\n${r.err}`)
  const got = Object.fromEntries(r.out.trimEnd().split('\n').map((l) => l.split('\t')))
  for (const f of facts) {
    const [code, result] = f.in[lang]
    if (code === null || f.told?.includes(lang) || result === NO_COMPILE) continue
    if (got[f.id] !== result) bad.push(`${lang} ${f.id}: the page says "${result}", the program prints "${got[f.id]}"`)
    if (!text.includes(code)) bad.push(`${lang} ${f.id}: the program doesn't contain ${code}`)
    ;(record[f.id] ??= {})[lang] = [code, got[f.id]]
  }
}

async function reject(f, lang) {
  const [code] = f.in[lang]
  const r = REJECTS[f.id]?.[lang]
  if (!r) return bad.push(`${lang} ${f.id}: no program in rejects.mjs`)
  if (!r.bad.includes(code)) bad.push(`${lang} ${f.id}: the refused program doesn't contain ${code}`)
  const L = LANG[lang]
  const [no, yes] = await Promise.all(
    ['bad', 'ok'].map((k) => {
      const dir = mkdtempSync(path.join(tmp, `${f.id}-`))
      const file = path.join(dir, L.file)
      writeFileSync(file, r[k])
      return L.build(file, path.join(dir, 'out'))
    }),
  )
  if (no.ok) bad.push(`${lang} ${f.id}: the compiler accepts it`)
  if (!yes.ok) bad.push(`${lang} ${f.id}: the corrected program doesn't compile\n${yes.err}`)
  ;(record[f.id] ??= {})[lang] = [code, NO_COMPILE]
}

try {
  await Promise.all(Object.keys(LANG).map(language))
  const refused = facts.flatMap((f) => Object.keys(LANG).filter((l) => f.in[l][1] === NO_COMPILE).map((l) => [f, l]))
  const next = async () => {
    for (let job; (job = refused.shift()); ) await reject(...job)
  }
  await Promise.all([next(), next(), next()])
} finally {
  rmSync(tmp, { recursive: true, force: true })
}
if (bad.length) {
  console.error(bad.join('\n'))
  process.exit(1)
}
const sorted = Object.fromEntries(facts.filter((f) => record[f.id]).map((f) => [f.id, Object.fromEntries(Object.keys(LANG).filter((l) => record[f.id][l]).map((l) => [l, record[f.id][l]]))]))
writeFileSync(path.join(here, '../../../tests/fixtures/languages-compare.json'), JSON.stringify(sorted, null, 1) + '\n')
const cells = Object.values(sorted).reduce((n, r) => n + Object.keys(r).length, 0)
console.log(`${facts.length} facts, ${cells} results checked by running or compiling them.`)

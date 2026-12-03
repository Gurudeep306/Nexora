/**
 * Checks the Programming Languages course (docs/languages/README.md). Loads
 * each written topic through Vite and, for every `lab` block (nested `only`
 * blocks included):
 *
 *   • it has a program for every language the topic covers
 *   • each program compiles and runs here and prints exactly its `out`
 *
 * It also checks that meta.ts agrees with the topic and that `compare` and
 * `only` blocks name real languages.
 *
 *   node scripts/verify-languages.mjs                 # every written topic
 *   node scripts/verify-languages.mjs pl-variables    # one topic
 *   node scripts/verify-languages.mjs pl-variables -j 8
 */
import { createServer } from 'vite'
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const jAt = args.indexOf('-j')
const JOBS = jAt >= 0 ? Math.max(1, Number(args[jAt + 1]) || 4) : Math.max(2, Math.min(8, os.cpus().length))
const only = args.filter((a, i) => !a.startsWith('-') && !(jAt >= 0 && i === jAt + 1))
const ALL = ['c', 'cpp', 'java', 'python', 'js', 'go', 'rust']
const TIMEOUT = 30000

function sh(cmd, argv, { cwd, input = '', env } = {}) {
  return new Promise((resolve) => {
    const p = spawn(cmd, argv, { cwd, env: { ...process.env, ...env } })
    let out = ''
    let err = ''
    const timer = setTimeout(() => p.kill('SIGKILL'), TIMEOUT)
    p.stdout.on('data', (d) => (out += d))
    p.stderr.on('data', (d) => (err += d))
    p.on('error', (e) => {
      clearTimeout(timer)
      resolve({ code: -1, out, err: String(e) })
    })
    p.on('close', (code, signal) => {
      clearTimeout(timer)
      resolve({ code: signal ? `killed (${signal})` : code, out, err })
    })
    p.stdin.on('error', () => {})
    p.stdin.end(input)
  })
}

/** Compile (if needed) and run one program; returns { ok, out, why }. */
async function runProgram(lang, code, input) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), `pl-${lang}-`))
  const w = (name) => {
    const f = path.join(dir, name)
    fs.writeFileSync(f, code)
    return f
  }
  const compile = async (cmd, argv, env) => {
    const r = await sh(cmd, argv, { cwd: dir, env })
    return r.code === 0 ? null : `does not compile:\n${(r.err || r.out).trim()}`
  }
  let run
  let fail = null
  try {
    switch (lang) {
      case 'c':
        fail = await compile('gcc', ['-std=c17', '-O1', '-Wall', '-o', 'a.out', w('main.c'), '-lm'])
        run = ['./a.out', []]
        break
      case 'cpp':
        fail = await compile('g++', ['-std=c++20', '-O1', '-Wall', '-o', 'a.out', w('main.cpp')])
        run = ['./a.out', []]
        break
      case 'java': {
        const m = code.match(/public\s+(?:final\s+)?class\s+(\w+)/) || code.match(/\bclass\s+(\w+)/)
        const cls = m ? m[1] : 'Main'
        fail = await compile('javac', ['-encoding', 'UTF-8', w(`${cls}.java`)])
        run = ['java', ['-Dfile.encoding=UTF-8', '-cp', dir, cls]]
        break
      }
      case 'python':
        run = ['python3', [w('main.py')]]
        break
      case 'js':
        run = ['node', [w('main.js')]]
        break
      case 'go':
        w('main.go')
        fail = await compile('go', ['build', '-o', 'a.out', 'main.go'], { GO111MODULE: 'off', GOCACHE: path.join(os.tmpdir(), 'pl-go-cache') })
        run = ['./a.out', []]
        break
      case 'rust':
        fail = await compile('rustc', ['--edition', '2021', '-O', '-o', 'a.out', w('main.rs')])
        run = ['./a.out', []]
        break
      default:
        return { ok: false, why: `unknown language ${lang}` }
    }
    if (fail) return { ok: false, why: fail }
    const r = await sh(run[0], run[1], { cwd: dir, input })
    return { ok: r.code === 0, out: r.out, why: r.code === 0 ? null : `exit ${r.code}:\n${(r.err || '').trim()}` }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
}

const norm = (s) => s.replace(/\r\n/g, '\n').replace(/[ \t]+$/gm, '').trimEnd()

function* labsOf(blocks, within = null) {
  for (const b of blocks) {
    if (b.t === 'lab') yield { b, within }
    if (b.t === 'only') yield* labsOf(b.blocks, within ? within.filter((l) => b.langs.includes(l)) : b.langs)
  }
}

const server = await createServer({ root, configFile: path.join(root, 'vite.config.ts'), server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' })
let errors = 0
const err = (t, m) => {
  errors++
  console.log(`  ✗ [${t}] ${m}`)
}

try {
  const { PL_CURRICULUM } = await server.ssrLoadModule('/src/learn/content/languages/curriculum.ts')
  const entries = PL_CURRICULUM.flatMap((u) => u.topics)
  const base = path.join(root, 'src/learn/content/languages')
  let ran = 0
  for (const entry of entries) {
    const T = entry.id
    if (only.length && !only.includes(T)) continue
    if (!fs.existsSync(path.join(base, T, 'index.ts'))) {
      if (only.length) err(T, 'not written yet')
      continue
    }
    const meta = (await server.ssrLoadModule(`/src/learn/content/languages/${T}/meta.ts`)).default
    const topic = (await server.ssrLoadModule(`/src/learn/content/languages/${T}/index.ts`)).default
    if (topic.id !== T) err(T, `topic.id is "${topic.id}"`)
    if (meta.ready && meta.pages !== topic.pages.length) err(T, `meta.pages = ${meta.pages} but the topic has ${topic.pages.length} pages`)
    const langs = entry.langs?.length ? entry.langs : ALL

    const jobs = []
    for (const page of topic.pages) {
      const walk = (blocks) => {
        for (const b of blocks) {
          if (b.t === 'compare') for (const r of b.rows) for (const k of Object.keys(r.cells)) if (!ALL.includes(k)) err(T, `${page.id}: compare "${r.aspect}" names "${k}"`)
          if (b.t === 'only') {
            for (const k of b.langs) if (!ALL.includes(k)) err(T, `${page.id}: only names "${k}"`)
            walk(b.blocks)
          }
        }
      }
      walk(page.blocks)
      if (![...labsOf(page.blocks)].length) err(T, `${page.id}: no lab on this page`)
      let n = 0
      for (const { b, within } of labsOf(page.blocks)) {
        n++
        const label = `${page.id} lab ${n}${b.title ? ` "${b.title}"` : ''}${within ? ` (only ${within.join(', ')})` : ''}`
        // A lab inside `only` needs just those languages (and the topic's).
        const need = within ? langs.filter((l) => within.includes(l)) : langs
        for (const l of need) if (!b.code[l]) err(T, `${label}: no ${l} program`)
        for (const [l, code] of Object.entries(b.code)) {
          if (!ALL.includes(l)) {
            err(T, `${label}: unknown language "${l}"`)
            continue
          }
          if (b.out[l] === undefined) {
            err(T, `${label}: no output recorded for ${l}`)
            continue
          }
          jobs.push({ label, l, code, want: b.out[l], input: b.stdin ?? '' })
        }
      }
    }

    let next = 0
    let failed = 0
    await Promise.all(
      Array.from({ length: JOBS }, async () => {
        while (next < jobs.length) {
          const j = jobs[next++]
          const r = await runProgram(j.l, j.code, j.input)
          ran++
          if (!r.ok) {
            failed++
            err(T, `${j.label} · ${j.l}: ${r.why}`)
          } else if (norm(r.out) !== norm(j.want)) {
            failed++
            err(T, `${j.label} · ${j.l}: prints something else\n      expected: ${JSON.stringify(norm(j.want)).slice(0, 400)}\n      got:      ${JSON.stringify(norm(r.out)).slice(0, 400)}`)
          }
        }
      }),
    )
    console.log(`${failed ? '✗' : '✓'} ${T}: ${topic.pages.length} pages, ${jobs.length} programs${failed ? `, ${failed} wrong` : ''}`)
  }
  console.log(`\n${ran} programs run, ${errors} problem${errors === 1 ? '' : 's'}`)
} finally {
  await server.close()
}
process.exit(errors ? 1 : 0)

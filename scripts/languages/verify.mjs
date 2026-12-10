#!/usr/bin/env node
/**
 * Checks the Programming Languages course (docs/languages/README.md).
 *
 * Loads every written topic through Vite (TypeScript and the @/ alias just
 * work), then:
 *
 *   • checks its shape: meta agrees with the topic, ids are unique and start
 *     with the topic's own prefix, every check block names real questions,
 *     every viz block a real animation that runs, every question is well
 *     formed, and every page has at least one lab;
 *   • checks every lab has a program and an expected output for every
 *     language the topic covers (and no others);
 *   • compiles and runs every lab in every language with the real toolchain
 *     (gcc C17, g++ C++20, Java 21, Python 3, Node, Go, Rust) and fails on any
 *     difference from the recorded output, byte for byte.
 *
 *   node scripts/languages/verify.mjs                 # every written topic
 *   node scripts/languages/verify.mjs pl-variables    # one topic
 *   node scripts/languages/verify.mjs --shape         # shape only, no compilers
 *   node scripts/languages/verify.mjs --lang=go       # run one language only
 *   node scripts/languages/verify.mjs --record        # print each lab's actual output (to paste into `out`)
 */
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')
const client = path.join(repo, 'client')
const args = process.argv.slice(2)
const shapeOnly = args.includes('--shape')
const record = args.includes('--record')
const onlyLang = args.find((a) => a.startsWith('--lang='))?.slice(7)
const only = args.filter((a) => !a.startsWith('--'))

const ALL = ['c', 'cpp', 'java', 'python', 'js', 'go', 'rust']
const TIMEOUT = 60_000

/** How each language is built and run; `file` is the source name inside a fresh folder. */
const TOOLS = {
  c: { file: 'main.c', build: ['gcc', ['-std=c17', '-Wall', '-Wextra', '-O1', '-o', 'prog', 'main.c', '-lm']], run: ['./prog', []], version: ['gcc', ['--version']] },
  cpp: { file: 'main.cpp', build: ['g++', ['-std=c++20', '-Wall', '-Wextra', '-O1', '-o', 'prog', 'main.cpp']], run: ['./prog', []], version: ['g++', ['--version']] },
  java: { file: 'Main.java', build: ['javac', ['-Xlint:all', 'Main.java']], run: ['java', ['-cp', '.', 'Main']], version: ['java', ['-version']] },
  python: { file: 'main.py', run: ['python3', ['main.py']], version: ['python3', ['--version']] },
  js: { file: 'main.js', run: ['node', ['main.js']], version: ['node', ['--version']] },
  go: { file: 'main.go', build: ['go', ['build', '-o', 'prog', 'main.go']], run: ['./prog', []], version: ['go', ['version']] },
  rust: { file: 'main.rs', build: ['rustc', ['--edition', '2021', '-O', '-o', 'prog', 'main.rs']], run: ['./prog', []], version: ['rustc', ['--version']] },
}

let errors = 0
let warnings = 0
const err = (where, msg) => {
  errors++
  console.log(`  ✗ [${where}] ${msg}`)
}
const warn = (where, msg) => {
  warnings++
  console.log(`  ! [${where}] ${msg}`)
}

/** Every block, including the ones inside `only`. */
function* blocksOf(list) {
  for (const b of list) {
    yield b
    if (b.t === 'only') yield* blocksOf(b.blocks)
  }
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pl-verify-'))
const goEnv = { GOCACHE: path.join(tmp, '.gocache'), GOPATH: path.join(tmp, '.gopath'), GOFLAGS: '-mod=mod', GO111MODULE: 'off' }

function have(lang) {
  const [cmd, a] = TOOLS[lang].version
  const r = spawnSync(cmd, a, { encoding: 'utf8' })
  if (r.error || r.status !== 0) return null
  return (r.stdout || r.stderr)
    .split('\n')
    .find((l) => l.trim() && !l.startsWith('Picked up '))
    ?.trim()
}

/** Builds and runs one program; returns { out } or { error }. */
function runLab(lang, code, stdin, n) {
  const t = TOOLS[lang]
  const dir = path.join(tmp, `${lang}-${n}`)
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(path.join(dir, t.file), code)
  const env = { ...process.env, ...goEnv, LC_ALL: 'C.UTF-8', PYTHONHASHSEED: '0', PYTHONIOENCODING: 'utf-8' }
  if (t.build) {
    const b = spawnSync(t.build[0], t.build[1], { cwd: dir, encoding: 'utf8', timeout: TIMEOUT, env })
    if (b.error) return { error: `could not build: ${b.error.message}` }
    if (b.status !== 0) return { error: `does not compile:\n${(b.stderr || b.stdout).trim()}` }
    // The JVM announces JAVA_TOOL_OPTIONS on stderr in some environments; that is not the program's warning.
    const noise = (b.stderr || '')
      .split('\n')
      .filter((l) => l.trim() && !/^Picked up (JAVA_TOOL_OPTIONS|_JAVA_OPTIONS|JDK_JAVA_OPTIONS)/.test(l))
      .join('\n')
    if (noise) return { error: `compiles with warnings (a lab must build cleanly):\n${noise}` }
  }
  const r = spawnSync(t.run[0], t.run[1], { cwd: dir, encoding: 'utf8', timeout: TIMEOUT, input: stdin ?? '', env })
  if (r.error) return { error: `could not run: ${r.error.message}` }
  if (r.status !== 0) return { error: `exited with ${r.status ?? r.signal}:\n${(r.stderr || '').trim()}` }
  return { out: r.stdout }
}

const vitePath = path.join(client, 'node_modules', 'vite', 'dist', 'node', 'index.js')
const { createServer } = await import(pathToFileURL(vitePath).href)
const server = await createServer({ root: client, configFile: path.join(client, 'vite.config.ts'), server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' })

const totals = { topics: 0, pages: 0, labs: 0, runs: 0, questions: 0 }
try {
  const { PL_CURRICULUM } = await server.ssrLoadModule('/src/learn/content/languages/curriculum.ts')
  const reg = await server.ssrLoadModule('/src/learn/content/languages/registry.ts')
  const engine = await server.ssrLoadModule('/src/learn/engine/registry.ts')

  // The curriculum itself: unique ids, the pl- prefix, known languages.
  const ids = new Set()
  for (const u of PL_CURRICULUM) {
    if (!u.topics.length) err(u.id, 'a unit with no topics')
    for (const t of u.topics) {
      if (!/^pl-[a-z0-9-]+$/.test(t.id)) err(t.id, 'topic ids are pl- then lower-case words')
      if (ids.has(t.id)) err(t.id, 'listed twice in the curriculum')
      ids.add(t.id)
      for (const l of t.langs ?? []) if (!ALL.includes(l)) err(t.id, `unknown language "${l}"`)
    }
  }
  for (const o of only) if (!ids.has(o)) err(o, 'not in the curriculum')

  const versions = {}
  const missing = new Set()
  if (!shapeOnly) {
    for (const l of ALL) {
      if (onlyLang && l !== onlyLang) continue
      const v = have(l)
      if (v) versions[l] = v
      else missing.add(l)
    }
    console.log('Toolchains:')
    for (const [l, v] of Object.entries(versions)) console.log(`  ${l.padEnd(6)} ${v}`)
    for (const l of missing) err(l, 'toolchain not found (install it, or pass --shape)')
  }

  for (const u of PL_CURRICULUM) {
    for (const info of u.topics) {
      if (only.length && !only.includes(info.id)) continue
      const entry = reg.findPlTopic(info.id)
      if (!entry?.load) {
        if (only.length) err(info.id, 'not written yet (meta.ready is false or the topic is not in registry.ts)')
        continue
      }
      const T = info.id
      totals.topics++
      const topic = await entry.load()
      const covered = info.langs?.length ? info.langs : ALL
      if (topic.id !== T) err(T, `topic.id is "${topic.id}"`)
      if (entry.pages !== topic.pages.length) err(T, `meta.pages = ${entry.pages} but the topic has ${topic.pages.length} pages`)
      if (topic.pages.length < 3 || topic.pages.length > 8) warn(T, `${topic.pages.length} pages (the bar is 3–8)`)

      engine.registerAlgorithms(topic.algorithms)
      const algos = new Set((topic.algorithms ?? []).map((a) => a.id))
      for (const a of topic.algorithms ?? []) {
        const defaults = Object.fromEntries(a.inputs.map((f) => [f.name, f.type === 'number' ? Number(f.default) : f.type === 'array' ? f.default.split(',').map(Number) : f.default]))
        try {
          const frames = a.run(defaults)
          if (!frames.length) err(T, `animation ${a.id} records no frames`)
          for (const f of frames) if (!f.note) err(T, `animation ${a.id} has a frame with no note (step ${f.step})`)
        } catch (e) {
          err(T, `animation ${a.id} throws: ${e.message}`)
        }
      }

      const qs = new Map()
      for (const q of topic.questions) {
        totals.questions++
        if (qs.has(q.id)) err(T, `question ${q.id} twice`)
        qs.set(q.id, q)
        if (q.topic !== T) err(T, `question ${q.id} says topic "${q.topic}"`)
        if (!topic.pages.some((p) => p.id === q.page)) err(T, `question ${q.id} belongs to page "${q.page}", which does not exist`)
        if (!q.explain?.trim()) err(T, `question ${q.id} has no explanation`)
        if (q.kind === 'mcq' && !(q.answer >= 0 && q.answer < q.options.length)) err(T, `question ${q.id}: answer out of range`)
        if (q.kind === 'multi' && !q.answers.every((i) => i >= 0 && i < q.options.length)) err(T, `question ${q.id}: answers out of range`)
        if (q.kind === 'match' && q.left.length !== q.right.length) err(T, `question ${q.id}: left and right differ in length`)
        if (q.kind === 'fill') {
          const blanks = [...q.code.matchAll(/\[\[(\d+)\]\]/g)].length
          if (blanks !== q.blanks.length) err(T, `question ${q.id}: ${blanks} blanks in the code, ${q.blanks.length} answer lists`)
        }
      }

      const pageIds = new Set()
      const asked = new Set()
      for (const p of topic.pages) {
        totals.pages++
        const where = `${T}/${p.id}`
        if (pageIds.has(p.id)) err(T, `page ${p.id} twice`)
        pageIds.add(p.id)
        const blocks = [...blocksOf(p.blocks)]
        const labs = blocks.filter((b) => b.t === 'lab')
        if (!labs.length) err(where, 'a page needs at least one lab')
        const checks = blocks.filter((b) => b.t === 'check').flatMap((b) => b.ids)
        for (const id of checks) {
          if (!qs.has(id)) err(where, `check names question "${id}", which does not exist`)
          if (asked.has(id)) err(where, `question ${id} is asked twice`)
          asked.add(id)
        }
        const mine = [...qs.values()].filter((q) => q.page === p.id).length
        if (mine < 3 || mine > 6) warn(where, `${mine} check questions (the bar is 3–6)`)
        for (const b of blocks) {
          if (b.t === 'viz' && !algos.has(b.algo)) err(where, `viz names animation "${b.algo}", which this topic does not have`)
          if (b.t === 'only') for (const l of b.langs) if (!covered.includes(l)) err(where, `an only block for ${l}, which the topic does not cover`)
          if (b.t === 'compare') {
            for (const r of b.rows) for (const l of covered) if (!r.cells[l]) err(where, `compare "${b.title ?? ''}" row "${r.aspect}" has no ${l} cell`)
          }
        }
        for (const [i, lab] of labs.entries()) {
          totals.labs++
          const name = `${where} lab ${i + 1}${lab.title ? ` "${lab.title}"` : ''}`
          // A lab inside an `only` block covers only those languages.
          const parent = blocks.find((b) => b.t === 'only' && b.blocks.includes(lab))
          const want = parent ? parent.langs : covered
          for (const l of want) {
            if (!lab.code[l]) err(name, `no ${l} program`)
            if (lab.out[l] === undefined) err(name, `no ${l} output`)
          }
          for (const l of Object.keys(lab.code)) if (!want.includes(l)) err(name, `a ${l} program, but this lab covers ${want.join(', ')}`)
          if (shapeOnly) continue
          for (const l of want) {
            if (!lab.code[l] || missing.has(l) || (onlyLang && l !== onlyLang)) continue
            totals.runs++
            const r = runLab(l, lab.code[l], lab.stdin, `${totals.labs}`)
            if (r.error) {
              err(name, `${l} ${r.error}`)
              continue
            }
            if (record) console.log(`--- ${name} [${l}]\n${r.out}`)
            if (r.out !== lab.out[l]) {
              const exp = JSON.stringify(lab.out[l] ?? '')
              const got = JSON.stringify(r.out)
              err(name, `${l} prints something else\n      expected ${exp}\n      got      ${got}`)
            }
          }
        }
      }
      console.log(`· ${T}: ${topic.pages.length} pages, ${topic.questions.length} questions, ${(topic.algorithms ?? []).length} animations`)
    }
  }
} finally {
  await server.close()
  fs.rmSync(tmp, { recursive: true, force: true })
}

console.log(`\n${totals.topics} topics, ${totals.pages} pages, ${totals.labs} labs${shapeOnly ? '' : `, ${totals.runs} runs`}, ${totals.questions} questions`)
console.log(errors ? `✗ ${errors} problem${errors === 1 ? '' : 's'}${warnings ? `, ${warnings} warning${warnings === 1 ? '' : 's'}` : ''}` : `✓ all good${warnings ? ` (${warnings} warning${warnings === 1 ? '' : 's'})` : ''}`)
process.exit(errors ? 1 : 0)

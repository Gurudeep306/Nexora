#!/usr/bin/env node
/**
 * Checks the Programming Languages course (docs/languages/PLAN.md,
 * client/src/learn/content/languages/AUTHORING.md).
 *
 * Loads every written topic through Vite (TypeScript and the @/ alias just
 * work), then checks:
 *
 *   • its shape: meta agrees with the topic, ids are unique, every check block
 *     names real questions, every animation runs in every language, every
 *     question is well formed, every page has a lab;
 *   • in the lesson format (a topic with an in/ folder): the word limits, a
 *     viz first on each page, a make and an arrange in each stop, and every
 *     block written (or marked as missing) in every language;
 *   • in the second format (meta.ts: format: 2), also: an ask in the first
 *     animation of each page (worked out for random inputs too), a lab and a
 *     make on each page, two arranges in the stop, the wrong line of every
 *     mistake, two slips for every make, and the bridge after the make;
 *   • the ten steps around the beats (ten-steps.mjs): why the idea exists,
 *     the rule with its reasons, a worked example that says what really
 *     happens, where it is used, mistakes and recap; owed until the launch;
 *   • every program, really built and run (gcc C17, g++ C++20, Java 21,
 *     Python 3, Node, Go, Rust): labs print what the page says; mistakes fail
 *     the way the page says and their fixes work; an arrange works in the
 *     right order and in no neighbouring one; a make's solution passes its
 *     tests and its starter doesn't; each slip prints what the page says.
 *
 *   node scripts/languages/verify.mjs                 # every written topic
 *   node scripts/languages/verify.mjs pl-variables    # one topic
 *   node scripts/languages/verify.mjs checkpoint/values   # one stage's checkpoint (checkpoint-format.mjs)
 *   node scripts/languages/verify.mjs practice/pl-loops   # one stop's practice set (practice-format.mjs); it also runs with its topic
 *   node scripts/languages/verify.mjs --since=<ref>   # topics changed since a commit (all, when the format changed)
 *   node scripts/languages/verify.mjs --shard=1/4     # every 4th of what would be checked, starting at the 1st (CI runs the shards side by side)
 *   node scripts/languages/verify.mjs --shape         # shape only, no compilers
 *   node scripts/languages/verify.mjs --lang=go       # run one language only
 *   node scripts/languages/verify.mjs --strict        # before the launch: what is still owed is an error
 *   node scripts/languages/verify.mjs --record        # print what each lab and mistake really says
 */
import { spawn, spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')
const client = path.join(repo, 'client')
const args = process.argv.slice(2)
let shapeOnly = args.includes('--shape')
const record = args.includes('--record')
const strict = args.includes('--strict')
const onlyLang = args.find((a) => a.startsWith('--lang='))?.slice(7)
const since = args.find((a) => a.startsWith('--since='))?.slice(8)
const only = args.filter((a) => !a.startsWith('--'))
const [shard, shards] = (args.find((a) => a.startsWith('--shard='))?.slice(8) ?? '1/1').split('/').map(Number)
if (!(shard >= 1 && shard <= shards)) throw new Error('--shard is i/n, with i from 1 to n')
let dealt = 0
/** Topics and checkpoints are dealt out like cards, so together the shards check every one. */
const mine = () => dealt++ % shards === shard - 1

const ALL = ['c', 'cpp', 'java', 'python', 'js', 'go', 'rust']
const TIMEOUT = 60_000
/** Programs that should never stop, and broken orders of lines, are ended after this. */
const FOREVER = 2_500
const MAX_OUT = 1 << 20

/** How each language is built and run; `file` is the source name inside a fresh folder. */
const TOOLS = {
  c: { file: 'main.c', build: ['gcc', ['-std=c17', '-Wall', '-Wextra', '-O1', '-o', 'prog', 'main.c', '-lm']], run: ['stdbuf', ['-oL', './prog']], version: ['gcc', ['--version']] },
  cpp: { file: 'main.cpp', build: ['g++', ['-std=c++20', '-Wall', '-Wextra', '-O1', '-o', 'prog', 'main.cpp']], run: ['stdbuf', ['-oL', './prog']], version: ['g++', ['--version']] },
  java: { file: 'Main.java', build: ['javac', ['-Xlint:all', 'Main.java']], run: ['java', ['-cp', '.', 'Main']], version: ['java', ['-version']] },
  python: { file: 'main.py', run: ['python3', ['-u', 'main.py']], version: ['python3', ['--version']] },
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

/** Every block, including the ones inside `only` and folds. */
function* blocksOf(list) {
  for (const b of list) {
    yield b
    if (b.t === 'only' || b.t === 'deeper') yield* blocksOf(b.blocks)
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

/* Programs are built once each and run side by side, one per processor. */
const slots = os.availableParallelism()
let busy = 0
const waiting = []
async function slot(work) {
  if (busy >= slots) await new Promise((go) => waiting.push(go))
  busy++
  try {
    return await work()
  } finally {
    busy--
    waiting.shift()?.()
  }
}
function exec([cmd, a], dir, { input = '', timeout = TIMEOUT, env: own = {} } = {}) {
  return new Promise((resolve) => {
    const env = { ...process.env, ...goEnv, LC_ALL: 'C.UTF-8', PYTHONHASHSEED: '0', PYTHONIOENCODING: 'utf-8', NO_COLOR: '1', ...own }
    // Java programs running side by side fight over a statistics file in /tmp, and say so in the middle of the output.
    if (cmd === 'java') a = ['-XX:-UsePerfData', ...a]
    // Its own process group, so a program started by a wrapper ends with it.
    const p = spawn(cmd, a, { cwd: dir, env, detached: true })
    const out = { stdout: '', stderr: '', status: null, ended: false }
    const kill = () => {
      out.ended = true
      try {
        process.kill(-p.pid, 'SIGKILL')
      } catch {
        /* already gone */
      }
    }
    const timer = setTimeout(kill, timeout)
    for (const k of ['stdout', 'stderr']) {
      p[k].setEncoding('utf8')
      p[k].on('data', (d) => {
        if (out[k].length < MAX_OUT) out[k] += d
        else kill()
      })
    }
    p.stdin.on('error', () => {})
    p.stdin.end(input)
    p.on('error', (e) => {
      clearTimeout(timer)
      resolve({ ...out, error: e.message })
    })
    p.on('close', (status, signal) => {
      clearTimeout(timer)
      // A program stopped by the system says nothing itself; a terminal's shell says this.
      if (!out.ended && SIGNALS[signal]) out.stderr += `${SIGNALS[signal]} (core dumped)\n`
      resolve({ ...out, status: status ?? signal })
    })
  })
}
// The JVM announces JAVA_TOOL_OPTIONS on stderr in some environments; that is not the program's.
const SIGNALS = { SIGFPE: 'Floating point exception', SIGSEGV: 'Segmentation fault', SIGABRT: 'Aborted', SIGILL: 'Illegal instruction', SIGBUS: 'Bus error' }
const quiet = (text) =>
  text
    .split('\n')
    .filter((l) => !/^Picked up (JAVA_TOOL_OPTIONS|_JAVA_OPTIONS|JDK_JAVA_OPTIONS)/.test(l))
    .join('\n')
    .trim()

const builds = new Map()
let made = 0
/** Builds a program (once): { dir, error?, noise? }. */
function build(lang, code) {
  const key = `${lang}\0${code}`
  if (!builds.has(key))
    builds.set(
      key,
      slot(async () => {
        const t = TOOLS[lang]
        const dir = path.join(tmp, `${lang}-${++made}`)
        fs.mkdirSync(dir, { recursive: true })
        fs.writeFileSync(path.join(dir, t.file), code)
        if (!t.build) return { dir }
        const b = await exec(t.build, dir)
        if (b.error || b.ended) return { dir, error: b.error ?? 'the compiler never finished' }
        const said = quiet(b.stderr || b.stdout)
        if (b.status !== 0) return { dir, error: said || `exited with ${b.status}` }
        // Go has one layout, the one gofmt writes; a program that differs is reported in the second format.
        const layout = lang === 'go' ? (await exec(['gofmt', ['-d', t.file]], dir)).stdout : ''
        return { dir, noise: said, layout }
      }),
    )
  return builds.get(key)
}
/** Builds and runs a program: { refused } when it doesn't build, else what it printed and how it ended. */
async function runProgram(lang, code, stdin, timeout) {
  totals.runs++
  const b = await build(lang, code)
  if (b.error) return { refused: b.error, stdout: '', said: b.error }
  // Every run gets a folder of its own (hard links to what was built): programs that write files must not meet each other's.
  const dir = path.join(tmp, `run-${++made}`)
  fs.mkdirSync(dir)
  for (const f of fs.readdirSync(b.dir)) fs.linkSync(path.join(b.dir, f), path.join(dir, f))
  const r = await slot(() => exec(TOOLS[lang].run, dir, { input: stdin ?? '', timeout }))
  fs.rmSync(dir, { recursive: true, force: true })
  return { ...r, noise: b.noise, layout: b.layout, said: quiet(r.stderr) }
}
/** A project (pack.ts, PackProject): its files in a fresh folder, then its commands in order. No network. */
async function runProject({ files, run }) {
  const dir = path.join(tmp, `project-${++made}`)
  for (const f of files) {
    const at = path.join(dir, f.name)
    fs.mkdirSync(path.dirname(at), { recursive: true })
    fs.writeFileSync(at, f.code)
  }
  const offline = { GO111MODULE: 'on', GOFLAGS: '', GOPROXY: 'off', GOTOOLCHAIN: 'local', PYTHONDONTWRITEBYTECODE: '1' }
  const said = []
  for (const { cmd } of run) {
    totals.runs++
    const [tool, ...a] = cmd.split(' ')
    const r = await slot(() => exec([tool.startsWith('./') ? path.join(dir, tool) : tool, a], dir, { env: offline }))
    if (r.error) return [...said, { ...r, status: 1, said: r.error }]
    const err = quiet(r.stderr)
    said.push({ ...r, said: r.stdout + (err && `${err}\n`) })
  }
  return said
}
/** What is wrong with a program that should print `out`, or null. */
function faultOf(r, out, { clean = true, tidy = false } = {}) {
  if (r.refused) return `does not compile:\n${r.refused}`
  if (clean && r.noise) return `compiles with warnings (it must build cleanly):\n${r.noise}`
  if (r.ended) return 'never stops'
  if (r.status !== 0) return `exited with ${r.status}:\n${r.said}`
  if (r.stdout !== out) return `prints something else\n      expected ${JSON.stringify(out)}\n      got      ${JSON.stringify(r.stdout.slice(0, 2000))}`
  if (tidy && r.layout) return `is not laid out as gofmt leaves it:\n${r.layout.split('\n').slice(3).join('\n')}`
  return null
}

const defaultsOf = (a) => Object.fromEntries(a.inputs.map((f) => [f.name, f.type === 'number' ? Number(f.default) : f.type === 'array' ? f.default.trim().split(/[\s,]+/).map(Number) : f.default]))

const vitePath = path.join(client, 'node_modules', 'vite', 'dist', 'node', 'index.js')
const { createServer } = await import(pathToFileURL(vitePath).href)
const server = await createServer({ root: client, configFile: path.join(client, 'vite.config.ts'), server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error', cacheDir: path.join(tmp, 'vite'), optimizeDeps: { noDiscovery: true, include: [] } })

const totals = { checkpoints: 0, sets: 0, topics: 0, pages: 0, labs: 0, runs: 0, questions: 0 }
const checks = []
try {
  const { PL_CURRICULUM } = await server.ssrLoadModule('/src/learn/content/languages/curriculum.ts')
  const reg = await server.ssrLoadModule('/src/learn/content/languages/registry.ts')
  const engine = await server.ssrLoadModule('/src/learn/engine/registry.ts')
  const format = await server.ssrLoadModule('/src/learn/content/languages/pack.ts')
  const ten = await server.ssrLoadModule('/src/learn/ten.ts')
  const { LIKE_ICONS: icons } = await server.ssrLoadModule('/src/learn/ui/pl/icons.ts')
  const { checkStop } = await import('./lesson-format.mjs')
  const { checkCheckpoint } = await import('./checkpoint-format.mjs')
  const point = {
    ...(await server.ssrLoadModule('/src/learn/content/languages/checkpoints/load.ts')),
    shape: await server.ssrLoadModule('/src/learn/content/languages/checkpoints/shape.ts'),
  }
  const stages = point.checkpointStages()
  const { checkPractice } = await import('./practice-format.mjs')
  const practice = {
    ...(await server.ssrLoadModule('/src/learn/content/languages/practice/load.ts')),
    ...(await server.ssrLoadModule('/src/learn/content/languages/practice/shape.ts')),
  }
  const sets = practice.practiceTopics()

  // The curriculum itself: unique ids, the pl- prefix, known languages.
  const ids = new Set()
  for (const u of PL_CURRICULUM) {
    if (!u.topics.length) err(u.id, 'a unit with no topics')
    for (const t of u.topics) {
      if (!/^pl-[a-z0-9-]+$/.test(t.id)) err(t.id, 'topic ids are pl- then lower-case words')
      if (ids.has(t.id)) err(t.id, 'listed twice in the curriculum')
      ids.add(t.id)
      for (const l of t.langs ?? []) if (!ALL.includes(l)) err(t.id, `unknown language "${l}"`)
      if (u.lang && !t.langs?.includes(u.lang)) err(t.id, `a chapter of the ${u.lang} track that does not list ${u.lang} in its langs`)
    }
  }
  for (const o of only) if (!ids.has(o) && !stages.includes(o.replace(/^checkpoint\//, '')) && !sets.includes(o.replace(/^practice\//, ''))) err(o, 'not in the curriculum')

  if (since) {
    const diff = spawnSync('git', ['diff', '--name-only', `${since}...HEAD`], { cwd: repo, encoding: 'utf8' })
    if (diff.status !== 0) err('--since', diff.stderr.trim())
    const files = diff.stdout.split('\n').filter(Boolean)
    const course = 'client/src/learn/content/languages/'
    const shared = files.some((f) => f.startsWith('scripts/languages/') || (f.startsWith(course) && /^(pack|prog|registry|langs)\.ts$/.test(f.slice(course.length))))
    if (!shared) {
      for (const f of files) {
        const [id, stage] = f.startsWith(course) ? f.slice(course.length).split('/') : []
        const name = ids.has(id) ? id : id === 'checkpoints' && stages.includes(stage) ? `checkpoint/${stage}` : id === 'practice' && sets.includes(stage) ? `practice/${stage}` : undefined
        if (name && !only.includes(name)) only.push(name)
        // Their shared shape changed: every checkpoint, or every set.
        if (id === 'practice' && /^(shape|load)\.ts$/.test(stage)) only.push(...sets.map((s) => `practice/${s}`).filter((s) => !only.includes(s)))
        if (id === 'checkpoints' && /^(shape|load)\.ts$/.test(stage)) only.push(...stages.map((s) => `checkpoint/${s}`).filter((s) => !only.includes(s)))
      }
      if (!only.length) {
        console.log('No topic changed: checking every topic without running its programs.')
        shapeOnly = true
      }
    }
    if (only.length) console.log(`Topics changed: ${only.join(', ')}`)
  }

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
    // Go builds its standard library on first use; do it once, before the programs run side by side.
    if (versions.go) await build('go', 'package main\n\nimport "fmt"\n\nfunc main() { fmt.Println() }\n')
  }

  for (const u of PL_CURRICULUM) {
    for (const info of u.topics) {
      if (only.length && !only.includes(info.id)) continue
      const entry = reg.findPlTopic(info.id)
      if (!entry?.load) {
        if (only.length && !since) err(info.id, 'not written yet (its meta.ts is missing or says ready: false)')
        continue
      }
      if (!mine()) continue
      const T = info.id
      totals.topics++
      const topic = await entry.load()
      const covered = info.langs?.length ? info.langs : ALL
      const packs = {}
      for (const l of reg.packLangs(T)) packs[l] = await reg.loadPack(T, l)
      const fresh = Object.keys(packs).length > 0
      if (topic.id !== T) err(T, `topic.id is "${topic.id}"`)
      if (entry.pages !== topic.pages.length) err(T, `meta.pages = ${entry.pages} but the topic has ${topic.pages.length} pages`)
      if (topic.pages.length < 3 || topic.pages.length > 8) warn(T, `${topic.pages.length} pages (the bar is 3–8)`)

      engine.registerAlgorithms(topic.algorithms)
      const algos = new Set((topic.algorithms ?? []).map((a) => a.id))
      for (const a of topic.algorithms ?? []) {
        if (fresh) continue
        try {
          const frames = a.run(defaultsOf(a))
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
        for (const [i, lab] of labs.filter((b) => b.code).entries()) {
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
            checks.push(
              runProgram(l, lab.code[l], lab.stdin).then((r) => {
                if (record) console.log(`--- ${name} [${l}]\n${r.stdout}`)
                const bad = faultOf(r, lab.out[l])
                if (bad) err(name, `${l} ${bad}`)
              }),
            )
          }
        }
      }
      if (fresh) {
        const solutions = {}
        for (const l of Object.keys(packs)) solutions[l] = await reg.loadSolutions(T, l).catch(() => ({}))
        const second = (await server.ssrLoadModule(`/src/learn/content/languages/${T}/meta.ts`)).default.format === 2
        // The known wrong programs are never downloaded by a reader, so the registry does not know them.
        const slips = {}
        for (const l of Object.keys(packs)) {
          const file = `/src/learn/content/languages/${T}/slips/${l}.ts`
          if (fs.existsSync(path.join(client, file))) slips[l] = (await server.ssrLoadModule(file)).default
        }
        const runs = (l) => !shapeOnly && !missing.has(l) && (!onlyLang || l === onlyLang)
        totals.labs += checkStop({ T, topic, opens: PL_CURRICULUM.find((u) => u.topics[0]?.id === T)?.title, second, covered, packs, solutions, slips, format, err, warn, runs, checks, record, runProgram, runProject, strict, ten, icons, faultOf, defaultsOf, FOREVER })
      }
      console.log(`· ${T}: ${topic.pages.length} pages, ${topic.questions.length} questions, ${(topic.algorithms ?? []).length} animations`)
    }
  }
  for (const stage of stages) {
    const C = `checkpoint/${stage}`
    if (only.length && !only.includes(C) && !only.includes(stage)) continue
    if (!mine()) continue
    const unit = PL_CURRICULUM.find((u) => u.id === stage)
    if (!unit) {
      err(C, 'no stage of the path has this name')
      continue
    }
    const c = await point.loadCheckpoint(stage)
    if (c.stage !== stage) err(C, `says stage: '${c.stage}'`)
    const packs = {}
    const solutions = {}
    const slips = {}
    for (const l of point.checkpointLangs(stage)) {
      packs[l] = await point.loadCheckPack(stage, l)
      solutions[l] = await point.loadCheckSolutions(stage, l).catch(() => ({}))
      const file = `/src/learn/content/languages/checkpoints/${stage}/slips/${l}.ts`
      if (fs.existsSync(path.join(client, file))) slips[l] = (await server.ssrLoadModule(file)).default
    }
    const runs = (l) => !shapeOnly && !missing.has(l) && (!onlyLang || l === onlyLang)
    checkCheckpoint({ C, stops: unit.topics.map((t) => t.id), c, packs, solutions, slips, langs: ALL, shape: point.shape, err, runs, checks, runProgram, faultOf, FOREVER })
    totals.checkpoints++
    console.log(`· ${C}: ${c.steps.length} steps, ${c.questions.length} questions in two forms, ${c.tasks.length} programs`)
  }
  // The path in one line: a mix may only bring back what came before.
  const walk = PL_CURRICULUM.filter((u) => !u.lang).flatMap((u) => u.topics.map((t) => t.id))
  for (const id of sets) {
    const S = `practice/${id}`
    if (only.length && !only.includes(S) && !only.includes(id)) continue
    if (!walk.includes(id)) {
      err(S, 'no stop of the path has this name')
      continue
    }
    const topic = await reg.findPlTopic(id)?.load?.()
    const makes = topic ? topic.pages.flatMap((p) => [...blocksOf(p.blocks)]).filter((b) => b.t === 'make') : []
    const taken = { ids: new Set([...makes, ...(topic?.questions ?? [])].map((x) => x.id)), titles: new Set(makes.map((m) => m.title.toLowerCase())) }
    const set = await practice.loadPractice(id)
    const packs = {}
    const solutions = {}
    const slips = {}
    for (const l of practice.practiceLangs(id)) {
      packs[l] = await practice.loadPracticePack(id, l)
      solutions[l] = await practice.loadPracticeSolutions(id, l).catch(() => ({}))
      const file = `/src/learn/content/languages/practice/${id}/slips/${l}.ts`
      if (fs.existsSync(path.join(client, file))) slips[l] = (await server.ssrLoadModule(file)).default
    }
    const runs = (l) => !shapeOnly && !missing.has(l) && (!onlyLang || l === onlyLang)
    checkPractice({ S, topic: id, before: walk.slice(0, walk.indexOf(id) + 1), taken, set, packs, solutions, slips, langs: ALL, KINDS: practice.KINDS, err, runs, checks, runProgram, faultOf, FOREVER })
    totals.sets++
    console.log(`· ${S}: ${set.problems.map((p) => p.id).join(', ')}`)
  }
  await Promise.all(checks)
} finally {
  await server.close()
  fs.rmSync(tmp, { recursive: true, force: true })
}

console.log(`\n${totals.topics} topics, ${totals.checkpoints} checkpoints, ${totals.sets} practice sets, ${totals.pages} pages, ${totals.labs} labs${shapeOnly ? '' : `, ${totals.runs} runs`}, ${totals.questions} questions`)
console.log(errors ? `✗ ${errors} problem${errors === 1 ? '' : 's'}${warnings ? `, ${warnings} warning${warnings === 1 ? '' : 's'}` : ''}` : `✓ all good${warnings ? ` (${warnings} warning${warnings === 1 ? '' : 's'})` : ''}`)
process.exit(errors ? 1 : 0)

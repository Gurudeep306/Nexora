#!/usr/bin/env node
/*
  A lesson's key events (phase P10; RISKS.md R22; LESSON-SPEC.md §8).

  Every scene of a lesson plays a story on the lesson's own code with the
  real engines (the same record the player builds, lesson/scene.ts). The
  events each scene makes are stored beside the lesson in key-events.json
  when the lesson is verified. This script plays them again and fails on any
  difference, so an engine change never reaches a published lesson without
  that lesson being re-verified. It also fails when an engine's version has
  moved past the one the lesson was verified with ("1.0" in lesson.json
  matches 1.0.x: a patch keeps every event; a minor or major change is
  re-verified).

  Stored per scene: every event's seq, action, kind, cause, code line and
  data. The simulated time is left out (a knob can move it; the order and
  the causes are what a lesson's text describes).

    node scripts/engineering/e2e/key-events.mjs [--content <dir>] [--update] [--lesson <id>]
*/
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { pathToFileURL } from 'node:url'

const ROOT = new URL('../../../', import.meta.url).pathname
const ENG = join(ROOT, 'client/src/engineering')
const load = (rel) => import(pathToFileURL(join(ENG, rel)).href)

/** The engines' versions now, by the names lesson.json uses. */
export async function engineVersions() {
  const [sandbox, browser, jsrun, sim, git, db, machine] = await Promise.all([
    load('engines/sandbox/engine.ts'),
    load('engines/browser/core/browser.ts'),
    load('engines/jsrun/host.ts'),
    load('engines/sim/core/engine.ts'),
    load('engines/git/core/engine.ts'),
    load('engines/db/core/engine.ts'),
    load('engines/machine/core/engine.ts'),
  ])
  return { sandbox: sandbox.SANDBOX_VERSION, browser: browser.BROWSER_VERSION, jsrun: jsrun.JSRUN_VERSION, sim: sim.SIM_VERSION, git: git.GIT_VERSION, db: db.DB_VERSION, machine: machine.MACHINE_VERSION }
}

let depsP = null
/** The story's engines in Node: the Sandbox with its server file read from disk (the page loads it as a worker). */
function storyDeps() {
  depsP ??= (async () => {
    const { Sandbox } = await load('engines/sandbox/engine.ts')
    const serverSource = readFileSync(join(ENG, 'engines/sandbox/server.js'), 'utf8')
    return { sandbox: (o) => Sandbox.app(o, { serverSource }) }
  })()
  return depsP
}

/** A lesson folder's scenes played with the real engines: { lesson, engines, scenes: { name: events } }. */
export async function playLesson(dir) {
  const lesson = JSON.parse(readFileSync(join(dir, 'lesson.json'), 'utf8'))
  const files = {}
  for (const f of [...lesson.code, ...(lesson.support ?? [])]) if (existsSync(join(dir, f))) files[f] = readFileSync(join(dir, f), 'utf8')
  const scenesFile = join(dir, 'scenes.ts')
  const mod = existsSync(scenesFile) ? await import(pathToFileURL(scenesFile).href) : {}
  const [{ sceneRecord }, { playStory }, deps, K] = await Promise.all([load('lesson/scene.ts'), load('views/time/story.ts'), storyDeps(), load('rig/keyEvents.ts')])
  const bundle = { lesson, lang: 'en', blocks: {}, files, scenes: {} }
  const scenes = {}
  for (const name of Object.keys(mod).sort()) {
    const scene = mod[name]
    if (!scene || typeof scene !== 'object' || !Array.isArray(scene.views)) continue
    // a Model visit replays exactly, so it is checked like a story; a live visit or lookup cannot be replayed (VisitStage)
    if (scene.visit === 'model') {
      const V = await load('engines/wire/core/visit.ts')
      scenes[name] = V.visitEvents(V.modelTiming(scene.model), 'nexoraguru.in').map(K.keyEvent)
      continue
    }
    // a scene with nothing played shows its views empty; a program scene (lesson 15-03) plays its program, with no actions
    if (scene.visit || scene.dns || (!scene.actions?.length && scene.program === undefined)) {
      scenes[name] = []
      continue
    }
    const run = await playStory(sceneRecord(bundle, scene), deps)
    scenes[name] = run.events.map(K.keyEvent)
  }
  return { lesson: lesson.id, engines: lesson.engines ?? {}, scenes }
}

/** Compare a lesson with its stored key events: a list of problems (empty when it still matches). */
export async function compareLesson(dir, versions) {
  const K = await load('rig/keyEvents.ts')
  const problems = []
  const lesson = JSON.parse(readFileSync(join(dir, 'lesson.json'), 'utf8'))
  for (const s of K.staleEngines(lesson.engines ?? {}, versions)) problems.push(`${s.engine} is ${s.now ?? 'gone'} but the lesson was verified with ${s.verified}: re-verify the lesson, then raise its "engines"`)
  const file = join(dir, K.KEY_FILE)
  if (!existsSync(file)) {
    problems.push(`${K.KEY_FILE} is missing: play the lesson and store it with --update once it is verified`)
    return problems
  }
  const stored = JSON.parse(readFileSync(file, 'utf8'))
  const now = await playLesson(dir)
  for (const v of K.compareScenes(stored.scenes ?? {}, now.scenes)) {
    if (v.state === 'gone') problems.push(`scene "${v.scene}" is stored but the lesson no longer has it`)
    else if (v.state === 'new') problems.push(`scene "${v.scene}" has no stored key events`)
    else if (v.state === 'differs') problems.push(`scene "${v.scene}": ${K.describeDifference(v.difference)}`)
  }
  return problems
}

/** Every lesson folder under a content folder (<module>/<lesson>/lesson.json). */
export function lessonDirs(contentDir) {
  if (!existsSync(contentDir)) return []
  const out = []
  for (const m of readdirSync(contentDir).sort()) {
    const md = join(contentDir, m)
    if (!statSync(md).isDirectory()) continue
    for (const l of readdirSync(md).sort()) if (existsSync(join(md, l, 'lesson.json'))) out.push(join(md, l))
  }
  return out
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const arg = (k) => {
    const i = process.argv.indexOf(k)
    return i > 0 ? process.argv[i + 1] : undefined
  }
  const contentDir = arg('--content') ? join(process.cwd(), arg('--content')) : join(ROOT, 'content/engineering')
  const only = arg('--lesson')
  const versions = await engineVersions()
  let bad = 0
  let n = 0
  for (const dir of lessonDirs(contentDir)) {
    const id = JSON.parse(readFileSync(join(dir, 'lesson.json'), 'utf8')).id
    if (only && id !== only) continue
    n++
    if (process.argv.includes('--update')) {
      const out = await playLesson(dir)
      writeFileSync(join(dir, 'key-events.json'), JSON.stringify(out, null, 1) + '\n')
      console.log(`${relative(ROOT, join(dir, 'key-events.json'))}: stored ${Object.keys(out.scenes).length} scene(s)`)
      continue
    }
    const problems = await compareLesson(dir, versions)
    for (const p of problems) console.error(`${relative(ROOT, dir)}: ${p}`)
    if (problems.length) bad++
  }
  if (bad) {
    console.error(`\n${bad} lesson(s) differ from their stored key events.`)
    process.exit(1)
  }
  console.log(`Key events OK: ${n} lesson(s) play exactly as verified.`)
}

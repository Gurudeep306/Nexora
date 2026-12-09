#!/usr/bin/env node
// The views' fixture runs (P06, P07): the real Browser model and the real
// Sandbox play the pilot lesson's story on tests/fixtures/engineering/events/app
// (views/time/story.ts), and their events are merged into one run
// (views/merge.ts), so the gallery and the view tests draw what the engines
// really do. P07 adds the two-worlds pairs: the same story with one change.
// A test fails when the stored files are out of date.
//
//   node scripts/engineering/views-fixtures.mjs          write the files
//   node scripts/engineering/views-fixtures.mjs --check  exit 1 if they differ
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

const ROOT = new URL('../../', import.meta.url).pathname
const DIR = join(ROOT, 'tests/fixtures/engineering/events')
const ENG = join(ROOT, 'client/src/engineering')
const load = (p) => import(pathToFileURL(join(ENG, p)).href)

/** The fixture shop: its server file, answering on shop.example. */
export function shopInputs() {
  return { files: { 'server.js': readFileSync(join(DIR, 'app/server.js'), 'utf8') }, entry: 'server.js', host: 'shop.example' }
}

/** What a story needs in node: the Sandbox with its framework read from disk, and a second site with no CORS headers. */
export async function storyDeps() {
  const { Sandbox } = await load('engines/sandbox/engine.ts')
  const serverSource = readFileSync(join(ENG, 'engines/sandbox/server.js'), 'utf8')
  const api = async () => ({ status: 200, headers: [['Content-Type', 'application/json']], body: new TextEncoder().encode('{"price":499}') })
  return { sandbox: (o) => Sandbox.app(o, { serverSource }), sites: { 'api.example': api } }
}

const nav = (url) => ({ type: 'navigate', url })

/** The pilot story; `resend` is the learner's answer when the browser asks before resending. */
export function pilotActions({ resend = true } = {}) {
  return [
    nav('https://shop.example/cart'),
    { type: 'submit', selector: '#pay' },
    { type: 'reload' },
    { type: 'answer', resend },
    nav('https://shop.example/style.css'),
    nav('https://shop.example/style.css'),
    nav('https://shop.example/cart'),
    { type: 'fetch', url: 'https://api.example/price' },
    nav('https://shop.example/broken'),
  ]
}

/** Three requests at the same time (the Server view's lanes, the gallery's busy state). */
export function busyActions() {
  return [
    nav('https://shop.example/cart'),
    [
      { type: 'fetch', url: 'https://shop.example/cart' },
      { type: 'fetch', url: 'https://shop.example/style.css' },
      { type: 'fetch', url: 'https://shop.example/broken' },
    ],
  ]
}

/** Every stored run: its record (so tests can play it again) and what it played. */
export async function buildRuns() {
  const { storyRecord, playStory, withKnobs } = await load('views/time/story.ts')
  const deps = await storyDeps()
  const inputs = shopInputs()
  const records = {
    pilot: storyRecord(inputs, pilotActions()),
    busy: storyRecord(inputs, busyActions()),
    'pilot-no-resend': storyRecord(inputs, pilotActions({ resend: false })),
  }
  records['pilot-slow'] = withKnobs(records.pilot, { latencyMs: 300 })
  const about = {
    pilot: 'The pilot story on the fixture shop: open the cart, pay, refresh (the browser asks first), resend (a second order), a cached stylesheet, a fetch blocked by CORS, a route that fails.',
    busy: 'Three requests at the same time on the fixture shop (the cart, the stylesheet and the failing route), after opening the cart.',
    'pilot-no-resend': 'Two worlds, world B: the pilot story, but the learner answers "Don\'t resend" when the browser asks, so no second order is made.',
    'pilot-slow': 'Two worlds, world B: the pilot story with the network knob turned from 20 ms to 300 ms per round trip; the same events, later.',
  }
  const out = {}
  for (const [name, record] of Object.entries(records)) {
    const run = await playStory(record, deps)
    out[name] = {
      about: `${about[name]} Recorded from the real Browser model and Sandbox by scripts/engineering/views-fixtures.mjs.`,
      label: 'Recorded',
      record: { ...record, inputs: { ...record.inputs, files: Object.keys(record.inputs.files) } },
      files: run.files,
      steps: run.steps,
      events: run.events,
    }
  }
  return out
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href
if (isMain) {
  const runs = await buildRuns()
  let stale = false
  for (const [name, run] of Object.entries(runs)) {
    const file = join(DIR, `${name}.json`)
    const text = JSON.stringify(run, null, 1) + '\n'
    let had = ''
    try {
      had = readFileSync(file, 'utf8')
    } catch {}
    if (had === text) continue
    if (process.argv.includes('--check')) {
      console.error(`${file} is out of date: run node scripts/engineering/views-fixtures.mjs`)
      stale = true
    } else {
      writeFileSync(file, text)
      console.log(`wrote ${file} (${run.events.length} events, ${run.steps.length} steps)`)
    }
  }
  process.exit(stale ? 1 : 0)
}

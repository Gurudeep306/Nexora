#!/usr/bin/env node
// The views' fixture runs (P06): the real Browser model and the real Sandbox
// play the pilot lesson's story on tests/fixtures/engineering/events/app, and
// their events are merged into one run (views/merge.ts), so the gallery and
// the view tests draw what the engines really do. A test fails when the
// stored files are out of date.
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

/** Play a story: each item is one browser action (a list of actions runs them at the same time). */
async function record(story) {
  const [{ Sandbox }, { NexoraBrowser }, { merger, stepsByAction }] = await Promise.all([load('engines/sandbox/engine.ts'), load('engines/browser/core/browser.ts'), load('views/merge.ts')])
  const serverSource = readFileSync(join(ENG, 'engines/sandbox/server.js'), 'utf8')
  const files = { 'server.js': readFileSync(join(DIR, 'app/server.js'), 'utf8') }
  const app = await Sandbox.app({ files, entry: 'server.js', seed: 1 }, { serverSource })
  const run = merger()
  let action = 0
  let browser = null
  // The shop's server is reached through this handler, so the server's
  // events land between the browser's "send" and "receive".
  const shop = async (req) => {
    run.take('browser', browser.events(), action)
    const res = await app.handler(req)
    run.take('sandbox', app.events(), action)
    return res
  }
  // Another site with no CORS headers: the page's fetch to it is blocked.
  const api = async () => ({ status: 200, headers: [['Content-Type', 'application/json']], body: new TextEncoder().encode('{"price":499}') })
  browser = NexoraBrowser.create({ sites: { 'shop.example': shop, 'api.example': api }, seed: 1 })
  for (const step of story(browser)) {
    action += 1
    await (Array.isArray(step) ? Promise.all(step.map((f) => f())) : step())
    run.take('browser', browser.events(), action)
  }
  const events = run.events()
  return { files, steps: stepsByAction(events), events }
}

export async function buildRuns() {
  const pilot = await record((browser) => [
    () => browser.navigate('https://shop.example/cart'),
    () => browser.submit('#pay'),
    () => browser.reload(),
    () => browser.answer(true),
    () => browser.navigate('https://shop.example/style.css'),
    () => browser.navigate('https://shop.example/style.css'),
    () => browser.navigate('https://shop.example/cart'),
    () => browser.fetch('https://api.example/price'),
    () => browser.navigate('https://shop.example/broken'),
  ])
  // Three requests at the same time (the Server view's lanes, the gallery's busy state).
  const busy = await record((browser) => [
    () => browser.navigate('https://shop.example/cart'),
    [() => browser.fetch('https://shop.example/cart'), () => browser.fetch('https://shop.example/style.css'), () => browser.fetch('https://shop.example/broken')],
  ])
  return {
    pilot: {
      about: 'The pilot story on the fixture shop: open the cart, pay, refresh (the browser asks first), resend (a second order), a cached stylesheet, a fetch blocked by CORS, a route that fails. Recorded from the real Browser model and Sandbox by scripts/engineering/views-fixtures.mjs.',
      label: 'Recorded',
      files: pilot.files,
      steps: pilot.steps,
      events: pilot.events,
    },
    busy: {
      about: 'Three requests at the same time on the fixture shop (the cart, the stylesheet and the failing route), after opening the cart. Recorded from the real Browser model and Sandbox by scripts/engineering/views-fixtures.mjs.',
      label: 'Recorded',
      files: busy.files,
      steps: busy.steps,
      events: busy.events,
    },
  }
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

#!/usr/bin/env node
// The code design view's stored runs (P44): the parking lot and the two
// threads racing on a counter (tests/fixtures/engineering/design/live/) run
// in jsrun with seed 1, and their files, events and story steps are stored,
// with a change request's code before and after and a project with design
// checks to find, so the gallery and the view
// tests draw what the engine really does. A test fails when the stored file
// is out of date.
//
//   node scripts/engineering/design-fixture.mjs          write the file
//   node scripts/engineering/design-fixture.mjs --check  exit 1 if it differs
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

const ROOT = new URL('../../', import.meta.url).pathname
const FIX = join(ROOT, 'tests/fixtures/engineering/design')
const OUT = join(FIX, 'runs.json')
const ENG = join(ROOT, 'client/src/engineering')

const filesIn = (dir) => Object.fromEntries(readdirSync(dir).sort().map((f) => [f, readFileSync(join(dir, f), 'utf8')]))

async function run(name) {
  const { jsrun } = await import(pathToFileURL(join(ENG, 'engines/jsrun/host.ts')).href)
  const { designSteps } = await import(pathToFileURL(join(ENG, 'views/design/scene.ts')).href)
  const files = { 'main.js': readFileSync(join(FIX, 'live', `${name}.js`), 'utf8') }
  const e = jsrun()
  await e.start({ engine: 'jsrun', engineVersion: '1.2.0', seed: 1, knobs: {}, actions: [], inputs: { entry: 'main.js', files } })
  const events = e.events()
  e.stop()
  return { files, events, steps: designSteps(events) }
}

export async function designRuns() {
  return {
    parking: await run('parking'),
    race: await run('race'),
    change: { before: filesIn(join(FIX, 'change/tangled/before')), after: filesIn(join(FIX, 'change/tangled/after')) },
    changeSplit: { before: filesIn(join(FIX, 'change/split/before')), after: filesIn(join(FIX, 'change/split/after')) },
    // a shop with two jobs in one class and a customer and order that hold each other: two design checks to light
    smells: { ...filesIn(join(FIX, 'checks/jobs-yes')), ...filesIn(join(FIX, 'checks/cycle-yes')) },
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const text = `${JSON.stringify(await designRuns(), null, 1)}\n`
  if (process.argv.includes('--check')) {
    let now = ''
    try {
      now = readFileSync(OUT, 'utf8')
    } catch {}
    if (now !== text) {
      console.error('tests/fixtures/engineering/design/runs.json is out of date: run node scripts/engineering/design-fixture.mjs')
      process.exit(1)
    }
    console.log('runs.json is current')
  } else {
    writeFileSync(OUT, text)
    console.log(`wrote ${OUT.slice(ROOT.length)}`)
  }
}

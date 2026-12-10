#!/usr/bin/env node
// The Project map's fixture run (P11): the shop project
// (tests/fixtures/engineering/projects/shop) runs in the real Sandbox with its
// requests.json, and its files and events are stored, so the gallery and the
// view tests read the map and place the live path on what the engines really
// do. A test fails when the stored file is out of date.
//
//   node scripts/engineering/map-fixture.mjs          write the file
//   node scripts/engineering/map-fixture.mjs --check  exit 1 if it differs
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

const ROOT = new URL('../../', import.meta.url).pathname
const SHOP = join(ROOT, 'tests/fixtures/engineering/projects/shop')
const OUT = join(ROOT, 'tests/fixtures/engineering/events/shop-map.json')
const ENG = join(ROOT, 'client/src/engineering')

/** The shop's source files by path (its .json files are answers and requests, not source). */
export function shopFiles() {
  const out = {}
  ;(function walk(dir, prefix) {
    for (const f of readdirSync(dir).sort()) {
      const full = join(dir, f)
      if (statSync(full).isDirectory()) walk(full, `${prefix}${f}/`)
      else if (f.endsWith('.js')) out[prefix + f] = readFileSync(full, 'utf8')
    }
  })(SHOP, '')
  return out
}

/** Run the shop's requests in the Sandbox: { files, events }. */
export async function shopRun() {
  const { Sandbox } = await import(pathToFileURL(join(ENG, 'engines/sandbox/engine.ts')).href)
  const files = shopFiles()
  const sb = await Sandbox.app({ files, entry: 'server.js' }, { serverSource: readFileSync(join(ENG, 'engines/sandbox/server.js'), 'utf8') })
  try {
    for (const r of JSON.parse(readFileSync(join(SHOP, 'requests.json'), 'utf8'))) {
      const res = await sb.handler({ method: r.method, url: r.url, headers: r.headers, body: new TextEncoder().encode(r.body) })
      if (res.status >= 400) throw new Error(`${r.method} ${r.url} answered ${res.status}`)
    }
    return { files, events: sb.events() }
  } finally {
    sb.stop()
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const text = `${JSON.stringify(await shopRun(), null, 1)}\n`
  if (process.argv.includes('--check')) {
    let now = ''
    try {
      now = readFileSync(OUT, 'utf8')
    } catch {}
    if (now !== text) {
      console.error('tests/fixtures/engineering/events/shop-map.json is out of date: run node scripts/engineering/map-fixture.mjs')
      process.exit(1)
    }
    console.log('shop-map.json is current')
  } else {
    writeFileSync(OUT, text)
    console.log(`wrote ${OUT.slice(ROOT.length)}`)
  }
}

/*
  Runs the HTTP cache tests (https://github.com/http-tests/cache-tests,
  copied in tests/fixtures/engineering/cache-tests) against the Browser
  model's cache, in browser mode, exactly as the suite runs a browser:

    the suite's own client  →  fetch()  →  the model's cache  →  the suite's own origin server

  Only fetch() is replaced: requests to the test server's /test/ paths go
  through the model (core/cache.ts with core/redirects.ts), everything else
  (the suite's setup and state calls) goes straight to the server. The suite
  pauses for real seconds between requests, so a full run takes a few minutes.

  Usage: node scripts/engineering/wpt/cache-tests.mjs [--json out.json] [--id test-id]
  Exit 1 when a required test fails that is not listed in NOT_CLAIMED.
*/
import http from 'node:http'
import { readFileSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..')
const SUITE = join(ROOT, 'tests', 'fixtures', 'engineering', 'cache-tests')
const imp = (p) => import(pathToFileURL(join(SUITE, p)).href)
const core = (f) => import(pathToFileURL(join(ROOT, 'client/src/engineering/engines/browser/core', f)).href)

/**
  Required tests the model does not pass, each with its reason. A test lands
  here only when the model leaves out a feature on purpose; anything else is
  fixed in the model.
*/
export const NOT_CLAIMED = {}

async function startOrigin() {
  const handleConfig = (await imp('test-engine/server/handle-config.mjs')).default
  const handleTest = (await imp('test-engine/server/handle-test.mjs')).default
  const handleState = (await imp('test-engine/server/handle-state.mjs')).default
  const server = http.createServer((request, response) => {
    const url = new URL(request.url, 'http://localhost/')
    const segs = url.pathname.split('/')
    segs.shift()
    const dispatch = segs.shift()
    if (dispatch === 'config') handleConfig(segs, request, response)
    else if (dispatch === 'test') handleTest(segs, request, response)
    else if (dispatch === 'state') handleState(segs, request, response)
    else {
      response.statusCode = 404
      response.end()
    }
  })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  return { server, base: `http://127.0.0.1:${server.address().port}` }
}

/** fetch() as the suite calls it, answered by the model. */
async function modelFetch(realFetch) {
  const { httpCache } = await core('cache.ts')
  const { followRedirects } = await core('redirects.ts')
  const cache = httpCache()
  const enc = new TextEncoder()
  const network = async (req) => {
    const res = await realFetch(req.url, { method: req.method, headers: req.headers, body: req.body.length ? req.body : undefined, redirect: 'manual' })
    const headers = []
    res.headers.forEach((v, n) => {
      if (n === 'set-cookie') for (const c of res.headers.getSetCookie()) headers.push([n, c])
      else headers.push([n, v])
    })
    return { status: res.status, headers, body: new Uint8Array(await res.arrayBuffer()) }
  }
  return async (url, init = {}) => {
    const headers = (init.headers ?? []).map(([n, v]) => [n, String(v)])
    const req = { method: (init.method ?? 'GET').toUpperCase(), url, headers, body: init.body === undefined ? new Uint8Array() : enc.encode(String(init.body)) }
    const send = (r) => cache.cachedFetch(r, network, () => Date.now(), init.cache ?? 'default').then((x) => x.response)
    const res = init.redirect === 'manual' ? await send(req) : (await followRedirects(req, send, { mode: init.redirect ?? 'follow' })).response
    const h = new Headers()
    for (const [n, v] of res.headers) h.append(n, v)
    const body = res.body
    // a Response-like object: the suite reads status, headers and text(); the origin's
    // "999" status (a request that should have been conditional) does not fit a real Response
    return { status: res.status, headers: h, text: async () => new TextDecoder().decode(body), arrayBuffer: async () => body.buffer }
  }
}

export async function runCacheTests({ id } = {}) {
  const { server, base } = await startOrigin()
  const realFetch = globalThis.fetch
  const viaModel = await modelFetch(realFetch)
  globalThis.fetch = (url, init) => (String(url).startsWith(`${base}/test/`) ? viaModel(String(url), init) : realFetch(url, init))
  try {
    const { runTests, getResults } = await imp('test-engine/client/runner.mjs')
    const { determineTestResult } = await imp('test-engine/lib/results.mjs')
    const allSuites = (await imp('tests/index.mjs')).default
    let suites = allSuites
    if (id) suites = suites.map((s) => ({ ...s, tests: s.tests.filter((t) => t.id === id) })).filter((s) => s.tests.length)
    await runTests(suites, true, base)
    const raw = getResults()
    const all = suites.flatMap((s) => s.tests.map((t) => ({ suite: s.id, ...t })))
    const browsers = Object.fromEntries(['chrome', 'firefox', 'safari'].map((b) => [b, JSON.parse(readFileSync(join(SUITE, 'results', `${b}.json`), 'utf8'))]))
    return all
      .filter((t) => t.id in raw)
      .map((t) => ({
        id: t.id,
        suite: t.suite,
        name: t.name,
        kind: t.kind ?? 'required',
        result: determineTestResult(allSuites, t.id, raw, !id)[3],
        detail: raw[t.id] === true ? null : raw[t.id],
        browsers: Object.fromEntries(Object.entries(browsers).map(([b, r]) => [b, t.id in r ? determineTestResult(allSuites, t.id, r)[3] : 'not tested'])),
      }))
  } finally {
    globalThis.fetch = realFetch
    server.close()
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const arg = (n) => (process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : undefined)
  const results = await runCacheTests({ id: arg('--id') })
  if (arg('--json')) writeFileSync(arg('--json'), JSON.stringify(results, null, 2) + '\n')
  const count = (pred) => results.filter(pred).length
  const failed = results.filter((r) => r.result === 'conformance test failed' && !NOT_CLAIMED[r.id])
  for (const f of failed) console.log(`✗ ${f.id}: ${f.name}\n    ${JSON.stringify(f.detail)}   browsers: ${JSON.stringify(f.browsers)}`)
  console.log(
    `cache-tests: ${count((r) => r.result === 'passed')} passed, ${failed.length} required failed, ${count((r) => r.result === 'optional test failed')} optional not met, ` +
      `${count((r) => r.result.startsWith('behaviour check'))} behaviour checks, ${count((r) => /setup|harness|dependency|retried/.test(r.result))} not run (setup or dependency)`,
  )
  process.exit(failed.length ? 1 : 0)
}

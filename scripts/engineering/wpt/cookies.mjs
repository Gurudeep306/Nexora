/*
  Runs the chosen web-platform-tests cookie files (tests/fixtures/engineering/wpt,
  copied from web-platform-tests at the commit in SOURCE.md) against the
  Browser model's cookie jar.

  Each WPT file declares its cases with httpCookieTest(cookie, expected, name,
  defaultPath, allowFetchFailure): the page fetches /cookies/resources/cookie.py,
  whose response carries the given Set-Cookie lines, then reads document.cookie
  (from /cookies/resources/echo-cookie.html when defaultPath is true, else from
  the test page). The adapter runs the file's own scripts with that function
  replaced, and plays the same steps through the model. Cases written through
  document.cookie (domCookieTest) are not claimed: pages in the model run no
  scripts (ENGINES.md §2), so they are counted as skipped, never as passed.

  Usage: node scripts/engineering/wpt/cookies.mjs   (prints a summary; exit 1 on a failure)
*/
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative, dirname } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import vm from 'node:vm'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..')
export const WPT_DIR = join(ROOT, 'tests', 'fixtures', 'engineering', 'wpt')
const ORIGIN = 'http://web-platform.test:8000'

function htmlFiles(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f)
    if (statSync(p).isDirectory()) return f === 'resources' ? [] : htmlFiles(p)
    return f.endsWith('.html') ? [p] : []
  })
}

/** The cases a WPT file declares, by running its inline scripts with the test functions replaced. */
export function casesOf(file) {
  const html = readFileSync(file, 'utf8')
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1])
  const cases = []
  let skipped = 0
  const sandbox = {
    console,
    document: { cookie: '' },
    promise_test: () => {},
    test: () => {},
  }
  vm.createContext(sandbox)
  vm.runInContext(readFileSync(join(WPT_DIR, 'cookies', 'resources', 'cookie-test.js'), 'utf8'), sandbox)
  sandbox.httpCookieTest = (cookie, expected, name, defaultPath = true, allowFetchFailure = false) => {
    cases.push({ cookie: Array.isArray(cookie) ? [...cookie] : [cookie], expected, name, defaultPath, allowFetchFailure })
  }
  sandbox.domCookieTest = () => {
    skipped += 1
  }
  for (const s of scripts) vm.runInContext(s, sandbox)
  return { cases, skipped }
}

/** One case through the model: the fetch that sets, then the read of document.cookie. */
export function runCase(c, { cookieJar, parseUrl }, now = Date.now()) {
  const jar = cookieJar()
  const fetchUrl = parseUrl(`${ORIGIN}/cookies/resources/cookie.py?set=${encodeURIComponent(JSON.stringify(c.cookie.length === 1 ? c.cookie[0] : c.cookie))}`)
  // RFC 9110 §5.5: a field value holding CR, LF or NUL is invalid; a recipient rejects the
  // message or replaces them with spaces. The model rejects the response (the fetch fails).
  if (c.cookie.some((line) => /[\r\n\0]/.test(line))) return { ok: c.allowFetchFailure || !c.expected, got: '(the response was rejected)' }
  for (const line of c.cookie) jar.store(line, fetchUrl, { now, sameSite: true, topLevelNavigation: false, method: 'GET' })
  const readUrl = parseUrl(c.defaultPath ? `${ORIGIN}/cookies/resources/echo-cookie.html` : `${ORIGIN}${c.page}`)
  const got = jar
    .retrieve(readUrl, { now, sameSite: true, topLevelNavigation: false, method: 'GET' })
    .sent.filter((k) => !k.httpOnly)
    .map((k) => (k.name ? `${k.name}=${k.value}` : k.value))
    .join('; ')
  return { ok: got === c.expected, got }
}

/**
  Cases the model does not claim, each with its reason. Kept short and reviewed:
  a case lands here only when the standard allows more than one answer and the
  WPT case expects one the model does not choose.
*/
export const NOT_CLAIMED = {
  '/cookies/value/value.html|Set cookie but ignore value after LF':
    'RFC 9110 §5.5 lets a recipient reject a field value holding LF or replace it with a space; this case expects the line to end at the LF, the model rejects the response (as name-ctl.html and value-ctl.html allow)',
}

export async function runCookieSubset() {
  const model = {
    ...(await import(pathToFileURL(join(ROOT, 'client/src/engineering/engines/browser/core/cookies.ts')).href)),
    ...(await import(pathToFileURL(join(ROOT, 'client/src/engineering/engines/browser/core/url.ts')).href)),
  }
  const results = []
  for (const file of htmlFiles(join(WPT_DIR, 'cookies')).sort()) {
    const page = '/' + relative(WPT_DIR, file).split('\\').join('/')
    const { cases, skipped } = casesOf(file)
    for (const c of cases) {
      const reason = NOT_CLAIMED[`${page}|${c.name}`]
      if (reason) results.push({ file: page, name: c.name, skipped: true, reason })
      else results.push({ file: page, name: c.name, expected: c.expected, ...runCase({ ...c, page }, model) })
    }
    results.push(...Array.from({ length: skipped }, () => ({ file: page, skipped: true })))
  }
  return results
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const results = await runCookieSubset()
  const run = results.filter((r) => !r.skipped)
  const failed = run.filter((r) => !r.ok)
  for (const f of failed) console.log(`✗ ${f.file}: ${f.name}\n    expected ${JSON.stringify(f.expected)}\n    got      ${JSON.stringify(f.got)}`)
  console.log(`WPT cookies: ${run.length - failed.length}/${run.length} pass; not claimed: ${results.filter((r) => r.skipped && !r.reason).length} document.cookie cases, ${results.filter((r) => r.reason).length} listed in NOT_CLAIMED`)
  process.exit(failed.length ? 1 : 0)
}

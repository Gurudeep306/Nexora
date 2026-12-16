#!/usr/bin/env node
/*
  Real browsers' TLS hellos, read by the lab's hello reader (phase P29;
  src/engineering/tls-hello.js, ENGINES.md §4). Chromium, Firefox and WebKit
  each open https://localhost:<port>/ on our hello server (a certificate made
  for this run); the server reads the ClientHello with our parser, completes
  the handshake with Node's TLS and answers with what it read. Each hello is
  checked field by field.

    node scripts/engineering/hello-browsers.mjs                 the browsers installed here
    node scripts/engineering/hello-browsers.mjs --require-all   fail unless all three ran (CI)
    node scripts/engineering/hello-browsers.mjs --write         also save the hellos as test fixtures
*/
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { pathToFileURL, fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const require = createRequire(import.meta.url)
const { createHelloServer, parseClientHello } = require(join(ROOT, 'src/engineering/tls-hello.js'))
/** Print a value in numbered base64 lines (GitHub cuts log lines at 64 KB), for copying from a CI log. */
function printChunked(tag, value) {
  const b64 = Buffer.from(JSON.stringify(value)).toString('base64')
  for (let i = 0, n = 0; i < b64.length; i += 8000, n++) console.log(`${tag}-${String(n).padStart(4, '0')} ${b64.slice(i, i + 8000)}`)
  console.log(`${tag}-END`)
}

export const FIXTURE = join(ROOT, 'tests/fixtures/engineering/net/hellos.json')

async function loadPlaywright() {
  for (const t of [process.env.PLAYWRIGHT_MODULE, join(ROOT, 'node_modules/playwright')].filter(Boolean)) {
    try {
      const m = await import(pathToFileURL(join(t, 'index.js')).href)
      return m.default ?? m
    } catch {}
  }
  try {
    return createRequire(join(process.cwd(), 'x.js'))('playwright')
  } catch {
    return null
  }
}

/** A key and a self-signed certificate for localhost, made for this run only. */
export function makeCertificate(dir) {
  const key = join(dir, 'key.pem')
  const cert = join(dir, 'cert.pem')
  execFileSync('openssl', ['req', '-x509', '-newkey', 'ec', '-pkeyopt', 'ec_paramgen_curve:prime256v1', '-nodes', '-days', '1', '-subj', '/CN=localhost', '-addext', 'subjectAltName=DNS:localhost,DNS:hello.lab.test,IP:127.0.0.1', '-keyout', key, '-out', cert], { stdio: 'ignore' })
  return { key, cert }
}

/** What every current browser's hello must hold; a miss is a problem (the parser or the browser changed). */
export function checkHello(name, h, negotiated) {
  const problems = []
  const fail = (what) => problems.push(`${name}: ${what}`)
  const names = (list) => list.map((x) => x.name)
  if (h.records[0].type !== 22) fail('the first record is not a handshake')
  if (!names(h.supportedVersions).includes('TLS 1.3')) fail(`supported_versions lacks TLS 1.3: ${names(h.supportedVersions)}`)
  if (!names(h.cipherSuites).includes('TLS_AES_128_GCM_SHA256')) fail('cipher suites lack TLS_AES_128_GCM_SHA256')
  if (!h.groups.length || !names(h.groups).includes('x25519')) fail(`supported_groups lacks x25519: ${names(h.groups)}`)
  if (!h.keyShares.filter((k) => !k.grease).length) fail('no key share')
  for (const k of h.keyShares.filter((x) => x.name === 'x25519')) if (k.length !== 32) fail(`x25519 key share is ${k.length} bytes, not 32`)
  if (!h.alpn.includes('http/1.1')) fail(`ALPN lacks http/1.1: ${h.alpn}`)
  if (!h.signatureAlgorithms.length) fail('no signature algorithms')
  if (h.serverName !== null && h.serverName !== 'localhost') fail(`server name is ${h.serverName}`)
  if (h.random.length !== 64) fail('random is not 32 bytes')
  if (!h.extensions.some((e) => e.name === 'key_share')) fail('no key_share extension')
  // every extension byte range lies inside the hello and they follow one another
  let last = h.fields.extensions[0] + 2
  for (const e of h.extensions) {
    if (e.at[0] !== last) fail(`extension ${e.name} does not start where the previous ended`)
    last = e.at[1]
  }
  if (last !== h.fields.extensions[1]) fail('extensions do not fill their list')
  if (negotiated) {
    if (negotiated.tlsVersion !== 'TLSv1.3') fail(`negotiated ${negotiated.tlsVersion}`)
    if (negotiated.alpn !== 'http/1.1') fail(`negotiated ALPN ${negotiated.alpn}`)
  }
  return problems
}

export async function runHelloBrowsers({ requireAll = false, write = false, log = console.log } = {}) {
  const pw = await loadPlaywright()
  if (!pw) {
    if (requireAll) throw new Error('Playwright is not installed: set PLAYWRIGHT_MODULE')
    log('Playwright not found')
    return { ran: [], problems: [] }
  }
  const dir = mkdtempSync(join(tmpdir(), 'eng-hello-'))
  const { key, cert } = makeCertificate(dir)
  let lastRaw = null
  const server = createHelloServer({ certFile: cert, keyFile: key, origins: [], onHello: (raw) => (lastRaw = Buffer.from(raw)) })
  await new Promise((r) => server.listen(0, '127.0.0.1', r))
  const url = `https://localhost:${server.address().port}/`
  const problems = []
  const ran = []
  const missing = []
  const captured = existsSync(FIXTURE) ? JSON.parse(readFileSync(FIXTURE, 'utf8')) : { browsers: {} }
  try {
    for (const name of ['chromium', 'firefox', 'webkit']) {
      let browser
      try {
        browser = await pw[name].launch()
      } catch {
        missing.push(name)
        log(`${name.padEnd(9)} not installed`)
        continue
      }
      try {
        const context = await browser.newContext({ ignoreHTTPSErrors: true })
        const page = await context.newPage()
        lastRaw = null
        const res = await page.goto(url)
        const body = JSON.parse(await res.text())
        const h = body.hello
        if (!h) {
          problems.push(`${name}: no hello in the answer`)
          continue
        }
        // our parser on the raw bytes gives exactly what the server answered
        if (!lastRaw) problems.push(`${name}: the raw hello was not seen`)
        else if (JSON.stringify(parseClientHello(lastRaw)) !== JSON.stringify(h)) problems.push(`${name}: the answer differs from a fresh parse of the raw hello`)
        problems.push(...checkHello(name, h, body.negotiated))
        const unknown = [...h.cipherSuites, ...h.groups, ...h.signatureAlgorithms, ...h.extensions].filter((x) => String(x.name).startsWith('unknown'))
        log(`${name.padEnd(9)} ${browser.version()}: ${body.summary.versions.join('/')}, ${body.summary.cipherSuites.length} suites, groups ${body.summary.groups.join(' ')}, shares ${body.summary.keyShares.join(', ')}, ALPN ${h.alpn.join(' ')}, SNI ${h.serverName}, ${h.extensions.length} extensions${h.ech ? ', ECH' : ''}${unknown.length ? `; not in our tables: ${unknown.map((u) => u.id).join(' ')}` : ''}`)
        log(`${''.padEnd(9)} negotiated ${body.negotiated.tlsVersion} ${body.negotiated.cipher} ${body.negotiated.alpn}`)
        ran.push(name)
        if (lastRaw) captured.browsers[name] = { version: browser.version(), captured: new Date().toISOString().slice(0, 10), hex: lastRaw.toString('hex') }
      } finally {
        await browser.close()
      }
    }
  } finally {
    server.close()
    rmSync(dir, { recursive: true, force: true })
  }
  if (write) {
    mkdirSync(dirname(FIXTURE), { recursive: true })
    writeFileSync(FIXTURE, JSON.stringify({ how: 'scripts/engineering/hello-browsers.mjs --write: each browser opened https://localhost/ on the hello reader', browsers: captured.browsers }, null, 1) + '\n')
    log(`Wrote ${FIXTURE}`)
  }
  if (process.env.CAPTURE_PRINT) printChunked('HELLOS', captured.browsers)
  if (requireAll && missing.length) throw new Error(`browsers not installed: ${missing.join(', ')}`)
  return { ran, problems }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const { ran, problems } = await runHelloBrowsers({ requireAll: process.argv.includes('--require-all'), write: process.argv.includes('--write') })
    for (const p of problems) console.log(`PROBLEM ${p}`)
    console.log(`${ran.length} browser(s), ${problems.length} problem(s).`)
    process.exit(problems.length ? 1 : 0)
  } catch (e) {
    console.error(e.message)
    process.exit(1)
  }
}

#!/usr/bin/env node
/*
  Real DNS messages for the live probe's tests (phase P29, ENGINES.md §4).

  Runs the lab's own iterative resolver (src/engineering/lab-net.js) against
  the real internet, from the root servers down, and writes every question
  and answer it exchanged, byte for byte, to
  tests/fixtures/engineering/net/dns-captures.json. The tests then parse each
  real message and replay the resolver over them exactly.

  It also shows whether this machine can reach the DNS at all (UDP and TCP to
  port 53), which is spike S11's first question for our own server.

    node scripts/engineering/capture-net.mjs            # write the fixture
    node scripts/engineering/capture-net.mjs --check    # look up, print, write nothing

  Run in GitHub Actions (engineering-live-probes.yml) and on the server; it
  needs outgoing UDP and TCP to port 53. Only public names made for tests and
  well-known sites are looked up; nothing personal is recorded.
*/
import { createRequire } from 'node:module'
import { writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const { resolve, udpExchange, tcpExchange } = require(join(ROOT, 'src/engineering/lab-net.js'))
const dnsm = require(join(ROOT, 'src/engineering/dns-message.js'))

/** Print a value in numbered base64 lines (GitHub cuts log lines at 64 KB), for copying from a CI log. */
function printChunked(tag, value) {
  const b64 = Buffer.from(JSON.stringify(value)).toString('base64')
  for (let i = 0, n = 0; i < b64.length; i += 8000, n++) console.log(`${tag}-${String(n).padStart(4, '0')} ${b64.slice(i, i + 8000)}`)
  console.log(`${tag}-END`)
}

const OUT = join(ROOT, 'tests/fixtures/engineering/net/dns-captures.json')
const check = process.argv.includes('--check')

/** The lookups: an answer, a CNAME chain, IPv6, a missing name, no data of a type, mail, text, HTTPS records. */
const LOOKUPS = [
  ['nexoraguru.in', 'A'],
  ['www.wikipedia.org', 'A'],
  ['example.com', 'AAAA'],
  ['no-such-name-for-nexora-tests.example.com', 'A'],
  ['example.com', 'MX'],
  ['github.com', 'TXT'],
  ['cloudflare.com', 'HTTPS'],
  ['iana.org', 'NS'],
]

const lookups = []
let failed = 0
for (const [name, type] of LOOKUPS) {
  const events = []
  const done = await resolve(name, type, { emit: (e) => events.push(e) })
  const line = `${name} ${type}: ${done.outcome}${done.error ? ` (${done.error})` : ''}, ${done.queries} queries, ${done.ms} ms`
  console.log(line)
  for (const e of events) {
    if (e.kind === 'dns.query') console.log(`  ? ${e.data.serverName} (${e.data.server}) ${e.data.proto} zone ${e.data.zone}`)
    if (e.kind === 'dns.answer') console.log(`  ! ${e.data.rcode} ${e.data.outcome}${e.data.next ? ' → ' + e.data.next : ''} in ${e.data.ms} ms, ${e.data.bytes} bytes`)
    if (e.kind === 'dns.fail') console.log(`  x ${e.data.serverName} ${e.data.error}`)
  }
  if (done.outcome === 'error') failed++
  // keep what the tests replay: each exchange's server, question and the raw bytes both ways
  const exchanges = []
  let pending = null
  for (const e of events) {
    if (e.kind === 'dns.query') pending = { server: e.data.server, serverName: e.data.serverName, zone: e.data.zone, name: e.data.name, type: e.data.type, proto: e.data.proto, query: e.data.hex }
    else if (e.kind === 'dns.answer' && pending) {
      exchanges.push({ ...pending, answer: e.data.hex, ms: e.data.ms, outcome: e.data.outcome })
      pending = null
    } else if (e.kind === 'dns.fail' && pending) {
      exchanges.push({ ...pending, answer: null, error: e.data.error })
      pending = null
    }
  }
  lookups.push({ name, type, outcome: done.outcome, records: done.records.map((r) => ({ name: r.name, type: r.type, data: r.data })), exchanges })
}

// A DNSSEC answer too large for UDP: the root zone's keys with the DO bit, asked of a root server over TCP.
let dnskey = null
try {
  const q = dnsm.buildQuery({ id: 0x5eed, name: '.', type: 'DNSKEY', rd: false, edns: 1232, dnssecOk: true })
  const udp = await udpExchange('198.41.0.4', 53, q, 3000)
  const tcp = await tcpExchange('198.41.0.4', 53, q, 3000)
  dnskey = { server: '198.41.0.4', query: q.toString('hex'), udp: udp.toString('hex'), tcp: tcp.toString('hex') }
  const m = dnsm.parseMessage(tcp)
  console.log(`. DNSKEY (DO): UDP ${udp.length} bytes, truncated ${dnsm.parseMessage(udp).flags.tc}; TCP ${tcp.length} bytes, ${m.answers.length} records`)
} catch (e) {
  console.log(`. DNSKEY: ${e.code || e.message}`)
  failed++
}

if (failed) console.log(`${failed} lookup(s) could not reach the DNS from here.`)
if (!check) {
  mkdirSync(dirname(OUT), { recursive: true })
  writeFileSync(OUT, JSON.stringify({ captured: new Date().toISOString().slice(0, 10), how: 'scripts/engineering/capture-net.mjs on a GitHub Actions runner', lookups, dnskey }, null, 1) + '\n')
  console.log(`Wrote ${OUT}`)
  if (process.env.CAPTURE_PRINT) printChunked('CAPTURE', { lookups, dnskey })
}
process.exit(failed ? 1 : 0)

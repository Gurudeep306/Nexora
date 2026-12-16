#!/usr/bin/env node
/*
  The server's Caddy config for the live probes, run for real (phase P29;
  deploy/lab-net/Caddyfile, RISKS.md R25). Needs a Caddy built with caddy-l4
  and caddy-dns/cloudflare (the same build deploy/lab-net/setup.sh installs):

    CADDY=/path/to/caddy node scripts/engineering/caddy-l4-check.mjs

  It turns deploy/lab-net/Caddyfile into a local copy (test names under
  nexora.test, Caddy's own local certificates, ports 9080/9443, our app and
  hello reader on spare ports), starts Caddy, the lab and the hello reader,
  and checks: the main site is served by Caddy and passes on what it
  negotiated (X-Nx-*); hello.lab reaches our hello reader unread, which reads
  the hello and finishes the handshake itself; a probe name answers only
  /lab/net/ping; plain HTTP is still served.
*/
import { execFileSync, spawn } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import https from 'node:https'
import http from 'node:http'
import tls from 'node:tls'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const require = createRequire(import.meta.url)
const express = require(join(ROOT, 'node_modules/express'))
const { createLabNet } = require(join(ROOT, 'src/engineering/lab-net.js'))
const { createHelloServer } = require(join(ROOT, 'src/engineering/tls-hello.js'))
const CADDY = process.env.CADDY || 'caddy'

/** The production Caddyfile, made local: every change is listed here. */
export function localCaddyfile(source, dir, ports) {
  let s = source.replaceAll('nexoraguru.in', 'nexora.test')
  s = s.replace('email admin@nexora.test', `local_certs\n\thttp_port ${ports.http}\n\thttps_port ${ports.https}\n\tstorage file_system ${dir}/store`)
  s = s.replaceAll('127.0.0.1:3000', `127.0.0.1:${ports.app}`).replaceAll('127.0.0.1:8444', `127.0.0.1:${ports.hello}`)
  s = s.replace('output file /var/log/caddy/api.log', `output file ${dir}/api.log`)
  s = s.replace(/tls \{\n\t\tissuer acme \{\n\t\t\tdisable_tlsalpn_challenge\n\t\t\}\n\t\}/, 'tls internal')
  s = s.replace(/tls \{\n\t\tdns cloudflare \{env\.CF_API_TOKEN\}\n\t\}/, 'tls internal')
  if (s.includes('dns cloudflare') || s.includes('issuer acme')) throw new Error('the Caddyfile changed shape: update localCaddyfile()')
  return s
}

/** One GET to 127.0.0.1 as if to `host`, over TLS (SNI = host), accepting the local certificates. */
function get(port, host, path, { h1 = true, headers = {} } = {}) {
  return new Promise((resolve, reject) => {
    const req = https.request({ host: '127.0.0.1', port, servername: host, path, headers: { host, ...headers }, rejectUnauthorized: false, ALPNProtocols: h1 ? ['http/1.1'] : undefined, agent: false }, (res) => {
      let body = ''
      res.on('data', (d) => (body += d))
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body, cert: res.socket.getPeerCertificate?.() }))
    })
    req.on('error', reject)
    req.end()
  })
}

const issuerOf = (port, host) =>
  new Promise((resolve, reject) => {
    const s = tls.connect({ host: '127.0.0.1', port, servername: host, rejectUnauthorized: false }, () => {
      resolve(s.getPeerCertificate().issuer.CN)
      s.end()
    })
    s.on('error', reject)
  })

export async function runCaddyCheck({ log = console.log } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'eng-caddy-'))
  const ports = { http: 9080, https: 9443, app: 3171, hello: 8471 }
  const problems = []
  const fail = (what) => problems.push(what)
  writeFileSync(join(dir, 'Caddyfile'), localCaddyfile(readFileSync(join(ROOT, 'deploy/lab-net/Caddyfile'), 'utf8'), dir, ports))
  execFileSync('openssl', ['req', '-x509', '-newkey', 'ec', '-pkeyopt', 'ec_paramgen_curve:prime256v1', '-nodes', '-days', '1', '-subj', '/CN=nexora hello reader', '-keyout', join(dir, 'k.pem'), '-out', join(dir, 'c.pem')], { stdio: 'ignore' })
  const app = express()
  app.use('/lab/net', createLabNet({ prod: true, helloUrl: 'https://hello.lab.nexora.test/', fresh: true }))
  app.get('/api/health', (req, res) => res.json({ ok: true }))
  const appServer = await new Promise((r) => {
    const s = app.listen(ports.app, '127.0.0.1', () => r(s))
  })
  const hello = createHelloServer({ certFile: join(dir, 'c.pem'), keyFile: join(dir, 'k.pem'), origins: ['https://nexoraguru.in'] })
  await new Promise((r) => hello.listen(ports.hello, '127.0.0.1', r))
  execFileSync(CADDY, ['validate', '--config', join(dir, 'Caddyfile'), '--adapter', 'caddyfile'], { stdio: 'ignore' })
  const caddy = spawn(CADDY, ['run', '--config', join(dir, 'Caddyfile'), '--adapter', 'caddyfile'], { stdio: 'ignore' })
  try {
    // wait for Caddy to serve
    for (let i = 0; i < 60; i++) {
      try {
        await get(ports.https, 'nexora.test', '/api/health')
        break
      } catch {
        await new Promise((r) => setTimeout(r, 250))
      }
    }
    const panel = await get(ports.https, 'nexora.test', '/lab/net/panel')
    const p = JSON.parse(panel.body)
    if (p.connection.tlsVersion !== 'tls1.3') fail(`the main site's panel did not get Caddy's TLS version: ${JSON.stringify(p.connection)}`)
    if (p.connection.httpVersion !== 'HTTP/1.1' || p.connection.alpn !== 'http/1.1') fail(`HTTP version or ALPN not passed on: ${JSON.stringify(p.connection)}`)
    if (p.connection.serverName !== 'nexora.test') fail('the server name was not passed on')
    log(`main site   ${panel.status}, Caddy reports ${p.connection.tlsVersion} ${p.connection.cipher} ${p.connection.alpn}`)
    if (!/Caddy Local Authority/.test(await issuerOf(ports.https, 'nexora.test'))) fail('the main site is not served with Caddy’s certificate')

    const h = await get(ports.https, 'hello.lab.nexora.test', '/', { headers: { origin: 'https://nexoraguru.in' } })
    const hb = JSON.parse(h.body)
    if (hb.hello?.serverName !== 'hello.lab.nexora.test') fail(`hello.lab did not reach the hello reader: ${h.status} ${h.body.slice(0, 120)}`)
    if (h.headers['access-control-allow-origin'] !== 'https://nexoraguru.in') fail('hello.lab answer lacks CORS for the site')
    if ((await issuerOf(ports.https, 'hello.lab.nexora.test')) !== 'nexora hello reader') fail('hello.lab was not passed through unread (Caddy answered the handshake)')
    log(`hello.lab   ${h.status}, read ${hb.summary?.bytes} bytes of hello, negotiated ${hb.negotiated?.tlsVersion} by the reader itself`)

    const ping = await get(ports.https, 'abcd1234abcd1234.probe.nexora.test', '/lab/net/ping')
    const other = await get(ports.https, 'abcd1234abcd1234.probe.nexora.test', '/api/health')
    if (ping.status !== 200 || ping.headers['timing-allow-origin'] !== '*') fail(`probe ping answered ${ping.status}`)
    if (other.status !== 404) fail(`a probe name served ${other.status} for another path`)
    log(`probe name  ping ${ping.status}, other paths ${other.status}`)

    const plain = await new Promise((resolve, reject) => http.get({ host: '127.0.0.1', port: ports.http, path: '/', headers: { host: 'nexora.test' } }, (r) => (r.resume(), resolve(r.statusCode))).on('error', reject))
    if (plain !== 308) fail(`plain HTTP answered ${plain}, not a redirect`)
    log(`plain HTTP  ${plain}`)
  } finally {
    caddy.kill()
    appServer.close()
    hello.close()
    rmSync(dir, { recursive: true, force: true })
  }
  return problems
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  try {
    const problems = await runCaddyCheck()
    for (const p of problems) console.log(`PROBLEM ${p}`)
    console.log(problems.length ? `${problems.length} problem(s).` : 'Caddy with the live probes: OK.')
    process.exit(problems.length ? 1 : 0)
  } catch (e) {
    console.error(e.message)
    process.exit(1)
  }
}

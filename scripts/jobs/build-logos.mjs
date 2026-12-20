#!/usr/bin/env node
/*
  Jobs: company logos kept in the repository, so most companies show a sharp,
  full-colour logo from the first page view, with no request to anyone.

    node scripts/jobs/build-logos.mjs

  Two open sources, matched exactly (a wrong logo is worse than none):
  1. svgl (https://svgl.app, MIT; pheralb/svgl at a pinned commit): full-colour
     SVG logos of tech companies, each listed with the company's website. A
     company matches only when that website's domain is the company's domain.
     The light-background version is kept (our logo tile is white in both
     modes). Saved to content/jobs/logos/<domain>.svg after the same safety
     check the server uses (no script, handlers, outside links or entities).
  1b. SVG Logos (https://github.com/gilbarbara/logos, CC0-1.0, at a pinned
     commit): full-colour logos, each listed with the company's website,
     matched the same way as svgl, for companies svgl does not have. The
     square "-icon" version is kept when there is one (it fills the tile).
  2. Simple Icons (CC0-1.0, the simple-icons npm package): one-colour brand
     marks, matched by the company's exact name or domain name, checked by hand
     where Simple Icons' source is not the company's own site
     (content/jobs/brand-icons-overrides.json). Saved to
     content/jobs/brand-icons.json, keyed by domain.
  Companies come from content/jobs/companies.json, content/jobs/candidates.txt
  (companies the live server may add) and content/jobs/notice-bodies.json.
  Logos are trademarks of their owners, shown only to name the company.
*/
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const root = path.join(path.dirname(new URL(import.meta.url).pathname), '../..')
const { safeSvg } = require(path.join(root, 'src/jobs/logo.js'))
const SVGL_SHA = '69f2cee92685f6e933ac7b1d9c9ba81c56568ca2'
const SVGL = `https://raw.githubusercontent.com/pheralb/svgl/${SVGL_SHA}`
const OUT = path.join(root, 'content/jobs/logos')
const SVGLOGOS_SHA = '875d71c5a8e4aa90a33f8b3ea15b8945de9cc183'
const SVGLOGOS = `https://raw.githubusercontent.com/gilbarbara/logos/${SVGLOGOS_SHA}`

/* ── The companies ─────────────────────────────────────────────────────── */
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8')
const companies = new Map() // domain → name
for (const c of JSON.parse(read('content/jobs/companies.json')).companies) if (c.domain) companies.set(c.domain.toLowerCase(), c.name)
for (const l of read('content/jobs/candidates.txt').split('\n')) {
  if (!l.trim() || l.startsWith('#')) continue
  const [name, domain] = l.split('|').map((s) => (s || '').trim())
  if (domain && !companies.has(domain.toLowerCase())) companies.set(domain.toLowerCase(), name)
}
for (const b of JSON.parse(read('content/jobs/notice-bodies.json')).bodies) companies.set(b.domain, b.name)

const hostRoot = (url) => {
  try {
    return new URL(url).hostname.toLowerCase().replace(/^www\./, '')
  } catch {
    return ''
  }
}

/* ── 1. svgl, full colour ──────────────────────────────────────────────── */
async function svgl() {
  const index = await (await fetch(`${SVGL}/src/data/svgs.ts`)).text()
  const entries = []
  for (const block of index.split(/\n  \{\n/).slice(1)) {
    const title = /title:\s*"([^"]+)"/.exec(block)?.[1]
    const url = /\n    url:\s*"([^"]+)"/.exec(block)?.[1]
    const plain = /\n    route:\s*"([^"]+)"/.exec(block)?.[1]
    const light = /\n    route:\s*\{\s*light:\s*"([^"]+)"/.exec(block)?.[1]
    if (title && url && (plain || light)) entries.push({ title, domain: hostRoot(url), route: light || plain })
  }
  fs.mkdirSync(OUT, { recursive: true })
  // One logo per domain: the entry named like the company (svgl lists products
  // too, such as "GitHub Copilot" on github.com, which must not stand for GitHub).
  const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '')
  const pick = new Map()
  for (const e of entries) {
    const name = companies.get(e.domain)
    if (!name) continue
    const exact = norm(e.title) === norm(name) || norm(e.title) === norm(e.domain.split('.')[0])
    const close = norm(name).startsWith(norm(e.title)) || norm(e.title).startsWith(norm(name))
    if (!exact && !close) continue
    const have = pick.get(e.domain)
    if (!have || (exact && !have.exact)) pick.set(e.domain, { ...e, exact })
  }
  const got = {}
  for (const e of pick.values()) {
    const res = await fetch(`${SVGL}/static${e.route}`)
    if (!res.ok) continue
    const buf = Buffer.from(await res.arrayBuffer())
    if (buf.length > 80 * 1024 || !/^\s*(<\?xml[^>]*>\s*)?<svg\b/i.test(buf.toString('utf8')) || !safeSvg(buf)) continue
    fs.writeFileSync(path.join(OUT, `${e.domain}.svg`), buf)
    got[e.domain] = { title: e.title, source: 'svgl' }
  }
  return { entries: entries.length, got }
}

/* ── 1b. SVG Logos, full colour, for companies svgl lacks ──────────────── */
// Checked by hand: entries whose logo is a product's, not the company's.
const SVGLOGOS_SKIP = new Set([
  'elastic.co', // the Elasticsearch product mark, not Elastic's company logo
])
async function svgLogos(have) {
  const list = await (await fetch(`${SVGLOGOS}/logos.json`)).json()
  const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '')
  const pick = new Map()
  for (const e of list) {
    const domain = hostRoot(e.url || '')
    const name = companies.get(domain)
    if (!name || have[domain] || SVGLOGOS_SKIP.has(domain) || !Array.isArray(e.files) || !e.files.length) continue
    const exact = norm(e.name) === norm(name) || norm(e.name) === norm(domain.split('.')[0])
    const close = norm(name).startsWith(norm(e.name)) || norm(e.name).startsWith(norm(name))
    if (!exact && !close) continue
    const file = e.files.find((f) => /-icon\.svg$/.test(f)) || e.files[0]
    const prev = pick.get(domain)
    if (!prev || (exact && !prev.exact)) pick.set(domain, { title: e.name, file, exact })
  }
  const got = {}
  for (const [domain, e] of pick) {
    const res = await fetch(`${SVGLOGOS}/logos/${e.file}`)
    if (!res.ok) continue
    const buf = Buffer.from(await res.arrayBuffer())
    if (buf.length > 80 * 1024 || !/^\s*(<\?xml[^>]*>\s*)?<svg\b/i.test(buf.toString('utf8')) || !safeSvg(buf)) continue
    fs.writeFileSync(path.join(OUT, `${domain}.svg`), buf)
    got[domain] = { title: e.title, source: 'svg-logos' }
  }
  return got
}

/* ── 2. Simple Icons, one colour ───────────────────────────────────────── */
function simpleIcons() {
  const si = require('simple-icons')
  const bySlug = new Map(Object.values(si).filter((x) => x && x.slug).map((x) => [x.slug, x]))
  const MAP = { '+': 'plus', '.': 'dot', '&': 'and', đ: 'd', ħ: 'h', ı: 'i', ĸ: 'k', ŀ: 'l', ł: 'l', ß: 'ss', ŧ: 't' }
  const toSlug = (t) => t.toLowerCase().replace(/[+.&đħıĸŀłßŧ]/g, (c) => MAP[c]).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '')
  const ov = JSON.parse(read('content/jobs/brand-icons-overrides.json')).map || {}
  const out = {}
  // Hand checks are written by company id or by domain.
  const idOf = (name) => name.toLowerCase().replace(/\(.*?\)/g, '').replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  for (const [domain, name] of companies) {
    const forced = ov[domain] ?? ov[idOf(name)]
    if (forced === false) continue
    const tries = forced ? [forced] : [toSlug(name), toSlug(domain.split('.')[0])]
    const icon = tries.map((s) => bySlug.get(s)).find(Boolean)
    if (!icon) continue
    if (!forced && toSlug(icon.title) !== toSlug(name) && toSlug(name).indexOf(icon.slug) !== 0) continue
    out[domain] = { title: icon.title, slug: icon.slug, hex: icon.hex, path: icon.path }
  }
  return out
}

const { entries, got: fromSvgl } = await svgl()
const got = { ...fromSvgl, ...(await svgLogos(fromSvgl)) }
const marks = simpleIcons()
fs.writeFileSync(
  path.join(root, 'content/jobs/brand-icons.json'),
  `${JSON.stringify({ _about: 'Built by scripts/jobs/build-logos.mjs from Simple Icons (CC0-1.0), keyed by company domain. Trademarks of their owners; used only to name the company.', version: JSON.parse(read('node_modules/simple-icons/package.json')).version, icons: marks }, null, 1)}\n`,
)
fs.writeFileSync(
  path.join(OUT, '_index.json'),
  `${JSON.stringify({ _about: `Full-colour logos from svgl (MIT, https://github.com/pheralb/svgl at ${SVGL_SHA}) and SVG Logos (CC0-1.0, https://github.com/gilbarbara/logos at ${SVGLOGOS_SHA}), matched by the company's own domain. Built by scripts/jobs/build-logos.mjs. Trademarks of their owners; used only to name the company.`, logos: got }, null, 1)}\n`,
)
const covered = new Set([...Object.keys(got), ...Object.keys(marks)])
console.log(`companies ${companies.size} · svgl ${Object.keys(fromSvgl).length} of ${entries} · SVG Logos ${Object.keys(got).length - Object.keys(fromSvgl).length} · Simple Icons ${Object.keys(marks).length} · covered ${covered.size}`)

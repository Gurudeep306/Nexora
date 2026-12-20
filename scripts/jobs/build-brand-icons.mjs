#!/usr/bin/env node
/*
  Jobs: brand marks for companies, from Simple Icons (CC0-1.0, simpleicons.org).

    node scripts/jobs/build-brand-icons.mjs

  Writes content/jobs/brand-icons.json: { <company id>: { title, slug, hex, path } }
  for every company in content/jobs/companies.json whose name or domain is an
  exact Simple Icons slug (no fuzzy matching: a wrong logo is worse than
  none). content/jobs/brand-icons-overrides.json maps a company to another
  slug by hand, or to false to never use one. src/jobs/logo.js serves these
  when the company's own site has no sharp icon. Simple Icons are trademarks
  of their owners, shown here only to name the company (their disclaimer).
*/
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const root = path.join(path.dirname(new URL(import.meta.url).pathname), '../..')
const si = require('simple-icons')
const bySlug = new Map(Object.values(si).filter((x) => x && x.slug).map((x) => [x.slug, x]))

// Simple Icons' own titleToSlug rules (simple-icons/sdk), kept here to avoid a second package.
const TITLE_TO_SLUG = { '+': 'plus', '.': 'dot', '&': 'and', đ: 'd', ħ: 'h', ı: 'i', ĸ: 'k', ŀ: 'l', ł: 'l', ß: 'ss', ŧ: 't' }
const toSlug = (title) =>
  title
    .toLowerCase()
    .replace(/[+.&đħıĸŀłßŧ]/g, (c) => TITLE_TO_SLUG[c])
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '')

const companies = JSON.parse(fs.readFileSync(path.join(root, 'content/jobs/companies.json'), 'utf8')).companies
const overridesFile = path.join(root, 'content/jobs/brand-icons-overrides.json')
const overrides = fs.existsSync(overridesFile) ? JSON.parse(fs.readFileSync(overridesFile, 'utf8')).map || {} : {}

const out = {}
let hit = 0
for (const c of companies) {
  const forced = overrides[c.id]
  if (forced === false) continue
  const tries = forced ? [forced] : [toSlug(c.name), c.domain ? toSlug(c.domain.split('.')[0]) : null, toSlug(c.id)]
  const icon = tries.filter(Boolean).map((s) => bySlug.get(s)).find(Boolean)
  if (!icon) continue
  // A domain-only match must also agree with the name, so "acme.io" never borrows another Acme's mark.
  if (!forced && toSlug(icon.title) !== toSlug(c.name) && toSlug(c.name).indexOf(icon.slug) !== 0) continue
  out[c.id] = { title: icon.title, slug: icon.slug, hex: icon.hex, path: icon.path }
  hit++
}
const file = path.join(root, 'content/jobs/brand-icons.json')
fs.writeFileSync(
  file,
  `${JSON.stringify({ _about: 'Built by scripts/jobs/build-brand-icons.mjs from Simple Icons (CC0-1.0). Trademarks of their owners; used only to name the company.', version: JSON.parse(fs.readFileSync(path.join(root, 'node_modules/simple-icons/package.json'), 'utf8')).version, icons: out }, null, 1)}\n`,
)
console.log(`brand icons: ${hit} of ${companies.length} companies → ${path.relative(root, file)}`)

#!/usr/bin/env node
// Build content/jobs/companies.json from the live probe and the hand checks
// (docs/jobs/README.md §7.2).
//
//   node scripts/jobs/build-companies.mjs
//
// Only boards whose identity was confirmed enter the list (probe-result.json
// `confirmed`, minus `drop`, plus `add` in companies-overrides.json). Names
// that are the same company (`merge`) become one company with every board it
// has; the same board found under two names is kept once.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const probe = JSON.parse(fs.readFileSync(path.join(here, 'probe-result.json'), 'utf8'));
const over = JSON.parse(fs.readFileSync(path.join(root, 'content/jobs/companies-overrides.json'), 'utf8'));

const domains = new Map();
for (const l of fs.readFileSync(path.join(here, '../../content/jobs/candidates.txt'), 'utf8').split('\n')) {
  if (!l.trim() || l.startsWith('#')) continue;
  const [name, domain] = l.split('|').map((s) => (s || '').trim());
  domains.set(name, domain);
}

const idOf = (name) => name.toLowerCase().replace(/\(.*?\)/g, '').replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const dropped = new Set(over.drop.map((d) => `${d.name}|${d.system}|${d.slug}`));
const canon = (name) => over.merge[name] || name;

const companies = new Map(); // canonical name → company
const boardOwner = new Map(); // system:slug → company name
function company(name, domain) {
  const n = canon(name);
  if (!companies.has(n)) companies.set(n, { id: idOf(n), name: n, domain: domains.get(n) || domain || null, ats: [], india: 0, jobs: 0 });
  const c = companies.get(n);
  if (!c.domain && domain) c.domain = domain;
  return c;
}
function addBoard(name, domain, b) {
  const key = `${b.system}:${b.slug.toLowerCase()}`;
  const owner = boardOwner.get(key);
  if (owner && owner !== canon(name)) {
    throw new Error(`Board ${key} is claimed by ${owner} and ${canon(name)}: add a merge or a drop in companies-overrides.json`);
  }
  if (owner) return;
  boardOwner.set(key, canon(name));
  const c = company(name, domain);
  c.ats.push({ kind: b.system, slug: b.slug });
  c.india += b.india || 0;
  c.jobs += b.jobs || 0;
}

for (const [name, r] of Object.entries(probe)) {
  for (const b of r.found || []) {
    if (!b.confirmed || dropped.has(`${name}|${b.system}|${b.slug}`)) continue;
    addBoard(name, r.domain, b);
  }
}
for (const a of over.add) {
  const found = Object.values(probe).flatMap((r) => r.found || []).find((b) => b.system === a.system && b.slug === a.slug);
  addBoard(a.name, a.domain, { system: a.system, slug: a.slug, jobs: found?.jobs || 0, india: found?.india || 0 });
}

const list = [...companies.values()].map((c) => ({ id: c.id, name: c.name, domain: c.domain, ats: c.ats, seen: { jobs: c.jobs, india: c.india } }));
for (const e of over.extra) {
  const have = list.find((c) => c.id === idOf(e.name));
  if (have) {
    // A company already found on a job board gains its careers-site feed too.
    for (const a of e.ats) if (!have.ats.some((x) => JSON.stringify(x) === JSON.stringify(a))) have.ats.push(a);
    have.kind = have.kind || e.kind;
    have.domain = have.domain || e.domain;
    continue;
  }
  list.push({ id: idOf(e.name), name: e.name, domain: e.domain, kind: e.kind, ats: e.ats, ...(e.verify ? { verify: true } : {}) });
}
const ids = new Set();
for (const c of list) {
  if (ids.has(c.id)) throw new Error(`Two companies share the id ${c.id}`);
  ids.add(c.id);
}
list.sort((a, b) => a.name.localeCompare(b.name));

const out = {
  _about: 'Built by scripts/jobs/build-companies.mjs from scripts/jobs/probe-result.json and companies-overrides.json. Do not edit by hand.',
  built: new Date().toISOString().slice(0, 10),
  companies: list,
};
fs.writeFileSync(path.join(root, 'content/jobs/companies.json'), `${JSON.stringify(out, null, 1)}\n`);
console.log(`${list.length} companies, ${list.reduce((n, c) => n + c.ats.length, 0)} feeds, ${list.filter((c) => (c.seen?.india || 0) > 0).length} with Indian openings when probed`);

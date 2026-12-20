// Jobs: finding more companies' job feeds, gently, on the live server
// (docs/jobs/README.md §7.2).
//
// content/jobs/candidates.txt lists companies (name | domain | extra slugs).
// A few times an hour a handful of candidates not yet tried are checked against
// each job system's public feed (Greenhouse, Lever, Ashby, SmartRecruiters,
// Workable, Recruitee) with their likely slugs. A company joins the list only
// when its board CONFIRMS it is that company (the board names it, or its job
// pages name the company or its domain), the same rule as
// scripts/jobs/probe-ats.mjs. A board with jobs but no confirmation waits for
// staff; a candidate with no board is tried again after 30 days. So the list
// grows by itself toward every company that has a public feed, never by guess.
'use strict';

const fs = require('fs');
const path = require('path');
const { getJson } = require('./net');
const { run, get, all } = require('../db');
const { ensureJobsSchema } = require('./schema');

const FILE = path.join(__dirname, '../../content/jobs/candidates.txt');
const RETRY_MS = 30 * 86400e3;
const PER_TICK = 4;
const INDIA = /\b(india|bengaluru|bangalore|mumbai|pune|hyderabad|chennai|gurgaon|gurugram|noida|delhi|kolkata|ahmedabad|jaipur|kochi|coimbatore|indore|chandigarh|thiruvananthapuram|trivandrum|mysore|mysuru|vadodara|nagpur|bhubaneswar|lucknow|surat|visakhapatnam|goa)\b/i;

const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
const idOf = (name) => name.toLowerCase().replace(/\(.*?\)/g, '').replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);

/** Candidates from the file: [{ name, domain, slugs }]. */
function candidates(text = fs.readFileSync(FILE, 'utf8')) {
  return text
    .split('\n')
    .filter((l) => l.trim() && !l.startsWith('#'))
    .map((l) => {
      const [name, domain = '', extra] = l.split('|').map((s) => (s || '').trim());
      const base = name.toLowerCase();
      const slugs = new Set([
        base.replace(/[^a-z0-9]/g, ''),
        base.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
        domain.split('.')[0].replace(/[^a-z0-9-]/g, ''),
        ...(extra ? extra.split(',').map((s) => s.trim()).filter(Boolean) : []),
      ]);
      return { name, domain: domain.toLowerCase(), slugs: [...slugs].filter((s) => /^[a-z0-9-]{2,60}$/.test(s)) };
    })
    .filter((c) => c.name && /^[a-z0-9.-]+\.[a-z]{2,}$/.test(c.domain));
}

function mentions(text, c) {
  const t = String(text || '').toLowerCase();
  return t.includes(c.name.toLowerCase()) || t.includes(c.domain) || norm(t).includes(norm(c.name));
}
const sameName = (a, b) => !!a && !!b && (norm(a).includes(norm(b)) || norm(b).includes(norm(a)));
const quiet = async (url) => {
  try {
    return (await getJson(url, { timeoutMs: 20000, maxBytes: 8 * 1024 * 1024 })).data;
  } catch {
    return null;
  }
};

// Each system: (slug, candidate) → { jobs, india, confirmed } | null. Same checks as probe-ats.mjs.
const SYSTEMS = {
  async greenhouse(slug, c) {
    const d = await quiet(`https://boards-api.greenhouse.io/v1/boards/${slug}/jobs`);
    if (!d || !Array.isArray(d.jobs) || !d.jobs.length) return null;
    const seen = d.jobs[0]?.company_name || '';
    return { jobs: d.jobs.length, india: d.jobs.filter((j) => INDIA.test(j.location?.name || '')).length, confirmed: sameName(seen, c.name) || d.jobs.some((j) => String(j.absolute_url || '').includes(c.domain)) };
  },
  async lever(slug, c) {
    const d = await quiet(`https://api.lever.co/v0/postings/${slug}?mode=json&limit=50`);
    if (!Array.isArray(d) || !d.length) return null;
    const sample = d.slice(0, 15).map((j) => `${j.descriptionPlain || ''} ${j.additionalPlain || ''}`).join(' ');
    return { jobs: d.length, india: d.filter((j) => INDIA.test([j.categories?.location, j.country === 'IN' ? 'India' : ''].join(' '))).length, confirmed: mentions(sample, c) };
  },
  async ashby(slug, c) {
    const d = await quiet(`https://api.ashbyhq.com/posting-api/job-board/${slug}`);
    if (!d || !Array.isArray(d.jobs) || !d.jobs.length) return null;
    const sample = d.jobs.slice(0, 15).map((j) => j.descriptionPlain || '').join(' ');
    return { jobs: d.jobs.length, india: d.jobs.filter((j) => INDIA.test([j.location, j.address?.postalAddress?.addressCountry].join(' '))).length, confirmed: mentions(sample, c) };
  },
  async smartrecruiters(slug, c) {
    const d = await quiet(`https://api.smartrecruiters.com/v1/companies/${slug}/postings?limit=100`);
    if (!d || !Array.isArray(d.content) || !d.totalFound) return null;
    const seen = d.content[0]?.company?.name || '';
    return { jobs: d.totalFound, india: d.content.filter((j) => j.location?.country === 'in').length, confirmed: sameName(seen, c.name) };
  },
  async workable(slug, c) {
    const d = await quiet(`https://apply.workable.com/api/v1/widget/accounts/${slug}`);
    if (!d || !Array.isArray(d.jobs) || !d.jobs.length) return null;
    return { jobs: d.jobs.length, india: d.jobs.filter((j) => j.country === 'India').length, confirmed: sameName(d.name, c.name) };
  },
  async recruitee(slug, c) {
    const d = await quiet(`https://${slug}.recruitee.com/api/offers/`);
    if (!d || !Array.isArray(d.offers) || !d.offers.length) return null;
    const sample = d.offers.slice(0, 10).map((o) => `${o.company_name || ''} ${o.description || ''}`).join(' ');
    return { jobs: d.offers.length, india: d.offers.filter((o) => INDIA.test(`${o.city} ${o.country}`)).length, confirmed: mentions(sample, c) };
  },
};

/** Try one candidate against every system. → { found: [{ system, slug, jobs, india, confirmed }] } */
async function probe(c, systems = SYSTEMS) {
  const found = [];
  for (const [system, fn] of Object.entries(systems)) {
    for (const slug of c.slugs) {
      const r = await fn(slug, c);
      if (r && r.jobs > 0) {
        found.push({ system, slug, ...r });
        break;
      }
    }
  }
  return { found };
}

/** Add a confirmed company (or its new board) to the list; never takes a board another company has. */
async function adopt(c, boards) {
  const at = new Date().toISOString();
  const taken = new Set();
  for (const row of await all("SELECT id, ats FROM jobs_companies WHERE ats IS NOT NULL AND ats <> '[]'")) {
    for (const a of JSON.parse(row.ats || '[]')) taken.add(`${a.kind}:${String(a.slug).toLowerCase()}`);
  }
  const fresh = boards.filter((b) => !taken.has(`${b.system}:${b.slug.toLowerCase()}`));
  if (!fresh.length) return null;
  const id = idOf(c.name);
  const existing = await get('SELECT id, ats FROM jobs_companies WHERE id = ? OR domain = ?', [id, c.domain]);
  const ats = [...JSON.parse(existing?.ats || '[]'), ...fresh.map((b) => ({ kind: b.system, slug: b.slug }))];
  const india = boards.some((b) => b.india > 0) ? 1 : 0;
  if (existing) {
    await run('UPDATE jobs_companies SET ats = ?, ats_kind = ?, updated_at = ? WHERE id = ?', [JSON.stringify(ats), ats.map((a) => a.kind).join(','), at, existing.id]);
    return existing.id;
  }
  await run(
    `INSERT INTO jobs_companies (id, name, domain, ats_kind, ats, india, state, due_at, created_at, updated_at) VALUES (?,?,?,?,?,?,'live',?,?,?)`,
    [id, c.name, c.domain, ats.map((a) => a.kind).join(','), JSON.stringify(ats), india, at, at, at],
  );
  return id;
}

async function ensureTable() {
  await ensureJobsSchema();
  await run(`CREATE TABLE IF NOT EXISTS jobs_discover (
    name TEXT PRIMARY KEY,
    domain TEXT,
    tried_at TEXT,
    state TEXT,
    result TEXT,
    company_id TEXT
  )`);
}

/** One step: a few candidates not tried (or tried over 30 days ago with nothing found). */
async function step({ perTick = PER_TICK, list = candidates(), systems = SYSTEMS } = {}) {
  await ensureTable();
  const tried = new Map((await all('SELECT name, tried_at, state FROM jobs_discover')).map((r) => [r.name, r]));
  const known = new Set((await all('SELECT name FROM jobs_companies')).map((r) => norm(r.name)));
  const due = list.filter((c) => {
    if (known.has(norm(c.name)) && !tried.has(c.name)) return false; // already on the list from companies.json
    const t = tried.get(c.name);
    return !t || (t.state === 'none' && Date.now() - Date.parse(t.tried_at) > RETRY_MS);
  });
  const out = [];
  for (const c of due.slice(0, perTick)) {
    const { found } = await probe(c, systems);
    const ok = found.filter((f) => f.confirmed);
    const companyId = ok.length ? await adopt(c, ok) : null;
    // 'taken': its board already belongs to a company on the list (a duplicate name).
    const state = companyId ? 'added' : ok.length ? 'taken' : found.length ? 'unconfirmed' : 'none';
    await run(
      `INSERT INTO jobs_discover (name, domain, tried_at, state, result, company_id) VALUES (?,?,?,?,?,?)
       ON CONFLICT(name) DO UPDATE SET tried_at = excluded.tried_at, state = excluded.state, result = excluded.result, company_id = excluded.company_id`,
      [c.name, c.domain, new Date().toISOString(), state, JSON.stringify(found), companyId],
    );
    out.push({ name: c.name, state, companyId });
  }
  return { tried: out, left: Math.max(0, due.length - out.length) };
}

let last = 0;
/** Called from the fetcher's tick: one step every 10 minutes (about 24 companies an hour). */
async function maybeStep() {
  if (Date.now() - last < 10 * 60e3) return null;
  last = Date.now();
  return step();
}

module.exports = { candidates, probe, step, maybeStep, adopt, SYSTEMS };

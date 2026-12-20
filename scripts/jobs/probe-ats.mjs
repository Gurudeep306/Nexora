#!/usr/bin/env node
// Find each candidate company's public job board (docs/jobs/README.md §7.2).
//
//   node scripts/jobs/probe-ats.mjs [--only name] [--out file]
//
// Reads content/jobs/candidates.txt, tries each job system's public feed with
// the likely slugs, and writes what it found to scripts/jobs/probe-result.json:
// the system, the slug, how many jobs, how many in India, and whether the
// board's own data confirms it is that company (Greenhouse names the company;
// the others are confirmed when the job pages or descriptions name the company
// or its domain). Polite: 4 requests at a time, a pause between companies.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const only = opt('--only');
const out = opt('--out') || path.join(here, 'probe-result.json');

const UA = 'NexoraGuruBot/1.0 (+https://nexoraguru.in/bot)';
const INDIA = /\b(india|bengaluru|bangalore|mumbai|pune|hyderabad|chennai|gurgaon|gurugram|noida|delhi|kolkata|ahmedabad|jaipur|kochi|coimbatore|indore|chandigarh|thiruvananthapuram|trivandrum|mysore|mysuru|vadodara|nagpur|bhubaneswar|lucknow|surat|visakhapatnam|goa)\b/i;

const lines = fs.readFileSync(path.join(here, '../../content/jobs/candidates.txt'), 'utf8').split('\n')
  .filter((l) => l.trim() && !l.startsWith('#'))
  .map((l) => {
    const [name, domain, extra] = l.split('|').map((s) => (s || '').trim());
    const base = name.toLowerCase();
    const slugs = new Set([
      base.replace(/[^a-z0-9]/g, ''),
      base.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
      domain.split('.')[0].replace(/[^a-z0-9-]/g, ''),
      ...(extra ? extra.split(',').map((s) => s.trim()).filter(Boolean) : []),
    ]);
    return { name, domain, slugs: [...slugs].filter(Boolean) };
  })
  .filter((c) => !only || c.name.toLowerCase() === only.toLowerCase());

async function getJson(url, init = {}) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 25000);
  try {
    const r = await fetch(url, { ...init, headers: { 'user-agent': UA, accept: 'application/json', ...(init.headers || {}) }, signal: ctl.signal });
    if (!r.ok) return null;
    return await r.json();
  } catch { return null; } finally { clearTimeout(t); }
}

const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
function mentions(text, c) {
  const t = String(text || '').toLowerCase();
  const n = c.name.toLowerCase();
  return t.includes(n) || t.includes(c.domain.toLowerCase()) || norm(t).includes(norm(n));
}

const SYSTEMS = {
  async greenhouse(slug, c) {
    const d = await getJson(`https://boards-api.greenhouse.io/v1/boards/${slug}/jobs`);
    if (!d || !Array.isArray(d.jobs)) return null;
    const company = d.jobs[0]?.company_name || '';
    const india = d.jobs.filter((j) => INDIA.test(j.location?.name || '')).length;
    const confirmed = !d.jobs.length ? false : norm(company).includes(norm(c.name)) || norm(c.name).includes(norm(company)) || d.jobs.some((j) => String(j.absolute_url || '').includes(c.domain));
    return { jobs: d.jobs.length, india, confirmed, seenName: company };
  },
  async lever(slug, c) {
    const d = await getJson(`https://api.lever.co/v0/postings/${slug}?mode=json`);
    if (!Array.isArray(d)) return null;
    const india = d.filter((j) => INDIA.test([j.categories?.location, ...(j.categories?.allLocations || []), j.country === 'IN' ? 'India' : ''].join(' '))).length;
    const sample = d.slice(0, 15).map((j) => `${j.descriptionPlain || ''} ${j.additionalPlain || ''}`).join(' ');
    return { jobs: d.length, india, confirmed: d.length > 0 && mentions(sample, c) };
  },
  async ashby(slug, c) {
    const d = await getJson(`https://api.ashbyhq.com/posting-api/job-board/${slug}`);
    if (!d || !Array.isArray(d.jobs)) return null;
    const india = d.jobs.filter((j) => INDIA.test([j.location, ...(j.secondaryLocations || []).map((s) => s.location), j.address?.postalAddress?.addressCountry].join(' '))).length;
    const sample = d.jobs.slice(0, 15).map((j) => j.descriptionPlain || '').join(' ');
    return { jobs: d.jobs.length, india, confirmed: d.jobs.length > 0 && mentions(sample, c) };
  },
  async smartrecruiters(slug, c) {
    const d = await getJson(`https://api.smartrecruiters.com/v1/companies/${slug}/postings?limit=100`);
    if (!d || !Array.isArray(d.content) || !d.totalFound) return null;
    const india = d.content.filter((j) => j.location?.country === 'in' || INDIA.test(j.location?.city || '')).length;
    const seen = d.content[0]?.company?.name || '';
    return { jobs: d.totalFound, india, confirmed: norm(seen).includes(norm(c.name)) || norm(c.name).includes(norm(seen)), seenName: seen };
  },
  async workable(slug, c) {
    const d = await getJson(`https://apply.workable.com/api/v1/widget/accounts/${slug}`);
    if (!d || !Array.isArray(d.jobs)) return null;
    const india = d.jobs.filter((j) => j.country === 'India' || INDIA.test(`${j.city} ${j.country}`)).length;
    const seen = d.name || '';
    return { jobs: d.jobs.length, india, confirmed: d.jobs.length > 0 && (norm(seen).includes(norm(c.name)) || norm(c.name).includes(norm(seen))), seenName: seen };
  },
};

const results = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, 'utf8')) : {};
let i = 0;
async function worker() {
  while (i < lines.length) {
    const c = lines[i++];
    if (results[c.name] && !only) continue;
    const found = [];
    for (const [sys, fn] of Object.entries(SYSTEMS)) {
      for (const slug of c.slugs) {
        const r = await fn(slug, c);
        if (r && r.jobs > 0) { found.push({ system: sys, slug, ...r }); break; }
      }
    }
    results[c.name] = { domain: c.domain, found, at: new Date().toISOString() };
    const best = found.find((f) => f.confirmed);
    console.log(`${c.name}: ${found.map((f) => `${f.system}/${f.slug} ${f.jobs} (${f.india} India)${f.confirmed ? ' ✓' : ' ?'}`).join(', ') || '—'}${best ? '' : ''}`);
    fs.writeFileSync(out, JSON.stringify(results, null, 1));
    await new Promise((r) => setTimeout(r, 150));
  }
}
await Promise.all([worker(), worker(), worker(), worker()]);
console.log('done', Object.keys(results).length);

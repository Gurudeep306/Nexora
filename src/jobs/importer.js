// Jobs: importing links (owner's ask, 2026-12-21: "I will share links in a
// PDF or a sheet and it will update the list of jobs").
//
// Staff paste links, or upload a CSV, Excel, PDF or text file (the page reads
// the links out of it in the browser), or ask the Telegram assistant. Each
// link is read from the company's own job pages only (docs/jobs/README.md
// §5.8: nothing guessed, every fact sourced):
//
//   - a job system's board or one of its jobs (Greenhouse, Lever, Ashby,
//     SmartRecruiters, Workable, Recruitee, Workday): the company's whole
//     board joins the fetcher (checked to exist first) and is read now;
//   - any other job page that publishes schema.org JobPosting (the data
//     careers sites give search engines; robots.txt respected): the page
//     joins its company as a "careers site" source and is read now;
//   - a careers page that links to a job system: that board is used.
//
// Every opening then goes through the same pipeline as the fetcher: technical
// roles only, the description cleaned, experience and pay read only where
// stated, the logo fetched ahead of time. Companies added this way are also
// kept in core (jobs_imported), so a rebuilt jobs file gets them back.
'use strict';

const { run, get, all } = require('../db');
const { getJson, getText, robotsAllows, checkUrl } = require('./net');
const { ensureJobsSchema } = require('./schema');
const C = require('./sources/careers');

const MAX_LINKS = 200;
const idOf = (name) => String(name || '').toLowerCase().replace(/\(.*?\)/g, '').replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
const title = (slug) => String(slug).replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

/* ── Reading the links out of text ──────────────────────────────────────── */

/** Every http(s) link in a piece of text (a sheet's cells, a PDF's text…), cleaned and without repeats. */
function linksIn(text) {
  const out = new Set();
  for (const m of String(text || '').matchAll(/https?:\/\/[^\s"'<>()[\]{}|\\^`]+/gi)) {
    const u = m[0].replace(/[.,;:!?)\]]+$/, '');
    try {
      const x = new URL(u);
      x.hash = '';
      out.add(x.toString());
    } catch { /* not a link */ }
  }
  return [...out];
}

/* ── What a link is ─────────────────────────────────────────────────────── */

/**
 * → { kind, slug } for a job system's board (and `job` when the link names one
 * posting), { kind: 'workday', host, tenant, site }, or { kind: 'page' }.
 */
function classify(raw) {
  let u;
  try { u = new URL(raw); } catch { return null; }
  if (!/^https?:$/.test(u.protocol)) return null;
  const host = u.hostname.toLowerCase();
  const seg = u.pathname.split('/').filter(Boolean);
  const slugOk = (s) => /^[A-Za-z0-9][A-Za-z0-9_.-]{0,79}$/.test(s || '');
  if (/(^|\.)greenhouse\.io$/.test(host)) {
    const q = u.searchParams.get('for');
    if (q && slugOk(q)) return { kind: 'greenhouse', slug: q.toLowerCase(), job: u.searchParams.get('token') || null };
    if (seg[0] === 'v1' && seg[1] === 'boards' && slugOk(seg[2])) return { kind: 'greenhouse', slug: seg[2].toLowerCase(), job: null };
    if (slugOk(seg[0]) && !['embed', 'v1'].includes(seg[0])) return { kind: 'greenhouse', slug: seg[0].toLowerCase(), job: seg[1] === 'jobs' ? seg[2] || null : null };
  }
  if (host === 'jobs.lever.co' || host === 'jobs.eu.lever.co') if (slugOk(seg[0])) return { kind: 'lever', slug: seg[0].toLowerCase(), job: seg[1] || null };
  if (host === 'jobs.ashbyhq.com' && slugOk(seg[0])) return { kind: 'ashby', slug: decodeURIComponent(seg[0]).toLowerCase(), job: seg[1] || null };
  if ((host === 'jobs.smartrecruiters.com' || host === 'careers.smartrecruiters.com') && slugOk(seg[0])) return { kind: 'smartrecruiters', slug: seg[0], job: seg[1] || null };
  if (host === 'apply.workable.com' && slugOk(seg[0]) && seg[0] !== 'api') return { kind: 'workable', slug: seg[0].toLowerCase(), job: seg[1] === 'j' ? seg[2] || null : null };
  const rc = host.match(/^([a-z0-9-]+)\.recruitee\.com$/);
  if (rc && rc[1] !== 'www') return { kind: 'recruitee', slug: rc[1], job: seg[0] === 'o' ? seg[1] || null : null };
  const wd = host.match(/^([a-z0-9-]+)\.(wd\d+)\.myworkdayjobs\.com$/);
  if (wd) {
    const s = seg.filter((x) => !/^[a-z]{2}-[A-Z]{2}$/.test(x));
    if (s[0] && slugOk(s[0])) return { kind: 'workday', host, tenant: wd[1], site: s[0], job: s.includes('job') ? s.at(-1) : null };
  }
  if (/^wd\d+\.myworkdaysite\.com$/.test(host)) {
    const s = seg.filter((x) => !/^[a-z]{2}-[A-Z]{2}$/.test(x));
    if (s[0] === 'recruiting' && slugOk(s[1]) && slugOk(s[2])) return { kind: 'workday', host, tenant: s[1], site: s[2], job: s.includes('job') ? s.at(-1) : null };
  }
  if (/(^|\.)oraclecloud\.com$/.test(host) && seg.includes('sites')) {
    const site = seg[seg.indexOf('sites') + 1];
    if (slugOk(site)) return { kind: 'oracle', host, site, job: seg.includes('job') ? seg[seg.indexOf('job') + 1] || null : null };
  }
  return { kind: 'page' };
}

/* ── Checking a board and naming its company ────────────────────────────── */

// null: the job system answered that there is no such board (404, 4xx).
// A network failure or a 5xx is thrown, so it is never reported as "no board".
const quiet = async (url) => {
  try {
    return (await getJson(url, { timeoutMs: 20000, maxBytes: 8 * 1024 * 1024 })).data;
  } catch (e) {
    if (e.status && e.status >= 400 && e.status < 500) return null;
    throw Object.assign(new Error('The job system could not be reached just now. Try this link again in a minute.'), { retry: true });
  }
};

/** Does the board exist, with jobs? → { jobs, name } or null. */
async function checkBoard(c) {
  if (c.kind === 'greenhouse') {
    const [b, j] = await Promise.all([quiet(`https://boards-api.greenhouse.io/v1/boards/${c.slug}`), quiet(`https://boards-api.greenhouse.io/v1/boards/${c.slug}/jobs`)]);
    if (!j || !Array.isArray(j.jobs)) return null;
    // Its website, only from evidence: the job links some companies host on their own domain.
    const hosts = j.jobs.map((x) => { try { return new URL(x.absolute_url).hostname.replace(/^(www|careers|jobs)\./, ''); } catch { return ''; } }).filter((h) => h && !/greenhouse\.io$/.test(h));
    const top = hosts.sort((a, b2) => hosts.filter((h) => h === b2).length - hosts.filter((h) => h === a).length)[0] || null;
    return { jobs: j.jobs.length, name: b?.name || j.jobs[0]?.company_name || title(c.slug), domain: top && hosts.filter((h) => h === top).length >= Math.min(3, j.jobs.length) ? top : null };
  }
  if (c.kind === 'lever') {
    const d = await quiet(`https://api.lever.co/v0/postings/${c.slug}?mode=json&limit=5`);
    return Array.isArray(d) ? { jobs: d.length, name: title(c.slug) } : null;
  }
  if (c.kind === 'ashby') {
    const d = await quiet(`https://api.ashbyhq.com/posting-api/job-board/${encodeURIComponent(c.slug)}`);
    return d && Array.isArray(d.jobs) ? { jobs: d.jobs.length, name: title(c.slug) } : null;
  }
  if (c.kind === 'smartrecruiters') {
    const d = await quiet(`https://api.smartrecruiters.com/v1/companies/${c.slug}/postings?limit=1`);
    return d && Array.isArray(d.content) ? { jobs: d.totalFound || 0, name: d.content[0]?.company?.name || title(c.slug) } : null;
  }
  if (c.kind === 'workable') {
    const d = await quiet(`https://apply.workable.com/api/v1/widget/accounts/${c.slug}`);
    return d && Array.isArray(d.jobs) ? { jobs: d.jobs.length, name: d.name || title(c.slug) } : null;
  }
  if (c.kind === 'recruitee') {
    const d = await quiet(`https://${c.slug}.recruitee.com/api/offers/`);
    return d && Array.isArray(d.offers) ? { jobs: d.offers.length, name: d.offers[0]?.company_name || title(c.slug) } : null;
  }
  if (c.kind === 'workday') {
    // Workday answers only a real careers site; the first read tells.
    return { jobs: null, name: title(c.tenant) };
  }
  if (c.kind === 'oracle') return { jobs: null, name: title(/^CX/.test(c.site) ? c.host.split('.')[0] : c.site) };
  return null;
}

const atsKey = (a) => (a.kind === 'oracle' ? `oracle:${a.host}:${a.site}`.toLowerCase() : a.kind === 'workday' ? `workday:${a.host}:${a.site}`.toLowerCase() : `${a.kind}:${String(a.slug || '').toLowerCase()}`);

/** The company that already reads this board, if any. */
async function companyWithBoard(c) {
  const key = atsKey(c);
  for (const row of await all("SELECT id, name, state, ats FROM jobs_companies WHERE ats IS NOT NULL AND ats <> '[]'")) {
    let list = [];
    try { list = JSON.parse(row.ats || '[]'); } catch { /* ignore */ }
    if ((Array.isArray(list) ? list : [list]).some((a) => atsKey(a) === key)) return row;
  }
  return null;
}

/* ── Keeping imported companies (core) ──────────────────────────────────── */

async function ensureTables() {
  await ensureJobsSchema();
  await run(`CREATE TABLE IF NOT EXISTS jobs_imported (
    company_id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    domain TEXT,
    ats TEXT NOT NULL,
    by_user TEXT,
    at TEXT NOT NULL
  )`);
}

async function keep(row, by) {
  await run(
    `INSERT INTO jobs_imported (company_id, name, domain, ats, by_user, at) VALUES (?,?,?,?,?,?)
     ON CONFLICT(company_id) DO UPDATE SET ats = excluded.ats, name = excluded.name, domain = COALESCE(excluded.domain, jobs_imported.domain)`,
    [row.id, row.name, row.domain || null, row.ats, by || null, new Date().toISOString()],
  );
}

/** After the jobs file is rebuilt: put imported companies back (src/jobs/run.js start). */
async function restoreImported() {
  await ensureTables();
  let n = 0;
  for (const r of await all('SELECT * FROM jobs_imported')) {
    const have = await get('SELECT id FROM jobs_companies WHERE id = ?', [r.company_id]);
    if (have) continue;
    await insertCompany({ id: r.company_id, name: r.name, domain: r.domain, ats: JSON.parse(r.ats) });
    n++;
  }
  return n;
}

async function insertCompany({ id, name, domain, ats, india = 0 }) {
  const at = new Date().toISOString();
  await run(
    `INSERT INTO jobs_companies (id, name, domain, ats_kind, ats, india, state, due_at, created_at, updated_at) VALUES (?,?,?,?,?,?,'live',?,?,?)
     ON CONFLICT(id) DO UPDATE SET ats = excluded.ats, ats_kind = excluded.ats_kind, updated_at = excluded.updated_at`,
    [id, name, domain || null, ats.map((a) => a.kind).join(','), JSON.stringify(ats), india, at, at, at],
  );
}

/** Adds a board (or a page) to a company, creating the company when new. → the company row. */
async function attach({ name, domain, entry }, by) {
  let id = idOf(name) || idOf(domain || '') || `co-${Date.now()}`;
  let row = await get('SELECT * FROM jobs_companies WHERE id = ?', [id]);
  if (!row && domain) row = await get('SELECT * FROM jobs_companies WHERE domain = ?', [domain]);
  if (row) id = row.id;
  let ats = [];
  try { ats = JSON.parse(row?.ats || '[]'); } catch { /* fresh */ }
  if (!Array.isArray(ats)) ats = [ats];
  if (entry.kind === 'pages') {
    const pagesAt = ats.find((a) => a.kind === 'pages');
    if (pagesAt) pagesAt.urls = [...new Set([...(pagesAt.urls || []), ...entry.urls])].slice(0, 300);
    else ats.push(entry);
  } else if (!ats.some((a) => atsKey(a) === atsKey(entry))) ats.push(entry);
  await insertCompany({ id, name: row?.name || name, domain: row?.domain || domain, ats });
  const saved = await get('SELECT * FROM jobs_companies WHERE id = ?', [id]);
  await keep(saved, by);
  return saved;
}

/* ── One link ───────────────────────────────────────────────────────────── */

const ATS_IN_PAGE = /https?:\/\/(?:boards\.greenhouse\.io|job-boards\.greenhouse\.io|jobs\.lever\.co|jobs\.ashbyhq\.com|jobs\.smartrecruiters\.com|careers\.smartrecruiters\.com|apply\.workable\.com|[a-z0-9-]+\.recruitee\.com|[a-z0-9-]+\.wd\d+\.myworkdayjobs\.com|wd\d+\.myworkdaysite\.com|[a-z0-9.-]+\.oraclecloud\.com)\/[^\s"'<>)]*/gi;

async function oneBoard(c, by, url) {
  const have = await companyWithBoard(c);
  if (have) return { url, status: 'known', company: have.name, companyId: have.id, note: 'Already on the site; read again now.' };
  const b = await checkBoard(c);
  if (!b) return { url, status: 'failed', note: `No ${c.kind} board answers for “${c.slug || c.tenant}”.` };
  if (b.jobs === 0) return { url, status: 'failed', note: `${b.name}'s ${c.kind} board has no open jobs right now.` };
  const entry = c.kind === 'workday' ? { kind: 'workday', host: c.host, tenant: c.tenant, site: c.site } : c.kind === 'oracle' ? { kind: 'oracle', host: c.host, site: c.site } : { kind: c.kind, slug: c.slug };
  const row = await attach({ name: b.name, domain: b.domain || null, entry }, by);
  const logo = row.domain ? '' : ' No website found to fetch its logo from: add one in Companies → Upload.';
  return { url, status: 'added', company: row.name, companyId: row.id, note: `${b.jobs != null ? `${b.jobs} jobs on its board; technical ones join the site.` : 'Its careers site joins the fetcher.'}${logo}` };
}

async function onePage(url, by, depth = 0) {
  try { checkUrl(url); } catch (e) { return { url, status: 'failed', note: e.message }; }
  if (!(await robotsAllows(url).catch(() => false))) return { url, status: 'failed', note: "The site's robots.txt does not allow reading this page." };
  let page;
  try {
    page = await getText(url, { timeoutMs: 20000, maxBytes: 4 * 1024 * 1024 });
  } catch (e) {
    return { url, status: 'failed', note: `Could not open the page (${String(e.message).slice(0, 80)}).` };
  }
  const jp = C.jobPostingsIn(page.text)[0];
  if (jp?.title && jp.description) {
    if (jp.validThrough && Date.parse(jp.validThrough) < Date.now()) return { url, status: 'failed', note: 'This job has closed (its last date has passed).' };
    const org = jp.hiringOrganization || {};
    const name = String(org.name || '').trim() || new URL(page.url || url).hostname.replace(/^www\./, '').split('.')[0];
    let domain = null;
    try { domain = new URL(org.sameAs || org.url || page.url || url).hostname.replace(/^www\./, ''); } catch { /* none */ }
    const row = await attach({ name, domain, entry: { kind: 'pages', urls: [page.url || url] } }, by);
    return { url, status: 'added', company: row.name, companyId: row.id, job: String(jp.title).slice(0, 160), note: 'The job page joins its company and is read now.' };
  }
  // A careers page that links to a job system: use that board.
  if (depth === 0) {
    const links = [...new Set([...String(page.text).matchAll(ATS_IN_PAGE)].map((m) => m[0]))];
    for (const l of links) {
      const c = classify(l);
      if (c && c.kind !== 'page') return { ...(await oneBoard(c, by, url)), via: l };
    }
  }
  return { url, status: 'failed', note: 'No job data on this page (it publishes no JobPosting and links to no job system we read).' };
}

/**
 * Imports links. → { results: [{ url, status: added|known|failed|skipped, company, note }], fetched }
 * The companies found are read at once (src/jobs/run.js queue, staff's priority).
 */
async function importLinks(urls, { by = null, runNow = true } = {}) {
  await ensureTables();
  const list = [...new Set((urls || []).map(String))].slice(0, MAX_LINKS);
  const results = [];
  const boards = new Set();
  for (const url of list) {
    const c = classify(url);
    if (!c) { results.push({ url, status: 'skipped', note: 'Not a web link.' }); continue; }
    // One board is enough once: links to many jobs on one board add it once.
    const key = c.kind === 'page' ? null : atsKey(c);
    if (key && boards.has(key)) { results.push({ url, status: 'known', note: 'Same board as a link above.' }); continue; }
    if (key) boards.add(key);
    try {
      results.push(c.kind === 'page' ? await onePage(url, by) : await oneBoard(c, by, url));
    } catch (e) {
      results.push({ url, status: 'failed', note: String(e.message || e).slice(0, 160) });
    }
  }
  const ids = [...new Set(results.filter((r) => r.companyId && (r.status === 'added' || r.status === 'known')).map((r) => r.companyId))];
  if (runNow && ids.length) {
    const R = require('./run');
    for (const companyId of ids) await R.requestFetch({ companyId }).catch(() => null);
  }
  return { results, fetched: ids.length };
}

module.exports = { linksIn, classify, checkBoard, importLinks, restoreImported, companyWithBoard, attach, MAX_LINKS };

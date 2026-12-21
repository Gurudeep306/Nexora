// Jobs: the fetcher (docs/jobs/README.md §5.1–5.2).
//
// Every company is read about once an hour, spread over the hour by a hash of
// its id so the job systems see a steady trickle, never a burst. Job boards
// are read every three hours. A failed fetch changes nothing about the
// openings (they stay open); it only counts the error and tries again later,
// waiting longer after each failure in a row.
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { run, get, all } = require('../db');
const { ensureJobsSchema } = require('./schema');
const { shape, quickCheck, storeRun } = require('./pipeline');
const ats = require('./sources/ats');
const careers = require('./sources/careers');
const boards = require('./sources/boards');

const COMPANIES_FILE = path.join(__dirname, '../../content/jobs/companies.json');
const HOUR = 3600e3;
const BOARD_EVERY = 3 * HOUR;
const DETAIL_LIMIT = 400; // detail requests per company per run (SmartRecruiters, Workday)
const CONCURRENCY = 3;

/* ── Sources ────────────────────────────────────────────────────────────── */

// Each source: its reader, tier (1 = the company's job system's public feed,
// 2 = the company's own careers site, 4 = a job board) and its terms.
const SOURCES = [
  ...['greenhouse', 'lever', 'ashby', 'smartrecruiters', 'workable', 'recruitee', 'personio'].map((k) => ({
    id: k, kind: k, tier: 1, label: ats[k].label, reader: ats[k], enabled: 1,
    terms_note: 'Public job-board feed the job system publishes for showing a company\'s openings on other sites.',
  })),
  { id: 'workday', kind: 'workday', tier: 2, label: 'Workday careers site', reader: ats.workday, enabled: 1, terms_note: 'The JSON the company\'s own careers page loads; read gently, one request at a time.' },
  { id: 'notice', kind: 'notice', tier: 3, label: 'Official notice', reader: null, enabled: 1, terms_note: 'Recruitment notices from PSU and government bodies’ own sites (content/jobs/notice-bodies.json); each is checked by staff before it shows.' },
  { id: 'phenom', kind: 'phenom', tier: 2, label: 'Careers site', reader: careers.phenom, enabled: 1, terms_note: 'The JSON the company\'s own Phenom careers page loads, and each job page; read gently.' },
  { id: 'google', kind: 'google', tier: 2, label: 'Google Careers', reader: careers.google, enabled: 1, terms_note: 'Google\'s careers results page, first page of each search only, as its robots.txt allows.' },
  { id: 'pages', kind: 'pages', tier: 2, label: 'Careers site', reader: careers.pages, enabled: 1, terms_note: 'Named posting pages on the company\'s own careers site, read for their schema.org JobPosting data; robots.txt respected.' },
  { id: 'amazon', kind: 'amazon', tier: 2, label: 'amazon.jobs', reader: careers.amazon, enabled: 1, terms_note: 'The JSON amazon.jobs search loads; read gently.' },
  ...['remoteok', 'jobicy', 'himalayas', 'arbeitnow', 'adzuna'].map((k) => ({
    id: k, kind: k, tier: 4, label: boards[k].label, reader: boards[k], board: true,
    enabled: boards[k].offByDefault ? 0 : 1,
    credit_text: boards[k].credit?.text || null, credit_url: boards[k].credit?.url || null,
    terms_note: boards[k].offByDefault || 'Terms read 2026-12-20: credit the board and link to the listing.',
  })),
];
const SOURCE_BY_ID = new Map(SOURCES.map((s) => [s.id, s]));

/* ── Registry sync ──────────────────────────────────────────────────────── */

const idHash = (s) => crypto.createHash('sha1').update(String(s)).digest().readUInt32BE(0);

function loadCompanyFile() {
  return JSON.parse(fs.readFileSync(COMPANIES_FILE, 'utf8')).companies || [];
}

/** Put the source list and content/jobs/companies.json into the tables (staff changes kept). */
async function syncRegistry() {
  await ensureJobsSchema();
  const at = new Date().toISOString();
  for (const s of SOURCES) {
    await run(
      `INSERT INTO jobs_sources (id, kind, tier, label, enabled, terms_note, terms_checked_at, credit_text, credit_url, updated_at)
       VALUES (?,?,?,?,?,?,?,?,?,?)
       ON CONFLICT(id) DO UPDATE SET kind = excluded.kind, tier = excluded.tier, label = excluded.label, terms_note = excluded.terms_note, credit_text = excluded.credit_text, credit_url = excluded.credit_url`,
      [s.id, s.kind, s.tier, s.label, s.enabled, s.terms_note || null, '2026-12-20', s.credit_text || null, s.credit_url || null, at],
    );
  }
  const list = loadCompanyFile();
  for (const c of list) {
    // Spread first runs over the hour by the company's id.
    const due = new Date(Date.now() + (idHash(c.id) % 60) * 60e3).toISOString();
    await run(
      `INSERT INTO jobs_companies (id, name, domain, kind, ats_kind, ats, india, state, due_at, created_at, updated_at)
       VALUES (?,?,?,?,?,?,?,?,?,?,?)
       ON CONFLICT(id) DO UPDATE SET name = excluded.name, domain = excluded.domain, kind = COALESCE(excluded.kind, jobs_companies.kind),
         ats_kind = excluded.ats_kind, ats = excluded.ats, updated_at = excluded.updated_at`,
      [c.id, c.name, c.domain || null, c.kind || null, c.ats.map((a) => a.kind).join(','), JSON.stringify(c.ats), (c.seen?.india || 0) > 0 ? 1 : 0, c.verify ? 'checking' : 'live', due, at, at],
    );
  }
  return { sources: SOURCES.length, companies: list.length };
}

/* ── One company ────────────────────────────────────────────────────────── */

async function fetchDetails(reader, company, postings) {
  let used = 0;
  const known = new Set(
    (await all('SELECT external_id FROM jobs_opening_sources WHERE company_id = ? AND source_id = ?', [company.id, company._sourceId])).map((r) => r.external_id),
  );
  const out = [];
  for (const p of postings) {
    if (!p.needsDetail) { out.push(p); continue; }
    // Title check first: no request for a job that is not a CSE role.
    const q = quickCheck(p);
    if (!q.keep && q.sure) { out.push(p); continue; }
    if (known.has(String(p.externalId)) && used >= DETAIL_LIMIT / 2) {
      // Known jobs keep their stored description; only new ones need the detail.
      out.push({ ...p, keepStored: true });
      continue;
    }
    if (used >= DETAIL_LIMIT) { out.push({ ...p, keepStored: true }); continue; }
    used++;
    try {
      out.push(await reader.detail(company, p));
    } catch {
      out.push({ ...p, keepStored: true });
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  return out;
}

async function logRun(r) {
  await run(
    'INSERT INTO jobs_runs (at, source_id, company_id, ok, seen, kept, added, updated, closed, held, ms, error) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)',
    [r.at, r.source_id, r.company_id || null, r.ok ? 1 : 0, r.seen ?? null, r.kept ?? null, r.added ?? null, r.updated ?? null, r.closed ?? null, r.held ?? null, r.ms ?? null, r.error ? String(r.error).slice(0, 500) : null],
  );
}

/** Read every feed of one company and store what it lists. */
async function runCompany(row) {
  const company = { ...row, ats: JSON.parse(row.ats || '[]') };
  const at = new Date().toISOString();
  const total = { seen: 0, kept: 0, added: 0, updated: 0, closed: 0, held: 0 };
  let ok = true;
  let lastError = null;
  for (const a of company.ats) {
    const source = SOURCE_BY_ID.get(a.kind);
    if (!source) continue;
    const srcRow = await get('SELECT enabled FROM jobs_sources WHERE id = ?', [source.id]);
    if (!srcRow?.enabled) continue;
    const t0 = Date.now();
    const c = { ...company, ats: a, _sourceId: source.id };
    try {
      const cacheKey = `${source.id}:${a.slug || a.tenant || a.kind}`;
      const cached = await get('SELECT etag, last_modified FROM jobs_fetch_cache WHERE key = ?', [cacheKey]);
      const res = await source.reader.list(c, { cache: cached ? { etag: cached.etag, lastModified: cached.last_modified } : null });
      if (res.notModified) {
        await run("UPDATE jobs_openings SET last_checked = ? WHERE company_id = ? AND source_id = ? AND status = 'open'", [at, company.id, source.id]);
        await logRun({ at, source_id: source.id, company_id: company.id, ok: true, seen: 0, ms: Date.now() - t0, error: 'not modified' });
        continue;
      }
      let postings = res.postings || [];
      if (source.reader.detail) postings = await fetchDetails(source.reader, c, postings);
      const shaped = [];
      for (const p of postings) {
        if (p.keepStored) {
          // Not re-read this time: keep the stored opening as it is and count it as still listed.
          const linked = await get('SELECT opening_id FROM jobs_opening_sources WHERE source_id = ? AND company_id = ? AND external_id = ?', [source.id, company.id, String(p.externalId)]);
          if (linked) {
            await run('UPDATE jobs_opening_sources SET last_seen = ? WHERE source_id = ? AND company_id = ? AND external_id = ?', [at, source.id, company.id, String(p.externalId)]);
            await run('UPDATE jobs_openings SET last_seen = ?, last_checked = ?, missing_runs = 0 WHERE id = ?', [at, at, linked.opening_id]);
            shaped.push({ posting: p, result: { drop: true, reason: 'kept as stored' }, keepId: linked.opening_id });
          }
          continue;
        }
        shaped.push({ posting: p, result: shape(c, source, p) });
      }
      const counts = await storeRun(company, source, shaped, { at, keep: shaped.filter((s) => s.keepId).map((s) => s.keepId) });
      for (const k of Object.keys(total)) total[k] += counts[k] || 0;
      if (res.etag || res.lastModified) {
        await run(
          'INSERT INTO jobs_fetch_cache (key, etag, last_modified, at) VALUES (?,?,?,?) ON CONFLICT(key) DO UPDATE SET etag = excluded.etag, last_modified = excluded.last_modified, at = excluded.at',
          [cacheKey, res.etag || null, res.lastModified || null, at],
        );
      }
      await logRun({ at, source_id: source.id, company_id: company.id, ok: true, ...counts, ms: Date.now() - t0 });
    } catch (e) {
      ok = false;
      lastError = `${source.id}: ${e.code || ''} ${e.message || e}`.trim();
      await logRun({ at, source_id: source.id, company_id: company.id, ok: false, ms: Date.now() - t0, error: lastError });
    }
  }
  const counts = await get(
    "SELECT COUNT(*) AS n, SUM(in_india) AS india FROM jobs_openings WHERE company_id = ? AND status = 'open' AND review_state IN ('none','approved')",
    [company.id],
  );
  const streak = ok ? 0 : (row.error_streak || 0) + 1;
  // Next run: an hour (spread by id); after failures, back off up to a day.
  const wait = ok ? HOUR : Math.min(24 * HOUR, HOUR * 2 ** Math.min(streak, 5));
  const due = new Date(Date.now() + wait + (idHash(company.id) % 600) * 1e3).toISOString();
  const state = row.state === 'checking' ? (ok && total.seen > 0 ? 'live' : streak >= 3 ? 'broken' : 'checking') : row.state === 'broken' && ok ? 'live' : row.state;
  await run(
    `UPDATE jobs_companies SET last_run = ?, last_ok = CASE WHEN ? THEN ? ELSE last_ok END, last_error = ?, error_streak = ?, due_at = ?,
       open_count = ?, india_count = ?, india = CASE WHEN ? > 0 THEN 1 ELSE india END, state = ? WHERE id = ?`,
    [at, ok ? 1 : 0, at, lastError, streak, due, counts?.n || 0, counts?.india || 0, counts?.india || 0, state, company.id],
  );
  return { ...total, ok, error: lastError };
}

/* ── Job boards ─────────────────────────────────────────────────────────── */

const normName = (s) => String(s || '').toLowerCase().replace(/\b(inc|llc|ltd|limited|pvt|private|technologies|technology|labs|corp|corporation|co|gmbh|plc)\b\.?/g, '').replace(/[^a-z0-9]/g, '');

/**
 * Read one job board. Its listings join companies we already know (and then
 * are deduplicated against the company's own feed); a company we do not know
 * waits in jobs_pending_companies until staff confirm it once (§5.8 rule 5).
 */
async function runBoard(source) {
  const at = new Date().toISOString();
  const t0 = Date.now();
  const companies = await all("SELECT id, name, domain, state, ats FROM jobs_companies WHERE state <> 'hidden'");
  const byName = new Map();
  for (const c of companies) byName.set(normName(c.name), c);
  const pendingOk = await all("SELECT name, company_id FROM jobs_pending_companies WHERE source_id = ? AND decided = 'approved' AND company_id IS NOT NULL", [source.id]);
  for (const p of pendingOk) {
    const c = companies.find((x) => x.id === p.company_id);
    if (c) byName.set(normName(p.name), c);
  }
  try {
    const keys = source.id === 'adzuna' ? { appId: process.env.ADZUNA_APP_ID, appKey: process.env.ADZUNA_APP_KEY } : undefined;
    const res = await source.reader.list(null, { keys });
    const groups = new Map();
    let pending = 0;
    for (const p of res.postings || []) {
      const c = byName.get(normName(p.companyName));
      if (!c) {
        const q = quickCheck(p);
        if (!q.keep && q.sure) continue;
        pending++;
        await run(
          `INSERT INTO jobs_pending_companies (source_id, name, seen, sample_title, sample_url) VALUES (?,?,1,?,?)
           ON CONFLICT(source_id, name) DO UPDATE SET seen = jobs_pending_companies.seen + 1, sample_title = excluded.sample_title, sample_url = excluded.sample_url`,
          [source.id, String(p.companyName || '').slice(0, 120), String(p.title || '').slice(0, 200), /^https:/.test(p.url || '') ? p.url : null],
        );
        continue;
      }
      if (!groups.has(c.id)) groups.set(c.id, { company: c, list: [] });
      groups.get(c.id).list.push(p);
    }
    // Companies this board listed before but not now: an empty run lets them close in turn.
    for (const r of await all('SELECT DISTINCT company_id FROM jobs_opening_sources WHERE source_id = ?', [source.id])) {
      if (!groups.has(r.company_id)) {
        const c = companies.find((x) => x.id === r.company_id);
        if (c) groups.set(c.id, { company: c, list: [] });
      }
    }
    const total = { seen: (res.postings || []).length, kept: 0, added: 0, updated: 0, closed: 0, held: 0 };
    for (const { company, list } of groups.values()) {
      const shaped = list.map((p) => ({ posting: p, result: shape(company, source, p) }));
      const counts = await storeRun(company, source, shaped, { at });
      for (const k of ['kept', 'added', 'updated', 'closed', 'held']) total[k] += counts[k] || 0;
    }
    await run('UPDATE jobs_sources SET last_run = ?, last_ok = ?, last_count = ?, last_added = ?, last_closed = ?, last_error = NULL, error_streak = 0 WHERE id = ?', [at, at, total.seen, total.added, total.closed, source.id]);
    await logRun({ at, source_id: source.id, ok: true, ...total, ms: Date.now() - t0, error: pending ? `${pending} from companies not yet confirmed` : null });
    return total;
  } catch (e) {
    await run('UPDATE jobs_sources SET last_run = ?, last_error = ?, error_streak = error_streak + 1 WHERE id = ?', [at, String(e.message || e).slice(0, 300), source.id]);
    await logRun({ at, source_id: source.id, ok: false, ms: Date.now() - t0, error: e.message || String(e) });
    return { ok: false, error: e.message };
  }
}

/* ── The loop ───────────────────────────────────────────────────────────── */

let busy = false;

/** One tick: the companies that are due (a few at a time) and any board that is due. */
async function tick({ maxCompanies = 12 } = {}) {
  if (busy) return { skipped: true };
  busy = true;
  try {
    await ensureJobsSchema();
    const now = new Date().toISOString();
    const due = await all(
      "SELECT * FROM jobs_companies WHERE state IN ('live','checking','broken') AND (due_at IS NULL OR due_at <= ?) ORDER BY due_at LIMIT ?",
      [now, maxCompanies],
    );
    const results = [];
    for (let i = 0; i < due.length; i += CONCURRENCY) {
      results.push(...(await Promise.all(due.slice(i, i + CONCURRENCY).map((c) => runCompany(c).catch((e) => ({ ok: false, error: e.message }))))));
    }
    for (const s of SOURCES.filter((x) => x.board)) {
      const row = await get('SELECT enabled, last_run FROM jobs_sources WHERE id = ?', [s.id]);
      if (!row?.enabled) continue;
      if (row.last_run && Date.now() - Date.parse(row.last_run) < BOARD_EVERY) continue;
      results.push(await runBoard(s));
    }
    // More companies: a few candidates' job feeds checked, about 24 an hour (src/jobs/discover.js).
    await require('./discover').maybeStep().catch((e) => console.warn('[jobs] discovery failed:', e.message));
    // Openings staff added by hand: closed at their Apply by or check-by date (src/jobs/manual.js).
    await require('./manual').closeExpired().catch((e) => console.warn('[jobs] manual sweep failed:', e.message));
    // Logos fetched ahead of time and kept in the database (src/jobs/logo.js).
    if (process.env.JOBS_LOGO_PREFETCH !== '0') await require('./logo').prefetch({ limit: 40 }).catch((e) => console.warn('[jobs] logo prefetch failed:', e.message));
    // PSU and government notices: every body's notices page, about once an hour.
    await require('./notices').watchAll().catch((e) => console.warn('[jobs] notices failed:', e.message));
    if (results.length) require('./feed').invalidate();
    return { companies: due.length, results };
  } finally {
    busy = false;
  }
}

let timer = null;
/** Start the hourly fetcher (called from src/server.js outside tests). */
function startJobsFetcher({ everyMs = 5 * 60e3 } = {}) {
  if (timer) return;
  syncRegistry()
    .then(() => require('./repair').repairDescriptions().then((r) => r.fixed && console.log(`[jobs] re-read ${r.fixed} descriptions that showed raw tags`)).catch(() => {}))
    .then(() => {
      timer = setInterval(() => tick().catch((e) => console.warn('[jobs] tick failed:', e.message)), everyMs);
      timer.unref?.();
      setTimeout(() => tick().catch(() => {}), 30e3).unref?.();
    })
    .catch((e) => console.warn('[jobs] registry sync failed:', e.message));
}

module.exports = { SOURCES, SOURCE_BY_ID, syncRegistry, runCompany, runBoard, tick, startJobsFetcher, normName, loadCompanyFile };

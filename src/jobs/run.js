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
const { shape, quickCheck, storeRun, READER_VERSION } = require('./pipeline');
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
  { id: 'oracle', kind: 'oracle', tier: 2, label: 'Oracle careers site', reader: careers.oracle, enabled: 1, terms_note: 'The documented REST resources the company\'s own Oracle Recruiting careers page loads; robots.txt respected, read gently.' },
  { id: 'notice', kind: 'notice', tier: 3, label: 'Official notice', reader: null, enabled: 1, terms_note: 'Recruitment notices from PSU and government bodies’ own sites (content/jobs/notice-bodies.json); each is checked by staff before it shows.' },
  { id: 'phenom', kind: 'phenom', tier: 2, label: 'Careers site', reader: careers.phenom, enabled: 1, terms_note: 'The JSON the company\'s own Phenom careers page loads, and each job page; read gently.' },
  { id: 'google', kind: 'google', tier: 2, label: 'Google Careers', reader: careers.google, enabled: 1, terms_note: 'Google\'s careers results page, first page of each search only, as its robots.txt allows.' },
  { id: 'pages', kind: 'pages', tier: 2, label: 'Careers site', reader: careers.pages, enabled: 1, terms_note: 'Named posting pages on the company\'s own careers site, read for their schema.org JobPosting data; robots.txt respected.' },
  { id: 'amazon', kind: 'amazon', tier: 2, label: 'amazon.jobs', reader: careers.amazon, enabled: 1, terms_note: 'The JSON amazon.jobs search loads; read gently.' },
  ...['remoteok', 'jobicy', 'himalayas', 'arbeitnow', 'adzuna', 'jooble'].map((k) => ({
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
  // Staff decisions (hidden companies) live in core and win over the file.
  for (const d of await staffStates()) {
    await run('UPDATE jobs_companies SET state = ? WHERE id = ? AND state <> ?', [d.state, d.company_id, d.state]);
  }
  return { sources: SOURCES.length, companies: list.length };
}

let staffReady = null;
function ensureStaffTable() {
  if (!staffReady) {
    staffReady = run('CREATE TABLE IF NOT EXISTS jobs_company_staff (company_id TEXT PRIMARY KEY, state TEXT NOT NULL, by TEXT, at TEXT NOT NULL)').catch((e) => {
      staffReady = null;
      throw e;
    });
  }
  return staffReady;
}
async function staffStates() {
  await ensureStaffTable();
  return all("SELECT company_id, state FROM jobs_company_staff WHERE state = 'hidden'");
}
/** Keep staff's Hide or Show of a company in core. */
async function rememberCompanyState(companyId, state, by) {
  await ensureStaffTable();
  await run(
    'INSERT INTO jobs_company_staff (company_id, state, by, at) VALUES (?,?,?,?) ON CONFLICT(company_id) DO UPDATE SET state = excluded.state, by = excluded.by, at = excluded.at',
    [companyId, state, String(by || '').slice(0, 60), new Date().toISOString()],
  );
}

/* ── One company ────────────────────────────────────────────────────────── */

// Detail requests per company per run, by job system: Greenhouse answers
// fast; SmartRecruiters and Workday are read more gently. A big board's first
// full read is spread over a few runs.
const DETAIL_LIMITS = { greenhouse: 500, smartrecruiters: 150, workday: 120, oracle: 120 };
const DETAIL_PAUSE = { greenhouse: 50 };
const UNREAD_WAIT = 6 * 60e3;

/**
 * Read the detail (the description) of postings that need one: new postings,
 * and known ones whose own "updated" time changed. Known postings without an
 * updated time get a detail read now and then (one in 24, by the hour) so an
 * edit is noticed within a day. The rest keep what is stored.
 */
async function fetchDetails(reader, company, postings) {
  const limit = DETAIL_LIMITS[reader.kind] ?? DETAIL_LIMIT;
  const pause = DETAIL_PAUSE[reader.kind] ?? 150;
  let used = 0;
  const known = new Map(
    (await all(
      `SELECT s.external_id, s.src_updated, o.reader_v FROM jobs_opening_sources s LEFT JOIN jobs_openings o ON o.id = s.opening_id
        WHERE s.company_id = ? AND s.source_id = ?`,
      [company.id, company._sourceId],
    )).map((r) => [r.external_id, r]),
  );
  // Postings read by an older reader are read again a few a run, after the new ones.
  const REREAD = Math.ceil(limit / 4);
  let reread = 0;
  let failed = 0; // new postings whose detail could not be read: tried again at the usual time
  let left = 0; // new postings this run could not read: the list must be read again
  // New postings first, so a big board's fresh jobs never wait behind re-reads.
  postings = [...postings].sort((a, b) => known.has(String(a.externalId)) - known.has(String(b.externalId)));
  const out = [];
  for (const p of postings) {
    if (!p.needsDetail) { out.push(p); continue; }
    // Title first: no request for a role that is surely not technical.
    const q = quickCheck(p);
    if (!q.keep && q.sure) { out.push(p); continue; }
    const ext = String(p.externalId);
    if (known.has(ext)) {
      const { src_updated: prev, reader_v: readBy } = known.get(ext);
      let unchanged = p.updatedAt ? prev === p.updatedAt : idHash(`${ext}:${Math.floor(Date.now() / 3600e3)}`) % 24 !== 0;
      if (unchanged && (readBy ?? 0) < READER_VERSION && reread < REREAD) { unchanged = false; reread++; }
      if (unchanged || used >= limit) { out.push({ ...p, keepStored: true }); continue; }
    } else if (used >= limit) {
      left++;
      continue; // a new posting past this run's limit is read in a later run
    }
    used++;
    try {
      out.push(await reader.detail(company, p));
    } catch (e) {
      if (!known.has(ext)) failed++;
      out.push({ ...p, keepStored: true });
      // Asked to slow down: no more details from this company this time.
      if (e.status === 429 || e.code === 'rate_limited') used = limit;
    }
    await new Promise((r) => setTimeout(r, pause));
  }
  return { postings: out, left: failed ? 0 : left, complete: !left && !failed };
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
  let unread = 0;
  let lastError = null;
  for (const a of company.ats) {
    const source = SOURCE_BY_ID.get(a.kind);
    if (!source) continue;
    const srcRow = await get('SELECT enabled FROM jobs_sources WHERE id = ?', [source.id]);
    if (!srcRow?.enabled) continue;
    const t0 = Date.now();
    const c = { ...company, ats: a, _sourceId: source.id };
    try {
      // The reader's version is part of the key: better readers read every board once more in full.
      const cacheKey = `${source.id}:${a.slug || a.tenant || a.host || a.kind}:r${READER_VERSION}`;
      const cached = await get('SELECT etag, last_modified FROM jobs_fetch_cache WHERE key = ?', [cacheKey]);
      const res = await source.reader.list(c, { cache: cached ? { etag: cached.etag, lastModified: cached.last_modified } : null });
      if (res.notModified) {
        await run("UPDATE jobs_openings SET last_checked = ? WHERE company_id = ? AND source_id = ? AND status = 'open'", [at, company.id, source.id]);
        await logRun({ at, source_id: source.id, company_id: company.id, ok: true, seen: 0, ms: Date.now() - t0, error: 'not modified' });
        continue;
      }
      let postings = res.postings || [];
      let complete = true;
      if (source.reader.detail) {
        const d = await fetchDetails(source.reader, c, postings);
        ({ postings, complete } = d);
        unread += d.left;
      }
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
        // Cleaning a description is CPU work in the process that answers
        // visitors: give the event loop a turn after every posting, so a big
        // board never holds a click up (2026-12-21: 8–13 s waits on live).
        await new Promise((r) => setImmediate(r));
      }
      const counts = await storeRun(company, source, shaped, { at, keep: shaped.filter((s) => s.keepId).map((s) => s.keepId) });
      for (const k of Object.keys(total)) total[k] += counts[k] || 0;
      // While some postings are still unread, the list is asked for in full next
      // time: a "not modified" answer would leave them out until it changed.
      if (complete && (res.etag || res.lastModified)) {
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
  const changed = total.added + total.updated + total.closed > 0;
  const quietRuns = ok ? (changed ? 0 : (row.quiet_runs || 0) + 1) : row.quiet_runs || 0;
  const { baseMinutes } = await settings();
  // A big employer's first reads follow each other closely until every posting is in.
  const wait = ok && unread ? UNREAD_WAIT : nextDelay({ ok, changed, quietRuns, streak, baseMinutes });
  // Spread by id (up to 5 minutes) so companies due together do not stay together.
  const due = new Date(Date.now() + wait + (idHash(company.id) % 300) * 1e3).toISOString();
  const state = row.state === 'checking' ? (ok && total.seen > 0 ? 'live' : streak >= 3 ? 'broken' : 'checking') : row.state === 'broken' && ok ? 'live' : row.state;
  await run(
    `UPDATE jobs_companies SET last_run = ?, last_ok = CASE WHEN ? THEN ? ELSE last_ok END, last_error = ?, error_streak = ?, due_at = ?,
       open_count = ?, india_count = ?, india = CASE WHEN ? > 0 THEN 1 ELSE india END, state = ?, quiet_runs = ?, priority = 0 WHERE id = ?`,
    [at, ok ? 1 : 0, at, lastError, streak, due, counts?.n || 0, counts?.india || 0, counts?.india || 0, state, quietRuns, company.id],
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
    const keys = source.id === 'adzuna' || source.id === 'jooble' ? await require('./boardkeys').keysFor(source.id) : undefined;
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
      const shaped = [];
      for (const p of list) {
        shaped.push({ posting: p, result: shape(company, source, p) });
        await new Promise((r) => setImmediate(r));
      }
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

/* ── The queue (docs/jobs/research/fetching.md §4.3) ───────────────────── */
//
// Companies are read by a queue that never stops: every 20 seconds free slots
// are filled with the companies whose time has come, most overdue first, the
// ones staff asked for ("Fetch everything", one source) before the rest. Each
// job system has its own limit on requests at once, so no host sees a burst.
// A company is read about once an hour; one whose openings changed lately
// every 30 minutes, one quiet for a day every 2 hours; failures back off.
// Boards, discovery, notices, logos and the hand-added sweep run on their own
// 10-minute housekeeping tick.

const SLOT_MS = 20e3;
const HOUSEKEEPING_MS = 10 * 60e3;
// Requests at once per job system (one company = one slot of its system).
const HOST_LIMIT = { greenhouse: 2, lever: 2, ashby: 2, smartrecruiters: 2, workable: 2, recruitee: 2, personio: 2, workday: 1, oracle: 1, amazon: 1, phenom: 1, google: 1, pages: 1 };
const DEFAULTS = { paused: '0', base_minutes: '60', concurrency: '8' };

const running = new Map(); // company id → { id, name, kind, since }
let pass = null; // { id, startedAt, ids:Set, total, done, failed, label }
let loopTimer = null;
let houseTimer = null;
let houseBusy = false;

async function settings() {
  await ensureJobsSchema();
  const rows = await all('SELECT key, value FROM jobs_settings');
  const out = { ...DEFAULTS };
  for (const r of rows) out[r.key] = r.value;
  return {
    paused: out.paused === '1',
    baseMinutes: Math.max(15, Math.min(24 * 60, Number(out.base_minutes) || 60)),
    concurrency: Math.max(1, Math.min(16, Number(out.concurrency) || 8)),
  };
}

async function setSetting(key, value) {
  if (!Object.prototype.hasOwnProperty.call(DEFAULTS, key)) throw new Error('Unknown setting');
  await ensureJobsSchema();
  await run('INSERT INTO jobs_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', [key, String(value)]);
  return settings();
}

/** The next read: steady, a little sooner after changes, later when quiet, backing off after failures. */
function nextDelay({ ok, changed, quietRuns, streak, baseMinutes }) {
  const base = baseMinutes * 60e3;
  // A first failure is often a blip (a timeout, a reset): try again in ten
  // minutes; after that back off, doubling, up to a day.
  if (!ok) return streak <= 1 ? 10 * 60e3 : Math.min(24 * HOUR, base * 2 ** Math.min(streak - 1, 5));
  if (changed) return base / 2;
  if (quietRuns >= 24) return base * 2;
  return base;
}

const kindOf = (row) => String(row.ats_kind || '').split(',')[0] || 'other';

async function runOne(row) {
  const kind = kindOf(row);
  running.set(row.id, { id: row.id, name: row.name, kind, since: new Date().toISOString() });
  let result;
  try {
    result = await runCompany(row);
  } catch (e) {
    result = { ok: false, error: e.message };
  } finally {
    running.delete(row.id);
  }
  if (pass && pass.ids.has(row.id)) {
    pass.ids.delete(row.id);
    pass.done++;
    if (!result.ok) pass.failed++;
    if (!pass.ids.size) pass.finishedAt = new Date().toISOString();
  }
  require('./feed').invalidate();
  return result;
}

/** Fill free slots with due companies. → how many were started. */
async function fillSlots({ force = false } = {}) {
  const cfg = await settings();
  if (cfg.paused && !force) return 0;
  const free = cfg.concurrency - running.size;
  if (free <= 0) return 0;
  const now = new Date().toISOString();
  const due = await all(
    `SELECT * FROM jobs_companies WHERE state IN ('live','checking','broken') AND (due_at IS NULL OR due_at <= ? OR priority > 0)
      ORDER BY priority DESC, due_at LIMIT ?`,
    [now, free * 6 + running.size],
  );
  const perKind = new Map();
  for (const r of running.values()) perKind.set(r.kind, (perKind.get(r.kind) || 0) + 1);
  let started = 0;
  for (const row of due) {
    if (started >= free) break;
    if (running.has(row.id)) continue;
    const kind = kindOf(row);
    const limit = HOST_LIMIT[kind] ?? 2;
    if ((perKind.get(kind) || 0) >= limit) continue;
    perKind.set(kind, (perKind.get(kind) || 0) + 1);
    started++;
    runOne(row).catch((e) => console.warn('[jobs] run failed:', row.id, e.message));
  }
  return started;
}

/**
 * Put companies at the front of the queue: every company, one job system's,
 * or one company. A live pass counts them as they finish (Admin → Jobs).
 */
async function requestFetch({ all: everything = false, kind = null, companyId = null } = {}) {
  await ensureJobsSchema();
  let rows;
  if (companyId) rows = await all("SELECT id FROM jobs_companies WHERE id = ? AND state <> 'hidden'", [companyId]);
  else if (kind) rows = await all("SELECT id FROM jobs_companies WHERE state IN ('live','checking','broken') AND (',' || ats_kind || ',') LIKE ?", [`%,${kind},%`]);
  else if (everything) rows = await all("SELECT id FROM jobs_companies WHERE state IN ('live','checking','broken')");
  else rows = [];
  const ids = rows.map((r) => r.id);
  for (let i = 0; i < ids.length; i += 400) {
    const part = ids.slice(i, i + 400);
    await run(`UPDATE jobs_companies SET priority = 1 WHERE id IN (${part.map(() => '?').join(',')})`, part);
  }
  if (ids.length) {
    const label = companyId ? `Company ${companyId}` : kind ? `Every ${kind} company` : 'Every company';
    if (pass && pass.ids.size && !pass.finishedAt) {
      for (const id of ids) if (!pass.ids.has(id)) { pass.ids.add(id); pass.total++; }
    } else {
      pass = { id: Date.now(), label, startedAt: new Date().toISOString(), ids: new Set(ids), total: ids.length, done: 0, failed: 0, finishedAt: null };
    }
  }
  setImmediate(() => fillSlots({ force: true }).catch(() => {}));
  return { queued: ids.length };
}

/** Everything Admin → Jobs → Fetching shows. */
async function status() {
  await ensureJobsSchema();
  const cfg = await settings();
  const now = new Date().toISOString();
  const q = await get(
    `SELECT SUM(state IN ('live','checking','broken')) AS active, SUM(state IN ('live','checking','broken') AND (due_at IS NULL OR due_at <= ? OR priority > 0)) AS due,
            SUM(priority > 0) AS asked, SUM(state = 'broken') AS broken, SUM(error_streak > 0) AS failing
       FROM jobs_companies`,
    [now],
  );
  const hourAgo = new Date(Date.now() - 3600e3).toISOString();
  const lastHour = await get('SELECT COUNT(*) AS runs, SUM(ok) AS ok, SUM(seen) AS seen, SUM(added) AS added, SUM(updated) AS updated, SUM(closed) AS closed FROM jobs_runs WHERE at >= ?', [hourAgo]);
  const open = await get("SELECT COUNT(*) AS n, SUM(tech) AS tech, SUM(in_india) AS india FROM jobs_openings WHERE status = 'open' AND review_state IN ('none','approved')");
  let passOut = null;
  if (pass) {
    const elapsed = Date.now() - Date.parse(pass.startedAt);
    const left = pass.total - pass.done;
    passOut = {
      label: pass.label,
      startedAt: pass.startedAt,
      finishedAt: pass.finishedAt,
      total: pass.total,
      done: pass.done,
      failed: pass.failed,
      etaSeconds: pass.done && left ? Math.round((elapsed / pass.done) * left / 1000) : null,
    };
  }
  return {
    ...cfg,
    running: [...running.values()],
    queue: { active: q?.active || 0, due: q?.due || 0, asked: q?.asked || 0, broken: q?.broken || 0, failing: q?.failing || 0 },
    lastHour: lastHour || {},
    open: open || {},
    pass: passOut,
    hostLimits: HOST_LIMIT,
  };
}

/** Boards, discovery, the hand-added sweep, logos and notices (every 10 minutes). */
async function housekeeping() {
  if (houseBusy) return { skipped: true };
  houseBusy = true;
  try {
    await ensureJobsSchema();
    const cfg = await settings();
    const results = [];
    if (!cfg.paused) {
      for (const s of SOURCES.filter((x) => x.board)) {
        const row = await get('SELECT enabled, last_run FROM jobs_sources WHERE id = ?', [s.id]);
        if (!row?.enabled) continue;
        if (row.last_run && Date.now() - Date.parse(row.last_run) < BOARD_EVERY) continue;
        results.push(await runBoard(s));
      }
      // More companies: a few candidates' job feeds checked (src/jobs/discover.js).
      await require('./discover').maybeStep().catch((e) => console.warn('[jobs] discovery failed:', e.message));
    }
    // Expired openings closed, old ones deleted, suspicious ones flagged for staff (src/jobs/upkeep.js).
    await require('./upkeep').sweep().catch((e) => console.warn('[jobs] upkeep failed:', e.message));
    // New openings posted to the Telegram channel, when staff connected one (src/jobs/telegram.js).
    await require('./telegram').step().catch((e) => console.warn('[jobs] telegram failed:', e.message));
    // Members' saved-search alerts and last-date reminders (src/jobs/member.js).
    await require('./member').step().catch((e) => console.warn('[jobs] alerts failed:', e.message));
    // Stored descriptions read again by today's cleaner, a batch a run, after it improves (src/jobs/repair.js).
    await require('./repair').recleanAll().catch((e) => console.warn('[jobs] description re-clean failed:', e.message));
    await require('./repair').rereadFacts().then((r) => r.changed && require('./feed').invalidate()).catch((e) => console.warn('[jobs] facts re-read failed:', e.message));
    // Openings staff added by hand: closed at their Apply by or check-by date (src/jobs/manual.js).
    await require('./manual').closeExpired().catch((e) => console.warn('[jobs] manual sweep failed:', e.message));
    // Logos fetched ahead of time and kept in the database (src/jobs/logo.js).
    if (process.env.JOBS_LOGO_PREFETCH !== '0') await require('./logo').prefetch({ limit: 20 }).catch((e) => console.warn('[jobs] logo prefetch failed:', e.message));
    // PSU and government notices: every body's notices page, about once an hour.
    await require('./notices').watchAll().catch((e) => console.warn('[jobs] notices failed:', e.message));
    if (results.length) require('./feed').invalidate();
    return { results };
  } finally {
    houseBusy = false;
  }
}

/**
 * The old one-shot tick, kept for scripts and tests: reads up to
 * `maxCompanies` due companies now, then housekeeping.
 */
async function tick({ maxCompanies = 12 } = {}) {
  await ensureJobsSchema();
  const now = new Date().toISOString();
  const due = await all(
    "SELECT * FROM jobs_companies WHERE state IN ('live','checking','broken') AND (due_at IS NULL OR due_at <= ? OR priority > 0) ORDER BY priority DESC, due_at LIMIT ?",
    [now, maxCompanies],
  );
  const results = [];
  for (let i = 0; i < due.length; i += CONCURRENCY) results.push(...(await Promise.all(due.slice(i, i + CONCURRENCY).map((c) => runOne(c)))));
  await housekeeping();
  return { companies: due.length, results };
}

/** Start the fetcher (called from src/server.js outside tests). */
function startJobsFetcher() {
  if (loopTimer) return;
  (async () => {
    // First start with the local jobs file: copy what Turso held (src/jobs/local-migrate.js).
    await require('./local-migrate').migrate().catch((e) => console.warn('[jobs] local copy failed:', e.message));
    await syncRegistry();
    // Descriptions stored with escaped tags showing as text are read again (src/jobs/repair.js).
    await require('./repair').repairDescriptions().then((r) => r.fixed && console.log(`[jobs] re-read ${r.fixed} descriptions that showed raw tags`)).catch(() => {});
    await require('./families').backfillFamilies().catch((e) => console.warn('[jobs] family backfill failed:', e.message));
    await require('./manual').restoreMissing().catch((e) => console.warn('[jobs] manual restore failed:', e.message));
    // Companies staff imported from links come back after the jobs file is rebuilt (src/jobs/importer.js).
    await require('./importer').restoreImported().catch((e) => console.warn('[jobs] import restore failed:', e.message));
  })()
    .then(() => {
      loopTimer = setInterval(() => fillSlots().catch((e) => console.warn('[jobs] queue failed:', e.message)), SLOT_MS);
      loopTimer.unref?.();
      // Jobs staff send to Telegram by hand go out from this queue (src/jobs/telegram.js).
      require('./telegram').startQueue();
      houseTimer = setInterval(() => housekeeping().catch((e) => console.warn('[jobs] housekeeping failed:', e.message)), HOUSEKEEPING_MS);
      houseTimer.unref?.();
      setTimeout(() => fillSlots().catch(() => {}), 15e3).unref?.();
      setTimeout(() => housekeeping().catch(() => {}), 60e3).unref?.();
    })
    .catch((e) => console.warn('[jobs] start failed:', e.message));
}

module.exports = { SOURCES, SOURCE_BY_ID, syncRegistry, rememberCompanyState, runCompany, runBoard, tick, startJobsFetcher, normName, loadCompanyFile, fillSlots, requestFetch, status, settings, setSetting, nextDelay, housekeeping, HOST_LIMIT };

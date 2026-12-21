// Jobs: openings added by hand by staff (Admin → Jobs → Add opening).
//
// For companies whose openings no feed carries (a careers page we can't read,
// a post on the company's own site). The same rules as every other opening
// (docs/jobs/README.md §5.8, §13 "Added by hand"):
//
// - Only a company already in the registry, and only links on that company's
//   own domain or the job system it uses: the page the facts came from is the
//   source, and it is shown on the opening.
// - The employer's words, pasted as they are: the same reader as the feeds
//   (pipeline.shape) cleans the formatting, finds the places, pay and
//   experience in the employer's own text and never fills a gap.
// - No feed confirms it is still open, so it carries a date by which a person
//   checks the company's page again ("check by", at most 30 days ahead). It
//   leaves the feed at its "Apply by" date or its check-by date, whichever
//   comes first, unless staff confirm it again.
// - Every add, confirm and close is recorded with the staff member's name.
'use strict';

const crypto = require('crypto');
const { run, get, all } = require('../db');
const { ensureJobsSchema } = require('./schema');
const { shape } = require('./pipeline');
const { SYSTEM_HOSTS } = require('./trust');

const SOURCE = { id: 'staff', kind: 'staff', tier: 2, label: "the company's careers site, added by Nexora staff" };
const MAX_CHECK_DAYS = 30;
const DAY = 86400e3;
const TYPES = ['Full time', 'Internship', 'Contract', 'Part time', 'Apprenticeship'];
const WORKPLACES = ['onsite', 'hybrid', 'remote'];

let tableReady = null;
function ensureTable() {
  if (!tableReady) {
    tableReady = (async () => {
      await ensureJobsSchema();
      await run(`CREATE TABLE IF NOT EXISTS jobs_manual (
        opening_id INTEGER PRIMARY KEY,
        company_id TEXT NOT NULL,
        page_url TEXT NOT NULL,
        added_by TEXT NOT NULL,
        added_at TEXT NOT NULL,
        checked_by TEXT NOT NULL,
        checked_at TEXT NOT NULL,
        check_by TEXT NOT NULL,
        closed_by TEXT,
        closed_at TEXT
      )`);
      // The posting as staff entered it, so it can be put back if the local
      // jobs file is ever rebuilt (restoreMissing).
      const cols = new Set((await all('PRAGMA table_info(jobs_manual)')).map((c) => c.name));
      if (!cols.has('posting')) await run('ALTER TABLE jobs_manual ADD COLUMN posting TEXT');
      await run(
        `INSERT INTO jobs_sources (id, kind, tier, label, enabled, terms_note, terms_checked_at, updated_at)
         VALUES (?,?,?,?,1,?,?,?) ON CONFLICT(id) DO NOTHING`,
        [SOURCE.id, SOURCE.kind, SOURCE.tier, SOURCE.label, 'Openings staff copy from the company\'s own careers page, word for word, with the page linked.', '2026-12-20', new Date().toISOString()],
      );
    })().catch((e) => {
      tableReady = null;
      throw e;
    });
  }
  return tableReady;
}

const hostOf = (u) => {
  try {
    const x = new URL(u);
    return x.protocol === 'https:' ? x.hostname.toLowerCase() : '';
  } catch {
    return '';
  }
};
const onDomain = (host, domain) => !!host && !!domain && (host === domain || host.endsWith(`.${domain}`));

/** Is this link the company's own page (its domain, or a job system it uses)? */
function ownLink(url, company) {
  const host = hostOf(url);
  if (!host) return false;
  if (onDomain(host, String(company.domain || '').toLowerCase())) return true;
  return SYSTEM_HOSTS.some((h) => onDomain(host, h));
}

const clean = (s, max) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
const dayOk = (s) => /^\d{4}-\d{2}-\d{2}$/.test(String(s || '')) && Number.isFinite(Date.parse(`${s}T00:00:00Z`));
const escapeHtml = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** Pasted text → simple HTML, words untouched: short title lines become headings, "-", "*", "•" or "1." lines lists, the rest paragraphs. */
function textToHtml(text) {
  const LIST = /^([-*•]|\d+[.)])\s+/;
  const heading = (l) => l.length <= 80 && !/[.:;,]$/.test(l) && /^[A-Z]/.test(l) && !LIST.test(l);
  const out = [];
  for (const block of String(text || '').replace(/\r/g, '').split(/\n\s*\n/)) {
    const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
    let para = [];
    let list = [];
    const flush = () => {
      if (para.length) out.push(`<p>${para.map(escapeHtml).join('<br>')}</p>`);
      if (list.length) out.push(`<ul>${list.map((l) => `<li>${escapeHtml(l)}</li>`).join('')}</ul>`);
      para = [];
      list = [];
    };
    lines.forEach((l, i) => {
      if (LIST.test(l)) {
        if (para.length) flush();
        list.push(l.replace(LIST, ''));
      } else if (i === 0 && heading(l) && (lines.length > 1 || block === lines[0])) {
        out.push(`<h3>${escapeHtml(l)}</h3>`);
      } else {
        if (list.length) flush();
        para.push(l);
      }
    });
    flush();
  }
  return out.join('\n');
}

/**
 * Check a staff form and read it the way a feed posting is read.
 * Returns { errors } or { company, posting, result, checkBy }.
 */
async function readForm(body, now = Date.now()) {
  await ensureTable();
  const errors = {};
  const companyId = clean(body.companyId, 80);
  const company = companyId ? await get('SELECT id, name, domain, state FROM jobs_companies WHERE id = ?', [companyId]) : null;
  if (!company || company.state === 'hidden') errors.companyId = 'Choose a company from the list. Add new companies through Pending first.';
  const title = clean(body.title, 200);
  if (title.length < 3) errors.title = "Write the opening's title exactly as the company's page shows it.";
  const pageUrl = clean(body.pageUrl, 1000);
  const applyUrl = clean(body.applyUrl, 1000) || pageUrl;
  if (company) {
    if (!ownLink(pageUrl, company)) errors.pageUrl = `Use the opening's page on ${company.domain || "the company's own site"} or its job system (https).`;
    if (!ownLink(applyUrl, company)) errors.applyUrl = `The Apply link must be on ${company.domain || "the company's own site"} or its job system (https).`;
  }
  const description = String(body.description || '').slice(0, 60000);
  if (description.replace(/\s+/g, ' ').trim().length < 120) errors.description = "Paste the full description from the company's page (at least a few sentences).";
  const places = (Array.isArray(body.places) ? body.places : String(body.places || '').split(/\n|;/)).map((p) => clean(p, 120)).filter(Boolean).slice(0, 20);
  if (!places.length) errors.places = 'Add at least one place, as the page says it (for example "Bengaluru, India" or "Remote, India").';
  const type = body.type ? clean(body.type, 40) : '';
  if (type && !TYPES.includes(type)) errors.type = 'Choose a job type from the list.';
  const workplace = body.workplace ? clean(body.workplace, 10) : '';
  if (workplace && !WORKPLACES.includes(workplace)) errors.workplace = 'Choose On-site, Hybrid or Remote.';
  const payText = clean(body.payText, 300);
  if (payText && !description.includes(payText)) errors.payText = 'Pay must be copied from the description, word for word (or left empty).';
  const closesAt = body.closesAt ? clean(body.closesAt, 10) : '';
  if (closesAt && (!dayOk(closesAt) || Date.parse(`${closesAt}T23:59:59Z`) < now)) errors.closesAt = "Use the page's Apply by date (today or later), or leave it empty.";
  const checkDay = clean(body.checkBy, 10);
  const checkAt = dayOk(checkDay) ? Date.parse(`${checkDay}T23:59:59Z`) : NaN;
  if (!Number.isFinite(checkAt) || checkAt < now || checkAt > now + MAX_CHECK_DAYS * DAY) errors.checkBy = `Pick the day someone will check the page again: within the next ${MAX_CHECK_DAYS} days.`;
  if (Object.keys(errors).length) return { errors };

  const posting = {
    externalId: `staff:${crypto.createHash('sha1').update(applyUrl).digest('hex').slice(0, 20)}`,
    title,
    descriptionHtml: textToHtml(description),
    locations: places,
    workplace: workplace || null,
    typeText: type || null,
    payText: payText || null,
    closesAt: closesAt ? `${closesAt}T23:59:59Z` : null,
    url: pageUrl,
    applyUrl,
    postedAt: null, // the page's date isn't asked: never guessed
  };
  const result = shape(company, SOURCE, posting, now);
  return { company, posting, result, checkBy: new Date(checkAt).toISOString() };
}

/** What the opening will look like, without storing anything. */
async function preview(body, now = Date.now()) {
  const r = await readForm(body, now);
  if (r.errors) return { ok: false, errors: r.errors };
  if (r.result.drop) return { ok: false, errors: { form: `It can't be added: ${r.result.reason}.` } };
  const o = r.result.opening;
  const parse = (s) => {
    try {
      return JSON.parse(s);
    } catch {
      return null;
    }
  };
  return {
    ok: true,
    held: !!r.result.hold,
    heldReason: r.result.hold ? r.result.reason : null,
    opening: {
      title: o.title,
      company: r.company.name,
      field: o.field,
      level: o.level,
      type: o.type,
      workplace: o.workplace,
      places: parse(o.places) || [],
      pay: o.pay_quote ? { min: o.pay_min, max: o.pay_max, currency: o.pay_currency, period: o.pay_period, quote: o.pay_quote } : null,
      experience: o.exp_quote ? { min: o.exp_min, max: o.exp_max, quote: o.exp_quote } : null,
      closesAt: o.closes_at,
      checkBy: r.checkBy,
      applyUrl: o.apply_url,
      trust: o.trust,
      trustReasons: parse(o.trust_reasons) || [],
      sections: (parse(o.sections) || []).map((s) => s.kind || s.title || s).slice(0, 12),
      skills: (parse(o.skills) || []).map((s) => s.name).slice(0, 20),
    },
  };
}

/** Store it. A second add of the same Apply link updates that opening instead. */
async function add(body, user, now = Date.now()) {
  const r = await readForm(body, now);
  if (r.errors) return { ok: false, errors: r.errors };
  if (r.result.drop) return { ok: false, errors: { form: `It can't be added: ${r.result.reason}.` } };
  const at = new Date(now).toISOString();
  const o = r.result.opening;
  // Staff read the page themselves, so a doubtful CSE verdict goes to review
  // like any other; it is not published by hand-waving.
  if (r.result.hold) o.review_state = 'cse';
  const link = await get('SELECT opening_id FROM jobs_opening_sources WHERE source_id = ? AND company_id = ? AND external_id = ?', [SOURCE.id, r.company.id, r.posting.externalId]);
  const { COLS_FOR_MANUAL } = module.exports;
  let id = link?.opening_id || null;
  if (id) {
    await run(`UPDATE jobs_openings SET ${COLS_FOR_MANUAL.map((c) => `${c} = ?`).join(', ')}, last_seen = ?, last_checked = ?, status = 'open', closed_at = NULL, missing_runs = 0, updated_at = ? WHERE id = ?`, [
      ...COLS_FOR_MANUAL.map((c) => o[c] ?? null), at, at, at, id,
    ]);
  } else {
    const cols = [...COLS_FOR_MANUAL, 'first_seen', 'last_seen', 'last_checked', 'status', 'version', 'updated_at'];
    const ins = await run(`INSERT INTO jobs_openings (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`, [...COLS_FOR_MANUAL.map((c) => o[c] ?? null), at, at, at, 'open', 1, at]);
    id = ins.lastID;
    await run(
      'INSERT INTO jobs_opening_sources (opening_id, source_id, company_id, external_id, url, first_seen, last_seen) VALUES (?,?,?,?,?,?,?)',
      [id, SOURCE.id, r.company.id, r.posting.externalId, r.posting.url, at, at],
    );
  }
  await run(
    `INSERT INTO jobs_manual (opening_id, company_id, page_url, added_by, added_at, checked_by, checked_at, check_by, posting)
     VALUES (?,?,?,?,?,?,?,?,?)
     ON CONFLICT(opening_id) DO UPDATE SET page_url = excluded.page_url, checked_by = excluded.checked_by, checked_at = excluded.checked_at, check_by = excluded.check_by, closed_by = NULL, closed_at = NULL, posting = excluded.posting`,
    [id, r.company.id, r.posting.url, user, at, user, at, r.checkBy, JSON.stringify(r.posting)],
  );
  require('./feed').invalidate(true);
  return { ok: true, id, held: !!r.result.hold, updated: !!link };
}

/** Staff opened the page again and it is still there: move the check-by date. */
async function confirm(id, checkByDay, user, now = Date.now()) {
  await ensureTable();
  const row = await get('SELECT opening_id FROM jobs_manual WHERE opening_id = ?', [id]);
  if (!row || !(await get('SELECT id FROM jobs_openings WHERE id = ?', [id]))) return { ok: false, error: 'Not found' };
  const t = dayOk(checkByDay) ? Date.parse(`${checkByDay}T23:59:59Z`) : NaN;
  if (!Number.isFinite(t) || t < now || t > now + MAX_CHECK_DAYS * DAY) return { ok: false, error: `Pick a day within the next ${MAX_CHECK_DAYS} days.` };
  const at = new Date(now).toISOString();
  await run('UPDATE jobs_manual SET checked_by = ?, checked_at = ?, check_by = ?, closed_by = NULL, closed_at = NULL WHERE opening_id = ?', [user, at, new Date(t).toISOString(), id]);
  await run("UPDATE jobs_openings SET status = 'open', closed_at = NULL, last_seen = ?, last_checked = ? WHERE id = ? AND (closes_at IS NULL OR closes_at > ?)", [at, at, id, at]);
  require('./feed').invalidate(true);
  return { ok: true };
}

/** Staff saw it gone from the company's page. */
async function close(id, user, now = Date.now()) {
  await ensureTable();
  const at = new Date(now).toISOString();
  const r = await run('UPDATE jobs_manual SET closed_by = ?, closed_at = ? WHERE opening_id = ?', [user, at, id]);
  if (!r.changes) return { ok: false, error: 'Not found' };
  await run("UPDATE jobs_openings SET status = 'closed', closed_at = ?, last_checked = ? WHERE id = ?", [at, at, id]);
  require('./feed').invalidate(true);
  return { ok: true };
}

/** Hourly: hand-added openings past their Apply by or check-by date leave the feed. */
async function closeExpired(now = Date.now()) {
  await ensureTable();
  const at = new Date(now).toISOString();
  // Two stores: the hand-added rows (core) and their openings (jobs), matched here.
  const manual = await all('SELECT opening_id, check_by FROM jobs_manual WHERE closed_at IS NULL');
  const openings = await require('./keys').openingsByIds(manual.map((m) => m.opening_id), 'id, status, closes_at');
  const due = manual.filter((m) => {
    const o = openings.get(Number(m.opening_id));
    return o && o.status === 'open' && (m.check_by < at || (o.closes_at && o.closes_at < at));
  });
  for (const d of due) await run("UPDATE jobs_openings SET status = 'closed', closed_at = ?, last_checked = ? WHERE id = ? AND status = 'open'", [at, at, d.opening_id]);
  if (due.length) require('./feed').invalidate(true);
  return due.length;
}

/**
 * After the local jobs file was rebuilt: put back every hand-added opening
 * that is still open (not closed by staff) and missing, with its old id, from
 * the posting kept in core. → how many were put back.
 */
async function restoreMissing(now = Date.now()) {
  await ensureTable();
  const manual = await all('SELECT opening_id, company_id, posting, check_by FROM jobs_manual WHERE closed_at IS NULL AND posting IS NOT NULL');
  if (!manual.length) return 0;
  const have = await require('./keys').openingsByIds(manual.map((m) => m.opening_id));
  const at = new Date(now).toISOString();
  const { COLS_FOR_MANUAL } = module.exports;
  let n = 0;
  for (const m of manual) {
    if (have.has(Number(m.opening_id))) continue;
    const company = await get('SELECT id, name, domain, state FROM jobs_companies WHERE id = ?', [m.company_id]);
    let posting;
    try { posting = JSON.parse(m.posting); } catch { continue; }
    if (!company || !posting) continue;
    const r = shape(company, SOURCE, posting, now);
    if (r.drop) continue;
    const o = r.opening;
    if (r.hold) o.review_state = 'cse';
    const cols = ['id', ...COLS_FOR_MANUAL, 'first_seen', 'last_seen', 'last_checked', 'status', 'version', 'updated_at'];
    await run(`INSERT OR IGNORE INTO jobs_openings (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`, [m.opening_id, ...COLS_FOR_MANUAL.map((c) => o[c] ?? null), at, at, at, 'open', 1, at]);
    await run(
      'INSERT OR IGNORE INTO jobs_opening_sources (opening_id, source_id, company_id, external_id, url, first_seen, last_seen) VALUES (?,?,?,?,?,?,?)',
      [m.opening_id, SOURCE.id, company.id, posting.externalId, posting.url, at, at],
    );
    n++;
  }
  if (n) require('./feed').invalidate(true);
  return n;
}

/** For Admin: every hand-added opening, newest first, with who checked it and when. */
async function list() {
  await ensureTable();
  const rows = await all(
    `SELECT opening_id AS id, company_id AS companyId, page_url AS pageUrl, added_by AS addedBy, added_at AS addedAt,
            checked_by AS checkedBy, checked_at AS checkedAt, check_by AS checkBy
       FROM jobs_manual ORDER BY added_at DESC LIMIT 200`,
  );
  const openings = await require('./keys').openingsByIds(rows.map((r) => r.id), 'id, title, status, closes_at, review_state');
  const companies = new Map((await all('SELECT id, name FROM jobs_companies')).map((c) => [c.id, c.name]));
  return rows
    .filter((r) => openings.has(Number(r.id)))
    .map((r) => {
      const o = openings.get(Number(r.id));
      return { ...r, company: companies.get(r.companyId) ?? null, title: o.title, status: o.status, closesAt: o.closes_at, reviewState: o.review_state };
    });
}

/** Registry companies for the form's search box. */
async function searchCompanies(q) {
  await ensureJobsSchema();
  const s = clean(q, 60).toLowerCase();
  if (!s) return [];
  const like = `%${s.replace(/[%_]/g, '')}%`;
  return all(
    `SELECT id, name, domain, kind FROM jobs_companies WHERE state <> 'hidden' AND (lower(name) LIKE ? OR lower(domain) LIKE ? OR id LIKE ?)
      ORDER BY CASE WHEN lower(name) LIKE ? THEN 0 ELSE 1 END, name LIMIT 12`,
    [like, like, like, `${s.replace(/[%_]/g, '')}%`],
  );
}

module.exports = {
  SOURCE, TYPES, WORKPLACES, MAX_CHECK_DAYS, COLS_FOR_MANUAL: require('./pipeline').COLS,
  ensureTable, ownLink, textToHtml, readForm, preview, add, confirm, close, closeExpired, restoreMissing, list, searchCompanies,
};

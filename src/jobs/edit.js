// Jobs: staff correct an opening's details (Admin → Jobs → Edit opening;
// owner's ask, 2026-12-20). Works on every opening, from a feed or added by
// hand: the title, description, places, job type, work mode, pay quote, Apply
// by date and Apply link.
//
// Honest by design (docs/jobs/README.md §5.8 and §19):
//   - the edited opening is read again by the same reader as a feed posting
//     (pipeline.shape), so the CSE check, places, pay, experience, skills and
//     trust are worked out from the new words, never typed in;
//   - students see "Details corrected by Nexora staff on <date>" among the
//     opening's trust reasons;
//   - the employer's version is kept whole (jobs_staff_edits.original) and
//     the previous one in the opening's version history; Restore puts the
//     employer's version back;
//   - the opening keeps the employer's content hash, so the next fetch of an
//     unchanged posting keeps the correction. When the employer changes the
//     posting, their new version is shown and the correction is marked stale
//     for staff (pipeline.updateOpening calls markStale).
'use strict';

const cheerio = require('cheerio');
const { run, get, all } = require('../db');
const { ensureJobsSchema } = require('./schema');
const pipeline = require('./pipeline');
const manual = require('./manual');

const { COLS } = pipeline;
// Columns that stay the employer's: the hash that tells a real change from
// the feed, where it came from and when it was posted.
const KEEP = new Set(['content_hash', 'src_hash', 'reader_v', 'source_id', 'tier', 'company_id', 'posted_at', 'req_id', 'department', 'url']);
const TYPE_LABEL = { fulltime: 'Full time', internship: 'Internship', contract: 'Contract', parttime: 'Part time', apprentice: 'Apprenticeship' };

let ready = null;
function ensureTable() {
  if (!ready) {
    ready = (async () => {
      await ensureJobsSchema();
      await manual.ensureTable();
      await run(`CREATE TABLE IF NOT EXISTS jobs_staff_edits (
        opening_id INTEGER PRIMARY KEY,
        base_hash TEXT,
        original TEXT NOT NULL,
        fields TEXT,
        note TEXT,
        edited_by TEXT,
        edited_at TEXT NOT NULL,
        stale_at TEXT
      )`);
    })().catch((e) => {
      ready = null;
      throw e;
    });
  }
  return ready;
}

const clean = (s, max) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
const dayOk = (s) => /^\d{4}-\d{2}-\d{2}$/.test(String(s || '')) && Number.isFinite(Date.parse(`${s}T00:00:00Z`));
const parse = (s, d) => {
  try {
    return JSON.parse(s) ?? d;
  } catch {
    return d;
  }
};

/** An opening's description as plain text for the editor: headings, lists and paragraphs, no word lost. */
function htmlToText(html) {
  const $ = cheerio.load(`<div id="r">${html || ''}</div>`);
  const out = [];
  const textOf = (el) => $(el).text().replace(/\s+/g, ' ').trim();
  const walk = (el) => {
    $(el).children().each((_, c) => {
      const tag = (c.tagName || '').toLowerCase();
      if (/^h[1-6]$/.test(tag)) out.push(textOf(c), '');
      else if (tag === 'ul' || tag === 'ol') {
        $(c).children('li').each((i, li) => out.push(`${tag === 'ol' ? `${i + 1}.` : '-'} ${textOf(li)}`));
        out.push('');
      } else if (tag === 'p') {
        $(c).find('br').replaceWith('\n');
        const t = $(c).text().split('\n').map((l) => l.replace(/\s+/g, ' ').trim()).filter(Boolean).join('\n');
        if (t) out.push(t, '');
      } else if (['div', 'section', 'article'].includes(tag) && $(c).children().length) walk(c);
      else {
        const t = textOf(c);
        if (t) out.push(t, '');
      }
    });
  };
  walk($('#r'));
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

async function companyOf(id) {
  return get('SELECT id, name, domain, state FROM jobs_companies WHERE id = ?', [id]);
}

async function sourceOf(id) {
  if (id === manual.SOURCE.id) return manual.SOURCE;
  const s = await get('SELECT id, kind, tier, label FROM jobs_sources WHERE id = ?', [id]);
  return s || { id, kind: id, tier: 4, label: id };
}

/** The editor's form for one opening, plus the edit's state. → null when there is no such opening. */
async function load(id) {
  await ensureTable();
  const o = await get('SELECT * FROM jobs_openings WHERE id = ?', [id]);
  if (!o) return null;
  const c = await companyOf(o.company_id);
  const e = await get('SELECT note, edited_by, edited_at, stale_at FROM jobs_staff_edits WHERE opening_id = ?', [id]);
  return {
    id: o.id,
    status: o.status,
    company: c ? { id: c.id, name: c.name, domain: c.domain } : { id: o.company_id, name: o.company_id, domain: null },
    source: o.source_id,
    form: {
      title: o.title,
      description: htmlToText(o.description_html),
      places: parse(o.places, []).map((p) => p.text).filter(Boolean).join('\n'),
      type: TYPE_LABEL[o.type] || '',
      workplace: o.workplace || '',
      payText: o.pay_quote || '',
      closesAt: o.closes_at ? String(o.closes_at).slice(0, 10) : '',
      applyUrl: o.apply_url || '',
    },
    edit: e ? { note: e.note, by: e.edited_by, at: e.edited_at, stale: !!e.stale_at, staleAt: e.stale_at } : null,
  };
}

/** Check the form and read it again like a feed posting. → { errors } | { o, full, company, changed } */
async function read(id, body, now = Date.now()) {
  await ensureTable();
  const full = await get('SELECT * FROM jobs_openings WHERE id = ?', [id]);
  if (!full) return { errors: { form: 'This opening is not there any more.' } };
  const company = await companyOf(full.company_id);
  if (!company) return { errors: { form: "This opening's company is not in the registry." } };
  const errors = {};
  const title = clean(body.title, 200);
  if (title.length < 3) errors.title = 'Write a title of at least 3 characters.';
  const description = String(body.description || '').replace(/\r/g, '').slice(0, 60000);
  if (description.replace(/\s+/g, ' ').trim().length < 120) errors.description = 'Keep the full description (at least a few sentences).';
  const places = String(body.places || '').split(/\n|;/).map((p) => clean(p, 120)).filter(Boolean).slice(0, 20);
  if (!places.length) errors.places = 'Add at least one place (for example "Bengaluru, India" or "Remote, India").';
  const type = clean(body.type, 40);
  if (type && !manual.TYPES.includes(type)) errors.type = 'Choose a job type from the list.';
  const workplace = clean(body.workplace, 10);
  if (workplace && !manual.WORKPLACES.includes(workplace)) errors.workplace = 'Choose On-site, Hybrid or Remote.';
  const payText = clean(body.payText, 300);
  if (payText && !description.replace(/\s+/g, ' ').includes(payText)) errors.payText = 'Pay must be words that appear in the description (or left empty).';
  const closesAt = clean(body.closesAt, 10);
  if (closesAt && !dayOk(closesAt)) errors.closesAt = 'Use a date, or leave it empty.';
  const applyUrl = clean(body.applyUrl, 1000);
  if (!manual.ownLink(applyUrl, company)) errors.applyUrl = `The Apply link must be on ${company.domain || "the company's own site"} or its job system (https).`;
  const note = clean(body.note, 300);
  if (note.length < 5) errors.note = 'Say in a few words what you corrected and why (kept with the edit).';
  if (Object.keys(errors).length) return { errors };

  // An unchanged description keeps the employer's own markup (tables, bold).
  const html = description.trim() === htmlToText(full.description_html) ? full.description_html : manual.textToHtml(description);
  const posting = {
    externalId: `edit:${id}`,
    title,
    descriptionHtml: html,
    locations: places,
    workplace: workplace || null,
    typeText: type || null,
    payText: payText || null,
    closesAt: closesAt ? `${closesAt}T23:59:59Z` : null,
    url: full.url,
    applyUrl,
    postedAt: full.posted_at,
    reqId: full.req_id,
    department: full.department,
  };
  const result = pipeline.shape(company, await sourceOf(full.source_id), posting, now);
  if (result.drop) return { errors: { form: `It can't be saved: ${result.reason}.` } };
  const o = result.opening;
  const changed = [];
  for (const k of ['title', 'description_html', 'places', 'type', 'workplace', 'pay_quote', 'closes_at', 'apply_url']) {
    if (String(full[k] ?? '') !== String(o[k] ?? '')) changed.push(k);
  }
  return { o, full, company, changed, held: !!result.hold, heldReason: result.hold ? result.reason : null, note };
}

/** What the edited opening will look like, storing nothing. */
async function preview(id, body, now = Date.now()) {
  const r = await read(id, body, now);
  if (r.errors) return { ok: false, errors: r.errors };
  const o = r.o;
  return {
    ok: true,
    held: r.held,
    heldReason: r.heldReason,
    changed: r.changed,
    opening: {
      title: o.title,
      company: r.company.name,
      type: o.type,
      workplace: o.workplace,
      places: parse(o.places, []),
      pay: o.pay_quote ? { min: o.pay_min, max: o.pay_max, currency: o.pay_currency, period: o.pay_period, quote: o.pay_quote } : null,
      experience: o.exp_quote ? { min: o.exp_min, max: o.exp_max, quote: o.exp_quote } : null,
      closesAt: o.closes_at,
      applyUrl: o.apply_url,
      skills: parse(o.skills, []).map((s) => s.name).slice(0, 20),
      sections: parse(o.sections, []).map((s) => s.kind || s.title || s).slice(0, 12),
    },
  };
}

const fmtDay = (iso) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });

/** Save a correction. → { ok, id, changed } | { ok: false, errors } */
async function save(id, body, user, now = Date.now()) {
  const r = await read(id, body, now);
  if (r.errors) return { ok: false, errors: r.errors };
  if (!r.changed.length) return { ok: false, errors: { form: 'Nothing changed: edit a field first.' } };
  const at = new Date(now).toISOString();
  const { o, full } = r;
  // The company's version: kept from the first correction, taken afresh when
  // the company has changed the posting since (a stale correction).
  const prev = await get('SELECT original, stale_at FROM jobs_staff_edits WHERE opening_id = ?', [id]);
  const original = prev && !prev.stale_at ? prev.original : JSON.stringify(Object.fromEntries(COLS.map((c) => [c, full[c] ?? null])));

  // Students see that staff corrected it; the reasons are otherwise the reader's.
  const reasons = parse(o.trust_reasons, []).filter((x) => x.id !== 'staff-edit');
  reasons.push({ id: 'staff-edit', points: 0, text: `Details corrected by Nexora staff on ${fmtDay(at)}; the company's own version is kept.` });
  o.trust_reasons = JSON.stringify(reasons);
  // A staff review decision stands; a doubtful CSE verdict waits in Review again.
  if (['approved', 'rejected'].includes(full.review_state)) o.review_state = full.review_state;
  else if (r.held) o.review_state = 'cse';

  const sets = COLS.filter((c) => !KEEP.has(c));
  const fields = {};
  for (const k of r.changed) fields[k] = { was: k === 'description_html' ? null : full[k] ?? null, now: k === 'description_html' ? null : o[k] ?? null };
  await run(
    'INSERT OR IGNORE INTO jobs_opening_versions (opening_id, version, changed_at, fields, description_html) VALUES (?,?,?,?,?)',
    [id, full.version, at, JSON.stringify({ ...fields, staff: { by: user, note: r.note } }), r.changed.includes('description_html') ? full.description_html : null],
  );
  await run(`UPDATE jobs_openings SET ${sets.map((c) => `${c} = ?`).join(', ')}, version = version + 1, updated_at = ? WHERE id = ?`, [...sets.map((c) => o[c] ?? null), at, id]);
  await run(
    `INSERT INTO jobs_staff_edits (opening_id, base_hash, original, fields, note, edited_by, edited_at, stale_at) VALUES (?,?,?,?,?,?,?,NULL)
     ON CONFLICT(opening_id) DO UPDATE SET fields = excluded.fields, note = excluded.note, edited_by = excluded.edited_by, edited_at = excluded.edited_at, stale_at = NULL,
       base_hash = CASE WHEN jobs_staff_edits.stale_at IS NULL THEN jobs_staff_edits.base_hash ELSE excluded.base_hash END,
       original = CASE WHEN jobs_staff_edits.stale_at IS NULL THEN jobs_staff_edits.original ELSE excluded.original END`,
    [id, full.content_hash, original, JSON.stringify(r.changed), r.note, user, at],
  );
  require('./feed').invalidate(true);
  return { ok: true, id, changed: r.changed, held: r.held };
}

/** Put the company's own version back. */
async function restore(id, user, now = Date.now()) {
  await ensureTable();
  const e = await get('SELECT original, stale_at FROM jobs_staff_edits WHERE opening_id = ?', [id]);
  if (!e) return { ok: false, error: 'This opening has no correction to undo.' };
  const at = new Date(now).toISOString();
  if (!e.stale_at) {
    const orig = parse(e.original, null);
    if (!orig) return { ok: false, error: "The company's version could not be read." };
    const full = await get('SELECT * FROM jobs_openings WHERE id = ?', [id]);
    await run(
      'INSERT OR IGNORE INTO jobs_opening_versions (opening_id, version, changed_at, fields, description_html) VALUES (?,?,?,?,?)',
      [id, full.version, at, JSON.stringify({ staff: { by: user, note: 'Restored the company’s own version' } }), full.description_html],
    );
    const sets = COLS.filter((c) => !KEEP.has(c) && c in orig);
    await run(`UPDATE jobs_openings SET ${sets.map((c) => `${c} = ?`).join(', ')}, version = version + 1, updated_at = ? WHERE id = ?`, [...sets.map((c) => orig[c]), at, id]);
  }
  await run('DELETE FROM jobs_staff_edits WHERE opening_id = ?', [id]);
  require('./feed').invalidate(true);
  return { ok: true };
}

/** A correction still in force, with the company's own version as stored: { original } | null. */
async function activeEdit(id) {
  await ensureTable();
  const e = await get('SELECT original FROM jobs_staff_edits WHERE opening_id = ? AND stale_at IS NULL', [id]);
  return e ? { original: parse(e.original, {}) } : null;
}

/** Called by the pipeline when the employer changed an edited posting: their version now shows. */
async function markStale(id, at) {
  await run('UPDATE jobs_staff_edits SET stale_at = ? WHERE opening_id = ? AND stale_at IS NULL', [at, id]).catch(() => {});
}

/** Every correction, newest first (Admin → Jobs → Edited). */
async function list() {
  await ensureTable();
  const edits = await all('SELECT opening_id, fields, note, edited_by, edited_at, stale_at FROM jobs_staff_edits ORDER BY edited_at DESC LIMIT 300');
  if (!edits.length) return [];
  const ids = edits.map((e) => e.opening_id);
  const rows = await all(`SELECT o.id, o.title, o.status, c.name AS company FROM jobs_openings o LEFT JOIN jobs_companies c ON c.id = o.company_id WHERE o.id IN (${ids.map(() => '?').join(',')})`, ids);
  const by = new Map(rows.map((r) => [r.id, r]));
  return edits.map((e) => ({
    id: e.opening_id,
    title: by.get(e.opening_id)?.title ?? '(gone)',
    company: by.get(e.opening_id)?.company ?? null,
    status: by.get(e.opening_id)?.status ?? null,
    changed: parse(e.fields, []),
    note: e.note,
    by: e.edited_by,
    at: e.edited_at,
    stale: !!e.stale_at,
  }));
}

module.exports = { ensureTable, htmlToText, load, preview, save, restore, activeEdit, markStale, list };

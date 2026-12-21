// Jobs: keeping the openings clean (owner, 2026-12-21).
//
// 1. Expired openings leave at once: an opening whose last date has passed is
//    closed on the next sweep (and the feed never shows it in between); one
//    its company stopped listing closes after two reads (pipeline.js).
// 2. Leftovers are removed: openings closed for 60 days and anything stored
//    that is not a technical role are deleted, so the database stays small.
//    Hand-added openings (core keeps their posting) are never deleted here.
// 3. Suspicious openings are flagged for staff (Admin → Jobs → Check), never
//    hidden by a rule on its own: staff keep or remove each one. A removal is
//    kept in core by the opening's lasting key, so a later read of the same
//    posting never brings it back.
'use strict';

const { run, get, all } = require('../db');
const { ensureJobsSchema } = require('./schema');

const DAY = 86400e3;
const CLOSED_KEEP_DAYS = 60;
const OLD_DAYS = 150;
const REPEAT_AT = 12;

// Words that mark the usual job scams: money to apply, or a personal contact
// instead of the company's own system. Matched in the opening's text.
const FLAG_RULES = [
  ['fee', 'Asks for money to apply (a fee, deposit or charges)', /\b(registration|application|processing|training|joining|security|interview|verification|onboarding)\s+(fee|fees|deposit|charges?)\b|\brefundable\s+deposit\b|\bpay\s+(rs\.?|inr|₹)\s?\d/i],
  // An instruction to apply through a chat app, a chat number or handle, or a
  // full personal email address: not a mention of WhatsApp as a product.
  ['contact', 'Asks to apply by WhatsApp, Telegram or a personal email', /\b(apply|send|share|submit|contact|message|reach(?: out)?|connect|ping|dm|text|call)\b[^.]{0,40}\b(on|via|through|at|to|over)\s+(whats\s?app|telegram)\b|\b(whats\s?app|telegram)\b[^.]{0,20}(\+?\d[\d\s-]{8,}\d|@[a-z0-9_]{4,})|\b[a-z0-9._%+-]+@(gmail|yahoo|hotmail|outlook|rediffmail|ymail)\.(com|in|co\.in)\b/i],
  ['money', 'Promises unusual money (earn per day, work from home income)', /\bearn (up to )?(rs\.?|inr|₹|\$)\s?\d[\d,]*\s*(per|\/)\s*(day|hour|week)\b|\b(daily|weekly) (payout|income)\b|\bdata entry\b.*\bwork from home\b/i],
];

// Many real postings end with the company's own warning about scams ("we
// never ask for payment; if you are contacted on WhatsApp, it is fake").
// Those sentences are left out before the rules look for scam signs.
const WARNING = /\b(never|will not|won't|do not|don't|does not|doesn't|not ask|fraud\w*|scam\w*|fake|beware|phishing|impersonat\w*|be (aware|cautious|careful)|if you (are|were|have been) contacted|report (it|this|any)|suspicious|legitimate|official (channels?|email))\b/i;

function withoutWarnings(text) {
  return String(text || '')
    .split(/(?<=[.!?])\s+|\n+/)
    .filter((sentence) => !WARNING.test(sentence))
    .join(' ');
}

/** Flags from the opening's own words and numbers (stored with it at each read). */
function flagsOf(o, text) {
  const out = [];
  const all = String(text || '');
  const t = withoutWarnings(all);
  for (const [id, label, re] of FLAG_RULES) if (re.test(t)) out.push({ id, text: label });
  if (all.replace(/\s+/g, ' ').trim().length < 200) out.push({ id: 'thin', text: 'Description is very short' });
  // Only pay stated in rupees is judged: a foreign salary converted to rupees
  // is often large and is not a sign of anything.
  if (o.pay_currency === 'INR') {
    const top = o.pay_inr_max ?? o.pay_inr_min;
    if (top != null && (top > 1e8 || (o.pay_period === 'year' && top < 6e4 && o.type !== 'internship'))) out.push({ id: 'pay', text: 'Stated pay looks wrong (far above or below normal)' });
  }
  return out;
}

let ready = null;
function ensureTables() {
  if (!ready) {
    ready = (async () => {
      await ensureJobsSchema(); // adds flags, flag_review and close_reason to jobs_openings
      // core: staff's keep/remove decisions, by the opening's lasting key.
      await run(`CREATE TABLE IF NOT EXISTS jobs_flag_decisions (
        opening_key TEXT PRIMARY KEY,
        decision TEXT NOT NULL,
        by TEXT,
        at TEXT NOT NULL
      )`);
    })().catch((e) => {
      ready = null;
      throw e;
    });
  }
  return ready;
}

/** Close every open opening whose last date has passed. → how many. */
async function closePastDeadline(now = Date.now()) {
  await ensureTables();
  const at = new Date(now).toISOString();
  const r = await run(
    "UPDATE jobs_openings SET status = 'closed', closed_at = ?, close_reason = 'deadline', last_checked = ? WHERE status = 'open' AND closes_at IS NOT NULL AND closes_at < ?",
    [at, at, at],
  );
  return r.changes || 0;
}

/** Delete long-closed openings and anything stored that is not a technical role. → counts. */
async function purge(now = Date.now()) {
  await ensureTables();
  const before = new Date(now - CLOSED_KEEP_DAYS * DAY).toISOString();
  const doomed = await all(
    `SELECT id FROM jobs_openings
      WHERE source_id <> 'staff' AND ((status = 'closed' AND closed_at < ?) OR (tech = 0))
      LIMIT 5000`,
    [before],
  );
  const ids = doomed.map((r) => r.id);
  for (let i = 0; i < ids.length; i += 400) {
    const part = ids.slice(i, i + 400);
    const q = part.map(() => '?').join(',');
    await run(`DELETE FROM jobs_opening_versions WHERE opening_id IN (${q})`, part);
    await run(`DELETE FROM jobs_opening_sources WHERE opening_id IN (${q})`, part);
    await run(`DELETE FROM jobs_openings WHERE id IN (${q})`, part);
  }
  return { deleted: ids.length };
}

/**
 * Flags that need more than one opening or the clock: a posting still open
 * long after it was posted, and one company listing the same title many
 * times with no requisition numbers of its own. Added to each opening's stored flags.
 */
async function scanFlags(now = Date.now()) {
  await ensureTables();
  const old = new Date(now - OLD_DAYS * DAY).toISOString();
  const rows = await all(
    `SELECT id, company_id, title_key, posted_at, flags, tier, req_id FROM jobs_openings
      WHERE status = 'open' AND review_state IN ('none','approved') AND flag_review IS NULL`,
  );
  const repeats = new Map();
  // A big employer really does open one title many times, each with its own
  // requisition number in its own job system: that is hiring, not spam.
  const ownRequisition = (r) => r.tier <= 2 && !!r.req_id;
  for (const r of rows) {
    if (ownRequisition(r)) continue;
    const k = `${r.company_id}|${r.title_key}`;
    repeats.set(k, (repeats.get(k) || 0) + 1);
  }
  let changed = 0;
  for (const r of rows) {
    let flags = [];
    try { flags = JSON.parse(r.flags || '[]'); } catch { flags = []; }
    const before = JSON.stringify(flags);
    flags = flags.filter((f) => f.id !== 'old' && f.id !== 'repeat');
    if (r.posted_at && r.posted_at < old) flags.push({ id: 'old', text: `Posted more than ${OLD_DAYS} days ago and still open: check it is still hiring` });
    const n = ownRequisition(r) ? 0 : repeats.get(`${r.company_id}|${r.title_key}`) || 0;
    if (n >= REPEAT_AT) flags.push({ id: 'repeat', text: `The same title is listed ${n} times by this company` });
    const after = JSON.stringify(flags);
    if (after !== before) {
      await run('UPDATE jobs_openings SET flags = ? WHERE id = ?', [flags.length ? after : null, r.id]);
      changed++;
    }
  }
  return { changed };
}

/** Openings waiting for staff's check (Admin → Jobs → Check), newest first. */
async function listFlagged({ limit = 300 } = {}) {
  await ensureTables();
  const rows = await all(
    `SELECT o.id, o.title, o.company_id, c.name AS company, o.flags, o.apply_url, o.url, o.posted_at, o.first_seen, o.closes_at
       FROM jobs_openings o LEFT JOIN jobs_companies c ON c.id = o.company_id
      WHERE o.status = 'open' AND o.review_state IN ('none','approved') AND o.flag_review IS NULL AND o.flags IS NOT NULL AND o.flags <> '[]'
      ORDER BY o.first_seen DESC LIMIT ?`,
    [limit],
  );
  return rows.map((r) => ({ ...r, flags: JSON.parse(r.flags || '[]') }));
}

/** How many openings wait for a check (for the tab's count). */
async function flaggedCount() {
  await ensureTables();
  const r = await get(
    "SELECT COUNT(*) AS n FROM jobs_openings WHERE status = 'open' AND review_state IN ('none','approved') AND flag_review IS NULL AND flags IS NOT NULL AND flags <> '[]'",
  );
  return r?.n || 0;
}

/** Staff decide: keep (it is fine) or remove (it leaves the site for good). */
async function decide(id, decision, by, now = Date.now()) {
  await ensureTables();
  if (!['keep', 'remove'].includes(decision)) return { ok: false, error: 'Choose keep or remove.' };
  const o = await get('SELECT id FROM jobs_openings WHERE id = ?', [id]);
  if (!o) return { ok: false, error: 'Not found' };
  const at = new Date(now).toISOString();
  if (decision === 'keep') await run("UPDATE jobs_openings SET flag_review = 'kept' WHERE id = ?", [id]);
  else await run("UPDATE jobs_openings SET flag_review = 'removed', review_state = 'rejected', status = 'closed', closed_at = ?, close_reason = 'removed by staff' WHERE id = ?", [at, id]);
  const key = await require('./keys').keyOf(id);
  if (key) {
    await run(
      'INSERT INTO jobs_flag_decisions (opening_key, decision, by, at) VALUES (?,?,?,?) ON CONFLICT(opening_key) DO UPDATE SET decision = excluded.decision, by = excluded.by, at = excluded.at',
      [key, decision, String(by || '').slice(0, 60), at],
    );
  }
  require('./feed').invalidate();
  return { ok: true };
}

/** Staff's earlier decisions for one company's postings: Map external id → decision. */
async function decisionsFor(sourceId, companyId) {
  await ensureTables();
  const rows = await all('SELECT opening_key, decision FROM jobs_flag_decisions WHERE opening_key LIKE ?', [`${sourceId}:${companyId}:%`]);
  return new Map(rows.map((r) => [r.opening_key.slice(sourceId.length + companyId.length + 2), r.decision]));
}

/** The upkeep sweep (every housekeeping tick). */
async function sweep(now = Date.now()) {
  const closed = await closePastDeadline(now);
  const flags = await scanFlags(now);
  const purged = await purge(now);
  if (closed || purged.deleted || flags.changed) require('./feed').invalidate();
  return { closed, ...purged, flagged: flags.changed };
}

module.exports = { flagsOf, closePastDeadline, purge, scanFlags, listFlagged, flaggedCount, decide, decisionsFor, sweep, ensureTables, FLAG_RULES, OLD_DAYS, REPEAT_AT };

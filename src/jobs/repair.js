// Jobs: one-time repairs of stored openings when the reader improves.
//
// Descriptions that were stored with escaped tags showing as text ("<p>" on
// the page) are read again from the stored HTML by today's reader
// (text.sanitize unwraps escaped HTML), and their sections rebuilt. Safe to
// run often: an opening whose HTML is already clean is left alone.
'use strict';

const { run, all } = require('../db');
const { sanitize, structure } = require('./text');
const { ensureJobsSchema } = require('./schema');

const LOOKS_ESCAPED = /&(?:amp;)*lt;\/?(?:p|div|span|br|ul|ol|li|b|strong|h[1-6]|table|tr|td)\b/i;

// Let the server answer requests between rows: reading a description is
// cheerio work on the one thread, and 400 in a row blocked the live site.
const breathe = (i) => (i % 4 === 3 ? new Promise((r) => setImmediate(r)) : null);

/** Re-read descriptions that still show escaped tags. → { checked, fixed } */
async function repairDescriptions({ limit = 5000 } = {}) {
  await ensureJobsSchema();
  const rows = await all(
    "SELECT id, description_html FROM jobs_openings WHERE description_html LIKE '%&lt;%' OR description_html LIKE '%&amp;lt;%' LIMIT ?",
    [limit],
  );
  let fixed = 0;
  for (const [i, r] of rows.entries()) {
    await breathe(i);
    if (!LOOKS_ESCAPED.test(r.description_html || '')) continue;
    const html = sanitize(r.description_html);
    if (html === r.description_html) continue;
    await run('UPDATE jobs_openings SET description_html = ?, sections = ? WHERE id = ?', [html, JSON.stringify(structure(html)), r.id]);
    fixed++;
  }
  return { checked: rows.length, fixed };
}

// Every stored description is read again by today's cleaner once, a few
// hundred per housekeeping run, whenever CLEAN_VERSION goes up (2026-12-21:
// escaped blocks inside real HTML, entities escaped twice, empty headings,
// bullets and paragraphs). The words stay the employer's (tests/jobs-text.test.js).
const CLEAN_VERSION = 2;

async function recleanAll({ batch = 400 } = {}) {
  await ensureJobsSchema();
  const get1 = async (k) => (await all('SELECT value FROM jobs_settings WHERE key = ?', [k]))[0]?.value;
  const set1 = (k, v) => run('INSERT INTO jobs_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', [k, String(v)]);
  if (Number(await get1('desc_clean_v')) >= CLEAN_VERSION) return { done: true, fixed: 0 };
  const after = Number(await get1('desc_clean_cursor')) || 0;
  const rows = await all('SELECT id, description_html FROM jobs_openings WHERE id > ? AND description_html IS NOT NULL ORDER BY id LIMIT ?', [after, batch]);
  let fixed = 0;
  for (const [i, r] of rows.entries()) {
    await breathe(i);
    const html = sanitize(r.description_html);
    if (html === r.description_html) continue;
    await run('UPDATE jobs_openings SET description_html = ?, sections = ? WHERE id = ?', [html, JSON.stringify(structure(html)), r.id]);
    fixed++;
  }
  if (rows.length < batch) {
    await set1('desc_clean_v', CLEAN_VERSION);
    await set1('desc_clean_cursor', 0);
    return { done: true, fixed };
  }
  await set1('desc_clean_cursor', rows[rows.length - 1].id);
  return { done: false, fixed };
}

// Experience, level and pay read again from each stored opening's own words
// when the readers improve (2026-12-21: company history like "30+ years" was
// read as experience; "New Grad" titles and "Member of Technical Staff";
// pay ranges with no unit). A figure the job system gave as data (no quote
// of our own reading) is kept as it is.
// 3 (2026-12-21): "L2/L3" in networking titles is not a job level; a
// beginner word in a title no longer beats 3+ stated years.
// 4 (2026-12-22): one exact pay figure is stored as both ends, a floor or a
// top as one; the other readings of READER_VERSION 1 (pipeline.js). Openings
// today's reader has already read in full are left alone.
const FACTS_VERSION = 4;

async function rereadFacts({ batch = 400 } = {}) {
  await ensureJobsSchema();
  const N = require('./normalize');
  const { READER_VERSION } = require('./pipeline');
  const { plainText } = require('./text');
  const get1 = async (k) => (await all('SELECT value FROM jobs_settings WHERE key = ?', [k]))[0]?.value;
  const set1 = (k, v) => run('INSERT INTO jobs_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', [k, String(v)]);
  if (Number(await get1('facts_v')) >= FACTS_VERSION) return { done: true, changed: 0 };
  const after = Number(await get1('facts_cursor')) || 0;
  const rows = await all('SELECT id, title, type, level, exp_min, exp_max, exp_quote, pay_min, pay_max, pay_currency, pay_period, pay_quote, reader_v, description_html FROM jobs_openings WHERE id > ? ORDER BY id LIMIT ?', [after, batch]);
  let changed = 0;
  for (const [i, r] of rows.entries()) {
    await breathe(i);
    if ((r.reader_v ?? 0) >= READER_VERSION) continue;
    const text = plainText(r.description_html || '');
    // Pay that came from our reading of the words (its quote is in the text) is read again; a board's own figure is kept.
    const fromWords = r.pay_quote && text.includes(String(r.pay_quote).trim().slice(0, 40));
    const stored = r.pay_min != null || r.pay_max != null || r.pay_quote ? { min: r.pay_min, max: r.pay_max, currency: r.pay_currency, period: r.pay_period, quote: r.pay_quote } : null;
    const { exp, pay } = N.reconcile(r.title, r.type, N.experience(`${r.title} experience`) || N.experience(text), fromWords ? N.pay(text) : stored);
    const level = N.level(r.title, exp, r.type);
    const set = { exp_min: exp?.min ?? null, exp_max: exp?.max ?? null, exp_quote: exp?.quote ? String(exp.quote).slice(0, 300) : null, level };
    {
      const inr = N.yearlyInr(pay);
      Object.assign(set, { pay_min: pay?.min ?? null, pay_max: pay?.max ?? null, pay_currency: pay?.currency ?? null, pay_period: pay?.period ?? null, pay_quote: pay?.quote ? String(pay.quote).slice(0, 300) : null, pay_inr_min: inr?.min ?? null, pay_inr_max: inr?.max ?? null });
    }
    const differs = Object.entries(set).some(([k, v]) => (r[k] ?? null) !== v && !(k.startsWith('pay_inr') && r[k] === undefined));
    if (!differs) continue;
    const keys = Object.keys(set);
    await run(`UPDATE jobs_openings SET ${keys.map((k) => `${k} = ?`).join(', ')} WHERE id = ?`, [...keys.map((k) => set[k]), r.id]);
    changed++;
  }
  if (rows.length < batch) {
    await set1('facts_v', FACTS_VERSION);
    await set1('facts_cursor', 0);
    return { done: true, changed };
  }
  await set1('facts_cursor', rows[rows.length - 1].id);
  return { done: false, changed };
}

module.exports = { repairDescriptions, recleanAll, rereadFacts, LOOKS_ESCAPED, CLEAN_VERSION, FACTS_VERSION };

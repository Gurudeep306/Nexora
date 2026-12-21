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

/** Re-read descriptions that still show escaped tags. → { checked, fixed } */
async function repairDescriptions({ limit = 5000 } = {}) {
  await ensureJobsSchema();
  const rows = await all(
    "SELECT id, description_html FROM jobs_openings WHERE description_html LIKE '%&lt;%' OR description_html LIKE '%&amp;lt;%' LIMIT ?",
    [limit],
  );
  let fixed = 0;
  for (const r of rows) {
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
  for (const r of rows) {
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

module.exports = { repairDescriptions, recleanAll, LOOKS_ESCAPED, CLEAN_VERSION };

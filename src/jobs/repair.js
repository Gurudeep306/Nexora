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

module.exports = { repairDescriptions, LOOKS_ESCAPED };

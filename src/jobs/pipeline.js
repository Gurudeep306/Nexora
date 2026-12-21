// Jobs: from a source's posting to a stored opening (docs/jobs/README.md §5).
//
//   shape(company, source, posting)  → { opening } | { drop, reason } | { hold, reason, opening }
//   storeRun(company, source, postings, ctx) → counts
//
// Rules this file keeps (§5.8): nothing is guessed — a field the posting does
// not state stays empty; the employer's title and words are kept as written;
// pay is only what the posting states (never a prediction); an opening is
// closed only after two successful fetches in a row no longer list it, never
// because a fetch failed.
'use strict';

const crypto = require('crypto');
const { run, get, all } = require('../db');
const N = require('./normalize');
const { sanitize, structure, plainText } = require('./text');
const { skillsIn } = require('./skills');
const { classify } = require('./cse');
const { minhash, findDuplicate } = require('./dedupe');
const trust = require('./trust');

const MISSING_TO_CLOSE = 2;
const MAX_HTML = 200_000;

const sha = (s) => crypto.createHash('sha256').update(s).digest('hex').slice(0, 32);
const csv = (list) => (list.length ? `,${[...new Set(list)].join(',')},` : null);
const nowIso = () => new Date().toISOString();

/** City key for filters and dedupe: "Bengaluru" → "bengaluru". */
const cityKey = (c) => String(c || '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/**
 * Quick title check before any detail fetch (saves a request per non-CSE job).
 * Returns the classify() verdict on title and department only.
 */
function quickCheck(posting) {
  return classify({ title: posting.title, department: posting.department, text: '' });
}

/** A posting → the opening row we store, or why not. */
function shape(company, source, p, now = Date.now()) {
  const title = N.cleanTitle(p.title);
  if (!title) return { drop: true, reason: 'no title' };
  const rawHtml = String(p.descriptionHtml || '').slice(0, MAX_HTML);
  const html = sanitize(rawHtml);
  const text = plainText(html);
  const verdict = classify({ title, department: p.department, text });
  if (!verdict.keep && verdict.sure) return { drop: true, reason: verdict.reason };

  const places = N.parsePlaces(p.locations || []);
  const codes = [...(p.countryCodes || []), ...(p.countryNames || []).map((n) => N.parsePlace(n).country).filter(Boolean)];
  for (const code of codes) {
    if (code && !places.some((x) => x.country === code)) {
      // The source states the country; places without one take it.
      const blank = places.find((x) => !x.country);
      if (blank) blank.country = code;
      else places.push({ text: code === 'IN' ? 'India' : code, city: null, state: null, country: code, remote: false, hybrid: false });
    }
  }
  const countries = [...new Set(places.map((x) => x.country).filter(Boolean))];
  const workplace = N.workMode(p.workplace, places, text);
  const remote = workplace === 'remote' || places.some((x) => x.remote);
  const type = N.jobType(p.typeText, title) || N.jobType('', text.slice(0, 600)) || null;
  const exp = N.experience(text);
  // Pay: the source's own structured figure first, else the posting's words.
  let pay = null;
  if (p.salary && (p.salary.min || p.salary.max) && p.salary.currency) {
    pay = { min: p.salary.min || null, max: p.salary.max || null, currency: String(p.salary.currency).toUpperCase(), period: p.salary.period || 'year', quote: p.payText || null };
  } else {
    pay = N.pay(`${p.payText || ''}\n${text}`);
  }
  const inr = N.yearlyInr(pay);
  const level = N.level(title, exp, type);
  const sections = structure(html);
  const skills = skillsIn(text).slice(0, 40);
  const titleKey = N.titleKey(title);
  const cityKeys = csv(places.map((x) => (x.city ? cityKey(x.city) : x.remote ? 'remote' : null)).filter(Boolean));

  const t = trust.score({
    tier: source.tier,
    applyUrl: p.applyUrl || p.url,
    postedAt: p.postedAt,
    textLength: text.length,
    places,
    companyDomain: company.domain,
    companyName: company.name,
    sourceLabel: source.label,
    companyConfirmed: company.state !== 'checking',
  }, now);

  const opening = {
    company_id: company.id,
    title,
    title_key: titleKey,
    field: verdict.field || null,
    level,
    type,
    workplace,
    places: JSON.stringify(places.map(({ text: tx, city, state, country, remote: r }) => ({ text: tx, city, state, country, remote: !!r }))),
    countries: csv(countries),
    in_india: countries.includes('IN') ? 1 : 0,
    remote: remote ? 1 : 0,
    city_keys: cityKeys,
    department: p.department ? String(p.department).slice(0, 200) : null,
    pay_min: pay?.min ?? null,
    pay_max: pay?.max ?? null,
    pay_currency: pay?.currency ?? null,
    pay_period: pay?.period ?? null,
    pay_quote: pay?.quote ? String(pay.quote).slice(0, 300) : null,
    pay_inr_min: inr?.min ?? null,
    pay_inr_max: inr?.max ?? null,
    exp_min: exp?.min ?? null,
    exp_max: exp?.max ?? null,
    exp_quote: exp?.quote ? String(exp.quote).slice(0, 300) : null,
    posted_at: p.postedAt || null,
    closes_at: p.closesAt || null,
    apply_url: p.applyUrl || p.url || null,
    url: p.url || null,
    source_id: source.id,
    tier: source.tier,
    req_id: p.reqId || null,
    trust: t.score,
    trust_reasons: JSON.stringify(t.reasons),
    review_state: !verdict.sure ? 'cse' : t.score < trust.PUBLISH ? 'trust' : 'none',
    cse_reason: verdict.reason,
    description_html: html,
    sections: JSON.stringify(sections),
    skills: JSON.stringify(skills.map(({ id, name, group, quote }) => ({ id, name, group, quote }))),
    search_text: [title, company.name, p.department, ...skills.map((s) => s.name), ...places.map((x) => x.text)].filter(Boolean).join(' ').toLowerCase().slice(0, 2000),
    content_hash: sha(JSON.stringify([title, html, places, pay, exp, p.applyUrl, p.closesAt])),
    minhash: minhash(text || title),
  };
  for (const k of ['apply_url', 'url']) if (opening[k] && !/^https:\/\//i.test(opening[k])) opening[k] = null;
  if (!opening.apply_url) return { drop: true, reason: 'no safe apply link' };
  if (!verdict.sure) return { hold: true, reason: verdict.reason, opening };
  return { opening };
}

const COLS = [
  'company_id', 'title', 'title_key', 'field', 'level', 'type', 'workplace', 'places', 'countries', 'in_india', 'remote', 'city_keys',
  'department', 'pay_min', 'pay_max', 'pay_currency', 'pay_period', 'pay_quote', 'pay_inr_min', 'pay_inr_max', 'exp_min', 'exp_max',
  'exp_quote', 'posted_at', 'closes_at', 'apply_url', 'url', 'source_id', 'tier', 'req_id', 'trust', 'trust_reasons', 'review_state',
  'cse_reason', 'description_html', 'sections', 'skills', 'search_text', 'content_hash', 'minhash',
];
// Fields whose change is shown to students as "Updated" (§13.3).
const WATCHED = ['title', 'places', 'pay_min', 'pay_max', 'exp_min', 'exp_max', 'closes_at', 'apply_url', 'type', 'workplace'];

async function insertOpening(o, at) {
  const cols = [...COLS, 'first_seen', 'last_seen', 'last_checked', 'status', 'version', 'updated_at'];
  const vals = [...COLS.map((c) => o[c] ?? null), at, at, at, 'open', 1, at];
  const r = await run(`INSERT INTO jobs_openings (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`, vals);
  return r.lastID;
}

async function updateOpening(row, o, at) {
  if (row.content_hash === o.content_hash) {
    await run("UPDATE jobs_openings SET last_seen = ?, last_checked = ?, missing_runs = 0, status = CASE WHEN status = 'closed' THEN 'open' ELSE status END, closed_at = NULL WHERE id = ?", [at, at, row.id]);
    return false;
  }
  const full = await get('SELECT * FROM jobs_openings WHERE id = ?', [row.id]);
  const changed = {};
  for (const k of WATCHED) if (String(full[k] ?? '') !== String(o[k] ?? '')) changed[k] = { was: full[k] ?? null, now: o[k] ?? null };
  const descChanged = full.description_html !== o.description_html;
  await run(
    'INSERT OR IGNORE INTO jobs_opening_versions (opening_id, version, changed_at, fields, description_html) VALUES (?,?,?,?,?)',
    [row.id, full.version, at, JSON.stringify(changed), descChanged ? full.description_html : null],
  );
  // A staff decision (review_state 'approved'/'rejected') survives an update.
  const keepReview = ['approved', 'rejected'].includes(full.review_state);
  const sets = COLS.filter((c) => !(keepReview && c === 'review_state'));
  await run(
    `UPDATE jobs_openings SET ${sets.map((c) => `${c} = ?`).join(', ')}, last_seen = ?, last_checked = ?, missing_runs = 0, status = 'open', closed_at = NULL, version = version + 1, updated_at = ? WHERE id = ?`,
    [...sets.map((c) => o[c] ?? null), at, at, at, row.id],
  );
  // The company changed a posting staff had corrected: its new version shows,
  // and the correction is marked for staff to look at again (src/jobs/edit.js).
  await require('./edit').markStale(row.id, at);
  return true;
}

/**
 * Store one successful fetch of one source for one company.
 * `postings` are shaped already: [{ posting, result }] where result is shape()'s.
 */
async function storeRun(company, source, shaped, { at = nowIso(), keep = [] } = {}) {
  const counts = { seen: shaped.length, kept: 0, added: 0, updated: 0, closed: 0, held: 0, joined: 0 };
  const open = await all(
    "SELECT id, req_id, title_key, city_keys, minhash, content_hash, source_id FROM jobs_openings WHERE company_id = ? AND status = 'open'",
    [company.id],
  );
  const links = await all('SELECT opening_id, external_id FROM jobs_opening_sources WHERE source_id = ? AND company_id = ?', [source.id, company.id]);
  const byExternal = new Map(links.map((l) => [l.external_id, l.opening_id]));
  const byId = new Map(open.map((o) => [o.id, o]));
  const seenIds = new Set(keep);

  for (const { posting, result } of shaped) {
    if (result.drop) continue;
    const o = result.opening;
    if (result.hold) {
      o.review_state = 'cse';
      counts.held++;
    }
    counts.kept++;
    const ext = String(posting.externalId);
    let id = byExternal.get(ext);
    let row = id ? byId.get(id) || (await get('SELECT id, content_hash FROM jobs_openings WHERE id = ?', [id])) : null;
    if (!row) {
      // Openings already seen in this run count too: one feed often lists a job
      // twice (once per city, or a repost with the same requisition id).
      // A different posting from the same feed is never joined unless the
      // company gave both the same requisition id: companies often post the
      // same title many times (one per team or skill), each its own job.
      const candidates = open.filter((x) => x.source_id !== source.id || (o.req_id && x.req_id === o.req_id));
      const dup = findDuplicate(o, candidates);
      if (dup) {
        id = dup.row.id;
        counts.joined++;
        // The better source (lower tier number) gives the opening its fields;
        // a weaker one only confirms it is still listed.
        const cur = await get('SELECT tier FROM jobs_openings WHERE id = ?', [id]);
        if (cur && source.tier < cur.tier) row = dup.row;
        else await run('UPDATE jobs_openings SET last_seen = ?, last_checked = ?, missing_runs = 0 WHERE id = ?', [at, at, id]);
      }
    }
    if (!id) {
      id = await insertOpening(o, at);
      counts.added++;
      open.push({ id, req_id: o.req_id, title_key: o.title_key, city_keys: o.city_keys, minhash: o.minhash, content_hash: o.content_hash, source_id: source.id });
    } else if (row) {
      if (await updateOpening(row, o, at)) counts.updated++;
    }
    seenIds.add(id);
    await run(
      `INSERT INTO jobs_opening_sources (opening_id, source_id, company_id, external_id, url, first_seen, last_seen)
       VALUES (?,?,?,?,?,?,?)
       ON CONFLICT(source_id, company_id, external_id) DO UPDATE SET opening_id = excluded.opening_id, url = excluded.url, last_seen = excluded.last_seen`,
      [id, source.id, company.id, ext, posting.url || null, at, at],
    );
  }

  // Openings this source listed before and does not list now.
  const gone = links.filter((l) => !seenIds.has(l.opening_id));
  for (const l of gone) {
    const o = byId.get(l.opening_id);
    if (!o) continue;
    // Still listed by another source of the same company? Then it is not gone.
    const other = await get(
      'SELECT 1 AS y FROM jobs_opening_sources WHERE opening_id = ? AND source_id <> ? AND last_seen > ?',
      [l.opening_id, source.id, new Date(Date.parse(at) - 26 * 3600e3).toISOString()],
    );
    if (other) continue;
    const r = await get('SELECT missing_runs FROM jobs_openings WHERE id = ?', [l.opening_id]);
    const missing = (r?.missing_runs || 0) + 1;
    if (missing >= MISSING_TO_CLOSE) {
      await run("UPDATE jobs_openings SET missing_runs = ?, status = 'closed', closed_at = ?, last_checked = ? WHERE id = ? AND status = 'open'", [missing, at, at, l.opening_id]);
      counts.closed++;
    } else {
      await run('UPDATE jobs_openings SET missing_runs = ?, last_checked = ? WHERE id = ?', [missing, at, l.opening_id]);
    }
  }
  return counts;
}

module.exports = { shape, quickCheck, storeRun, cityKey, MISSING_TO_CLOSE, COLS };

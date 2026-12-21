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
const { familyOf } = require('./families');
const { minhash, findDuplicate } = require('./dedupe');
const trust = require('./trust');

const MISSING_TO_CLOSE = 2;
const MAX_HTML = 200_000;
// Goes up when the readers (normalize.js) improve: every stored opening is then
// read again once, quietly, as its company is next fetched.
// 1 (2026-12-22): every city of a list, places abroad with Indian names, contract
// titles, company money read as pay, levels such as "Engineer II".
const READER_VERSION = 1;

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
  const fam = familyOf({ title: posting.title, department: posting.department, text: '' });
  // A title that names a non-technical family is surely not one; "Other"
  // (no rule placed it) is read in full, and the description decides.
  if (fam.tech) return { keep: true, sure: true, family: fam.family };
  if (fam.family === 'other') return { keep: false, sure: false, family: null };
  return { keep: false, sure: true, family: fam.family };
}

/** A posting → the opening row we store, or why not. */
function shape(company, source, p, now = Date.now()) {
  const title = N.cleanTitle(p.title);
  if (!title) return { drop: true, reason: 'no title' };
  const rawHtml = String(p.descriptionHtml || '').slice(0, MAX_HTML);
  const html = sanitize(rawHtml);
  const text = plainText(html);
  // Technical roles only (owner, 2026-12-21: every role would make the
  // database too big and the site slow on a 1 GB server). The family says
  // which technical area (software, data and AI, IT and security, hardware);
  // the CSE field narrows software roles further.
  const fam = familyOf({ title, department: p.department, text });
  if (!fam.tech) return { drop: true, reason: `not a technical role (${fam.familyLabel.toLowerCase()})` };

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
  const type = N.jobType(p.typeText, title) || N.typeInText(text) || null;
  // The years a title itself states ("Java Developer (3-5 years)") come first.
  let exp = N.experience(`${title} experience`) || N.experience(text);
  // Pay: the source's own structured figure first, else the posting's words.
  let pay = null;
  if (p.salary && (p.salary.min || p.salary.max) && p.salary.currency) {
    pay = { min: p.salary.min || null, max: p.salary.max || null, currency: String(p.salary.currency).toUpperCase(), period: p.salary.period || 'year', quote: p.payText || null };
  } else {
    pay = N.pay(`${p.payText || ''}\n${text}`);
  }
  // Contradictions settled by the clearer fact (src/jobs/normalize.js reconcile).
  ({ exp, pay } = N.reconcile(title, type, exp, pay));
  const inr = N.yearlyInr(pay);
  const level = N.level(title, exp, type, p.levelText);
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

  // What the company itself published, apart from how today's reader reads it:
  // only a change here is shown to students as "Updated" (updateOpening).
  const srcHash = sha(JSON.stringify([title, html, p.locations || [], p.salary || null, p.payText || null, p.applyUrl || p.url || null, p.closesAt || null, p.typeText || null, p.workplace || null]));

  const opening = {
    company_id: company.id,
    title,
    title_key: titleKey,
    field: fam.field || null,
    family: fam.family,
    tech: fam.tech ? 1 : 0,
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
    review_state: t.score < trust.PUBLISH ? 'trust' : 'none',
    cse_reason: fam.reason,
    description_html: html,
    sections: JSON.stringify(sections),
    skills: JSON.stringify(skills.map(({ id, name, group, quote }) => ({ id, name, group, quote }))),
    search_text: [title, company.name, fam.familyLabel, p.department, ...skills.map((s) => s.name), ...places.map((x) => x.text)].filter(Boolean).join(' ').toLowerCase().slice(0, 600),
    content_hash: sha(`${srcHash}:${READER_VERSION}`),
    src_hash: srcHash,
    reader_v: READER_VERSION,
    minhash: minhash(text || title),
  };
  // Signs of a scam or a broken posting, for staff to check (src/jobs/upkeep.js).
  const flags = require('./upkeep').flagsOf(opening, text);
  opening.flags = flags.length ? JSON.stringify(flags) : null;
  for (const k of ['apply_url', 'url']) if (opening[k] && !/^https:\/\//i.test(opening[k])) opening[k] = null;
  if (!opening.apply_url) return { drop: true, reason: 'no safe apply link' };
  return { opening };
}

const COLS = [
  'company_id', 'title', 'title_key', 'field', 'family', 'tech', 'flags', 'level', 'type', 'workplace', 'places', 'countries', 'in_india', 'remote', 'city_keys',
  'department', 'pay_min', 'pay_max', 'pay_currency', 'pay_period', 'pay_quote', 'pay_inr_min', 'pay_inr_max', 'exp_min', 'exp_max',
  'exp_quote', 'posted_at', 'closes_at', 'apply_url', 'url', 'source_id', 'tier', 'req_id', 'trust', 'trust_reasons', 'review_state',
  'cse_reason', 'description_html', 'sections', 'skills', 'search_text', 'content_hash', 'minhash', 'src_hash', 'reader_v',
];
// Fields whose change is shown to students as "Updated" (§13.3).
const WATCHED = ['title', 'places', 'pay_min', 'pay_max', 'exp_min', 'exp_max', 'closes_at', 'apply_url', 'type', 'workplace'];

async function insertOpening(o, at) {
  const cols = [...COLS, 'first_seen', 'last_seen', 'last_checked', 'status', 'version', 'updated_at', 'flag_review'];
  const vals = [...COLS.map((c) => o[c] ?? null), at, at, at, 'open', 1, at, o.flag_review || null];
  const r = await run(`INSERT INTO jobs_openings (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`, vals);
  return r.lastID;
}

async function updateOpening(row, o, at, { deferSeen = false } = {}) {
  if (row.content_hash === o.content_hash) {
    // Unchanged and open: the caller marks it seen with the others in one
    // statement (storeRun); a closed one that is listed again reopens now.
    if (deferSeen && row.status !== 'closed') return false;
    await run("UPDATE jobs_openings SET last_seen = ?, last_checked = ?, missing_runs = 0, status = CASE WHEN status = 'closed' THEN 'open' ELSE status END, closed_at = NULL WHERE id = ?", [at, at, row.id]);
    return false;
  }
  const full = await get('SELECT * FROM jobs_openings WHERE id = ?', [row.id]);
  // Did the company change its posting, or only our reading of it? Rows stored
  // before src_hash existed are compared by their own words.
  const edit = await require('./edit').activeEdit(row.id);
  const was = edit ? edit.original : full;
  const same = full.src_hash
    ? full.src_hash === o.src_hash
    : ['title', 'description_html', 'apply_url', 'closes_at'].every((k) => String(was[k] ?? '') === String(o[k] ?? ''));
  if (same) {
    // Our reading only: the facts are corrected quietly, with no "Updated" mark.
    // A staff correction stays as staff wrote it.
    const sets = edit ? ['content_hash', 'src_hash', 'reader_v'] : COLS.filter((c) => !(['approved', 'rejected'].includes(full.review_state) && c === 'review_state'));
    await run(
      `UPDATE jobs_openings SET ${sets.map((c) => `${c} = ?`).join(', ')}, last_seen = ?, last_checked = ?, missing_runs = 0, status = 'open', closed_at = NULL WHERE id = ?`,
      [...sets.map((c) => o[c] ?? null), at, at, row.id],
    );
    return false;
  }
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
  const links = await all('SELECT opening_id, external_id, url, src_updated FROM jobs_opening_sources WHERE source_id = ? AND company_id = ?', [source.id, company.id]);
  const byExternal = new Map(links.map((l) => [l.external_id, l.opening_id]));
  const linkUrl = new Map(links.map((l) => [l.external_id, l.url]));
  const linkUpdated = new Map(links.map((l) => [l.external_id, l.src_updated]));
  // Unchanged openings and links are marked seen together at the end, a few
  // hundred per statement, instead of two writes per posting per run.
  const seenOpenings = [];
  const seenLinks = [];
  // Staff removed or kept some of these postings before (Admin → Jobs → Check).
  const decisions = await require('./upkeep').decisionsFor(source.id, company.id);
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
    let row = id ? byId.get(id) || (await get('SELECT id, content_hash, status FROM jobs_openings WHERE id = ?', [id])) : null;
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
      const decided = decisions.get(ext);
      if (decided === 'remove') continue; // staff removed this posting: it never comes back
      if (decided === 'keep') o.flag_review = 'kept';
      id = await insertOpening(o, at);
      counts.added++;
      open.push({ id, req_id: o.req_id, title_key: o.title_key, city_keys: o.city_keys, minhash: o.minhash, content_hash: o.content_hash, source_id: source.id });
    } else if (row) {
      if (await updateOpening(row, o, at, { deferSeen: true })) counts.updated++;
      else if (row.status !== 'closed') seenOpenings.push(id);
    }
    seenIds.add(id);
    const updatedAt = posting.updatedAt || null;
    if (byExternal.get(ext) === id && (linkUrl.get(ext) || null) === (posting.url || null) && (linkUpdated.get(ext) || null) === updatedAt) {
      seenLinks.push(ext);
    } else {
      // src_updated: the source's own "updated" time, so the detail is read
      // again only when it changes (run.js fetchDetails).
      await run(
        `INSERT INTO jobs_opening_sources (opening_id, source_id, company_id, external_id, url, first_seen, last_seen, src_updated)
         VALUES (?,?,?,?,?,?,?,?)
         ON CONFLICT(source_id, company_id, external_id) DO UPDATE SET opening_id = excluded.opening_id, url = excluded.url, last_seen = excluded.last_seen, src_updated = excluded.src_updated`,
        [id, source.id, company.id, ext, posting.url || null, at, at, updatedAt],
      );
      linkUpdated.set(ext, updatedAt);
      byExternal.set(ext, id);
      linkUrl.set(ext, posting.url || null);
    }
  }
  for (let i = 0; i < seenOpenings.length; i += 400) {
    const part = seenOpenings.slice(i, i + 400);
    await run(`UPDATE jobs_openings SET last_seen = ?, last_checked = ?, missing_runs = 0 WHERE id IN (${part.map(() => '?').join(',')})`, [at, at, ...part]);
  }
  for (let i = 0; i < seenLinks.length; i += 400) {
    const part = seenLinks.slice(i, i + 400);
    await run(`UPDATE jobs_opening_sources SET last_seen = ? WHERE source_id = ? AND company_id = ? AND external_id IN (${part.map(() => '?').join(',')})`, [at, source.id, company.id, ...part]);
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

module.exports = { READER_VERSION, shape, quickCheck, storeRun, cityKey, MISSING_TO_CLOSE, COLS };

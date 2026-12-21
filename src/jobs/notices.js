// Jobs: PSU and government recruitment notices (docs/jobs/README.md §6).
//
// Each body in content/jobs/notice-bodies.json has its own page listing its
// notices. About once an hour that page is read: only its links and their
// words are kept, and the list is hashed, so an unchanged page costs nothing.
// A new link whose words name recruitment and a CSE post ("Engineer",
// "Scientist", "IT", "Computer", "Executive Trainee", an advertisement…) is
// kept as a notice. A PDF is read with unpdf (already a server dependency) for
// its facts: the advertisement number, the posts and disciplines, the last
// date, the GATE year and paper. Nothing is published by itself: every notice
// waits for staff (Admin → Jobs → Notices), with the PDF beside the facts,
// because these are few, matter most to GATE students and must be exactly right.
// Approved, a notice becomes an opening of the body's company (kind psu or
// govt, tier 3 "From the official notice") whose Apply link is the notice.
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const cheerio = require('cheerio');
const { getText, getBuffer } = require('./net');
const { run, get, all } = require('../db');
const { ensureJobsSchema } = require('./schema');
const { sanitize, structure, plainText } = require('./text');

const FILE = path.join(__dirname, '../../content/jobs/notice-bodies.json');
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex').slice(0, 32);

function bodies() {
  return JSON.parse(fs.readFileSync(FILE, 'utf8')).bodies || [];
}

const RECRUIT = /\b(recruit\w*|advertisement|advt\.?|vacanc\w*|engagement|notification|employment notice|walk[- ]?in|apply online|selection of)\b/i;
const CSE_POST = /\b(engineer\w*|scientist|executive trainee|graduate trainee|management trainee|computer|software|information technology|\bit\b|i\.t\.|cse|data|cyber|programmer|technical officer|specialist officer|gate[- ]?20\d\d)\b/i;
const NOT_THIS = /\b(result|answer key|admit card|call letter|corrigendum|shortlist|interview schedule|tender|e-?auction|rti|annual report|archive)\b/i;

const onDomain = (url, domain) => {
  try {
    const h = new URL(url).hostname.toLowerCase();
    return h === domain || h.endsWith(`.${domain}`);
  } catch {
    return false;
  }
};

/**
 * The links of a notices page that look like CSE recruitment: [{ title, url, pdf }].
 * Only https links on the body's own domain; a result or an admit card is not a notice.
 */
function noticeLinks(html, pageUrl, domain) {
  const $ = cheerio.load(html);
  const seen = new Set();
  const out = [];
  $('a[href]').each((_, el) => {
    const $a = $(el);
    // The link's own words, or the row it sits in when the link says only "Click here".
    let title = $a.text().replace(/\s+/g, ' ').trim();
    if (title.length < 12) title = $a.closest('tr,li,p,div').first().text().replace(/\s+/g, ' ').trim() || title;
    title = title.slice(0, 300);
    let url;
    try {
      url = new URL($a.attr('href'), pageUrl).toString();
    } catch {
      return;
    }
    url = url.replace(/^http:/i, 'https:').replace(/#.*$/, '');
    if (!/^https:\/\//.test(url) || !onDomain(url, domain) || seen.has(url)) return;
    if (!RECRUIT.test(title) && !/advt|recruit|career|vacanc/i.test(url)) return;
    if (!CSE_POST.test(title) || NOT_THIS.test(title)) return;
    seen.add(url);
    out.push({ title, url, pdf: /\.pdf(\?|$)/i.test(url) });
  });
  return out;
}

const MONTHS = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };
const validDay = (y, mo, d) => {
  const x = new Date(Date.UTC(y, mo, d));
  return x.getUTCFullYear() === y && x.getUTCMonth() === mo && x.getUTCDate() === d;
};
function parseDate(s) {
  const t = String(s).trim();
  const m0 = /^(\d{1,2})[./-](\d{1,2})[./-](20\d\d)$/.exec(t);
  if (m0 && !validDay(+m0[3], +m0[2] - 1, +m0[1])) return null;
  let m = /^(\d{1,2})[./-](\d{1,2})[./-](20\d\d)$/.exec(t);
  if (m) return new Date(Date.UTC(+m[3], +m[2] - 1, +m[1], 18, 29)).toISOString(); // end of that day in India
  m = /^(\d{1,2})(?:st|nd|rd|th)?\s+([a-z]{3})[a-z]*,?\s+(20\d\d)$/i.exec(t);
  if (m && MONTHS[m[2].toLowerCase()] != null) return new Date(Date.UTC(+m[3], MONTHS[m[2].toLowerCase()], +m[1], 18, 29)).toISOString();
  return null;
}

/**
 * Facts a notice's text states, each with the words it came from:
 * { advert, lastDate, gate: { year, paper }, posts: [...], cse: bool, quotes }.
 * Rules only; anything not found stays out (§5.8).
 */
function readNotice(text) {
  const t = plainText(text).replace(/\s+/g, ' ');
  const out = { quotes: {} };
  let m = /\b(?:advt\.?|advertisement)\s*(?:no\.?|number)?\s*[:.-]?\s*([A-Z0-9][A-Z0-9/().-]{2,40})/i.exec(t);
  if (m) {
    out.advert = m[1].replace(/[.,)]+$/, '');
    out.quotes.advert = m[0];
  }
  const DATE = '(\\d{1,2}[./-]\\d{1,2}[./-]20\\d\\d|\\d{1,2}(?:st|nd|rd|th)?\\s+[A-Za-z]{3,9},?\\s+20\\d\\d)';
  m = new RegExp(`(?:last|closing)\\s+date[^0-9]{0,60}?${DATE}`, 'i').exec(t);
  if (m) {
    const d = parseDate(m[1]);
    if (d) {
      out.lastDate = d;
      out.quotes.lastDate = m[0];
    }
  }
  m = /\bGATE[- ]?(20\d\d)\b[^.]{0,80}?\b(CS|CSE|computer science(?: and information technology)?)\b/i.exec(t) || /\bGATE[- ]?(20\d\d)\b/i.exec(t);
  if (m) {
    out.gate = { year: +m[1], paper: m[2] ? 'CS' : null };
    out.quotes.gate = m[0];
  }
  out.cse = /\b(computer science|computer engineering|information technology|software)\b/i.test(t) || /\b(CSE|IT)\b/.test(t) || /any (branch|discipline) of engineering/i.test(t);
  const posts = new Set();
  for (const p of t.matchAll(/\b((?:Graduate Engineer|Executive|Graduate|Management|Engineer) Trainee|Scientist\s*['‘’"]?\s*[A-Z]?['’"]?|Scientist\/Engineer\s*['‘’"]?\s*SC['’"]?|Junior Executive|Assistant (?:Software )?Engineer|Probationary Engineer|Specialist Officer|Project Engineer|Technical Officer|Research Engineer)\b[^.]{0,40}?\(?(Computer Science|Information Technology|IT|CS|CSE)\)?/gi)) {
    posts.add(p[0].replace(/\s+/g, ' ').trim().slice(0, 120));
    if (posts.size >= 8) break;
  }
  out.posts = [...posts];
  return out;
}

async function pdfText(buffer) {
  const { getDocumentProxy, extractText } = await import('unpdf');
  const pdf = await getDocumentProxy(new Uint8Array(buffer));
  const { text } = await extractText(pdf, { mergePages: true });
  return String(text || '');
}

/** Read one body's notices page; new CSE notices wait for staff. → { ok, found, added, error? } */
async function watchBody(body, { fetchText = getText, fetchBuffer = getBuffer } = {}) {
  await ensureJobsSchema();
  const at = new Date().toISOString();
  try {
    const page = await fetchText(body.page, { timeoutMs: 20000, maxBytes: 3 * 1024 * 1024 });
    const links = noticeLinks(page.text, page.url || body.page, body.domain);
    const hash = sha(JSON.stringify(links.map((l) => [l.url, l.title])));
    const prev = await get('SELECT list_hash FROM jobs_watch WHERE body_id = ?', [body.id]);
    await run(
      `INSERT INTO jobs_watch (body_id, list_hash, checked_at, changed_at, last_error) VALUES (?,?,?,?,NULL)
       ON CONFLICT(body_id) DO UPDATE SET list_hash = excluded.list_hash, checked_at = excluded.checked_at,
         changed_at = CASE WHEN jobs_watch.list_hash = excluded.list_hash THEN jobs_watch.changed_at ELSE excluded.changed_at END, last_error = NULL`,
      [body.id, hash, at, at],
    );
    if (prev?.list_hash === hash) return { ok: true, found: links.length, added: 0 };
    let added = 0;
    for (const l of links) {
      const id = sha(`${body.id}|${l.url}`);
      if (await get('SELECT 1 AS y FROM jobs_notices WHERE id = ?', [id])) continue;
      let extracted = { scanned: false };
      if (l.pdf) {
        try {
          const buf = (await fetchBuffer(l.url, { maxBytes: 15 * 1024 * 1024, timeoutMs: 45000 })).body;
          const text = await pdfText(buf);
          if (text.replace(/\s/g, '').length < 200) extracted = { scanned: true };
          else extracted = { ...readNotice(text), text: text.slice(0, 60000) };
        } catch (e) {
          extracted = { error: String(e.message || e).slice(0, 200) };
        }
      } else {
        extracted = readNotice(l.title);
      }
      await run('INSERT INTO jobs_notices (id, body_id, title, url, pdf_url, found_at, extracted, state) VALUES (?,?,?,?,?,?,?,?)', [
        id, body.id, l.title, l.url, l.pdf ? l.url : null, at, JSON.stringify(extracted), 'new',
      ]);
      added++;
    }
    return { ok: true, found: links.length, added };
  } catch (e) {
    const error = `${e.code || ''} ${e.message || e}`.trim().slice(0, 300);
    await run(
      `INSERT INTO jobs_watch (body_id, checked_at, last_error) VALUES (?,?,?)
       ON CONFLICT(body_id) DO UPDATE SET checked_at = excluded.checked_at, last_error = excluded.last_error`,
      [body.id, at, error],
    );
    return { ok: false, found: 0, added: 0, error };
  }
}

let lastAll = 0;
/** Every body, at most once an hour (called from the fetcher's tick). */
async function watchAll({ force = false } = {}) {
  if (!force && Date.now() - lastAll < 3600e3) return { skipped: true };
  lastAll = Date.now();
  const results = {};
  for (const b of bodies()) results[b.id] = await watchBody(b);
  return results;
}

/** Make sure a body has its company row (kind psu or govt), so its notices join the feed. */
async function bodyCompany(body) {
  const at = new Date().toISOString();
  await run(
    `INSERT INTO jobs_companies (id, name, domain, kind, careers_url, ats_kind, ats, india, state, created_at, updated_at)
     VALUES (?,?,?,?,?,'notice','[]',1,'live',?,?)
     ON CONFLICT(id) DO UPDATE SET name = excluded.name, domain = excluded.domain, kind = excluded.kind, careers_url = excluded.careers_url`,
    [`gov-${body.id}`, body.name, body.domain, body.kind, body.page, at, at],
  );
  return `gov-${body.id}`;
}

/**
 * Staff approve a notice: it becomes an opening (tier 3, already reviewed).
 * `edits` may correct the title, the last date and the place.
 */
async function publishNotice(id, edits = {}, by = null) {
  const n = await get('SELECT * FROM jobs_notices WHERE id = ?', [id]);
  if (!n) return null;
  const body = bodies().find((b) => b.id === n.body_id);
  if (!body) throw new Error('This body is no longer on the list.');
  if (!onDomain(n.url, body.domain)) throw new Error("The notice is not on the body's own site.");
  const x = JSON.parse(n.extracted || '{}');
  const companyId = await bodyCompany(body);
  const title = String(edits.title || n.title).slice(0, 200);
  const closes = edits.closesAt ? new Date(edits.closesAt).toISOString() : x.lastDate || null;
  const facts = [
    x.advert ? `<li><strong>Advertisement:</strong> ${escapeHtml(x.advert)}</li>` : '',
    x.posts?.length ? `<li><strong>Posts named for CSE/IT:</strong> ${x.posts.map(escapeHtml).join('; ')}</li>` : '',
    x.gate ? `<li><strong>GATE:</strong> ${x.gate.year}${x.gate.paper ? ` (${x.gate.paper})` : ''}</li>` : '',
    closes ? `<li><strong>Last date:</strong> ${new Date(closes).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' })}</li>` : '',
  ].join('');
  const intro = `<p>${escapeHtml(body.name)} has published a recruitment notice: <strong>${escapeHtml(title)}</strong>. Read the full notice before you apply; it is the only authority on eligibility, dates and fees.</p>`;
  const textPart = x.text ? `<h3>From the notice</h3>${sanitize(`<p>${escapeHtml(x.text.slice(0, 20000)).replace(/\n{2,}/g, '</p><p>').replace(/\n/g, '<br>')}</p>`)}` : '';
  const html = sanitize(`${intro}${facts ? `<h3>Key facts from the notice</h3><ul>${facts}</ul>` : ''}${textPart}`);
  const at = new Date().toISOString();
  const row = {
    company_id: companyId, title, title_key: title.toLowerCase(), field: 'software', level: 'entry', type: 'fulltime', workplace: 'onsite',
    places: JSON.stringify([{ text: 'India', city: null, state: null, country: 'IN', remote: false }]), countries: ',IN,', in_india: 1, remote: 0,
    city_keys: null, department: x.gate ? `Through GATE ${x.gate.year}` : body.via || null, posted_at: n.found_at, closes_at: closes,
    apply_url: n.url, url: n.url, source_id: 'notice', tier: 3, req_id: x.advert || null, trust: 85,
    trust_reasons: JSON.stringify([{ id: 'notice', points: 40, text: `From ${body.name}'s official notice` }, { id: 'company', points: 15, text: 'Checked by Nexora staff' }, { id: 'apply-own', points: 15, text: `Notice on ${body.domain}` }]),
    review_state: 'approved', cse_reason: 'staff approved notice', description_html: html, sections: JSON.stringify(structure(html)),
    skills: '[]', search_text: `${title} ${body.name} psu government gate`.toLowerCase(), content_hash: sha(html), minhash: null,
  };
  const cols = Object.keys(row);
  const r = await run(
    `INSERT INTO jobs_openings (${cols.join(',')}, first_seen, last_seen, last_checked, status, version, updated_at) VALUES (${cols.map(() => '?').join(',')},?,?,?,'open',1,?)`,
    [...cols.map((c) => row[c]), n.found_at, at, at, at],
  );
  await run(
    "INSERT OR IGNORE INTO jobs_opening_sources (opening_id, source_id, company_id, external_id, url, first_seen, last_seen) VALUES (?, 'notice', ?, ?, ?, ?, ?)",
    [r.lastID, companyId, n.id, n.url, n.found_at, at],
  );
  await run("UPDATE jobs_notices SET state = 'published', opening_id = ?, decided_by = ?, decided_at = ? WHERE id = ?", [r.lastID, by, at, id]);
  return r.lastID;
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
}

async function listNotices({ state = 'new' } = {}) {
  await ensureJobsSchema();
  const rows = await all('SELECT * FROM jobs_notices WHERE state = ? ORDER BY found_at DESC LIMIT 200', [state]);
  const watch = new Map((await all('SELECT * FROM jobs_watch')).map((w) => [w.body_id, w]));
  return {
    items: rows.map((r) => {
      const x = JSON.parse(r.extracted || '{}');
      delete x.text;
      return { ...r, extracted: x };
    }),
    bodies: bodies().map((b) => ({ ...b, checkedAt: watch.get(b.id)?.checked_at || null, changedAt: watch.get(b.id)?.changed_at || null, error: watch.get(b.id)?.last_error || null })),
  };
}

module.exports = { bodies, noticeLinks, readNotice, parseDate, watchBody, watchAll, publishNotice, listNotices, onDomain };

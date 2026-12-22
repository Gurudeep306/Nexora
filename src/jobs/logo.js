// Jobs: company logos from the company's own website (docs/jobs/README.md §7.4).
//
// Logo services that allowed bulk use have closed (Clearbit, 2025) or forbid
// caching (logo.dev, Brandfetch), so the logo comes, best first, from:
//   1. the company's own site: an SVG icon it declares, or its
//      apple-touch-icon / largest icon when at least 96 px (a 16 px favicon
//      looks blurred in the 64 px tile, so it is never used);
//   0. a full-colour logo kept in the repository (svgl, MIT; content/jobs/logos),
//   1b. the logo Wikidata records for it (P154, a free file on Wikimedia
//      Commons), only when Wikidata's official website (P856) is the
//      company's own domain (src/jobs/logo-wikidata.js);
//   2. its brand mark from Simple Icons (CC0; content/jobs/brand-icons.json,
//      built by scripts/jobs/build-logos.mjs, exact matches checked by
//      hand), drawn in the brand's own colour;
// Fetched through the guarded network layer, checked by its first bytes
// (raster images only; an SVG only when it has no script, event handler, link
// or foreign object), kept on disk for 30 days and served from our own
// address, so a visitor's browser never contacts the company or a third
// party. No logo → the page draws the company's initials.
//
// Logos are fetched ahead of time (prefetch(), a few dozen each hourly run,
// companies with open openings first) and kept twice: on disk, for serving,
// and in the database (table jobs_logos, files store), so a new server or a
// lost disk has every logo again without asking any company's site.
'use strict';

const fs = require('fs');
const path = require('path');
const cheerio = require('cheerio');
const { getText, getBuffer } = require('./net');
const { run, get, all } = require('../db');

const DIR = process.env.JOBS_LOGO_DIR || path.join(__dirname, '../../data/jobs-logos');
const MAX_BYTES = 300 * 1024;
const FRESH_MS = 30 * 86400e3;
const FAILED_MS = 3 * 86400e3;

const failed = new Map(); // id → time of the last failure
const MIN_PX = 96;
const SMALL_PX = 48; // the last resort from a company's own site
// When the rules for finding a logo improve, companies left without one are
// tried again at once instead of after three days (2: small icons and the
// usual icon addresses, 2026-12-21).
const RULES_VERSION = 2;
let rulesChecked = false;
async function applyNewRules() {
  if (rulesChecked) return;
  rulesChecked = true;
  const row = await get("SELECT value FROM jobs_settings WHERE key = 'logo_rules_v'").catch(() => null);
  if (Number(row?.value) >= RULES_VERSION) return;
  await run("UPDATE jobs_companies SET logo_checked_at = NULL WHERE logo_source = 'none'").catch(() => {});
  await run("INSERT INTO jobs_settings (key, value) VALUES ('logo_rules_v', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value", [String(RULES_VERSION)]).catch(() => {});
}

let brand = null;
function brandIcons() {
  if (!brand) {
    try { brand = JSON.parse(fs.readFileSync(path.join(__dirname, '../../content/jobs/brand-icons.json'), 'utf8')).icons || {}; } catch { brand = {}; }
  }
  return brand;
}

const LOCAL = path.join(__dirname, '../../content/jobs/logos');
const domainOf = (c) => String(c?.domain || '').toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/.*$/, '');

/** A full-colour logo kept in the repository (svgl and SVG Logos by build-logos.mjs, Wikidata PNGs by fill-logos.cjs), or null. */
function localLogo(company) {
  const d = domainOf(company);
  if (!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(d)) return null;
  for (const [ext, type] of [['svg', 'image/svg+xml'], ['png', 'image/png']]) {
    const file = path.join(LOCAL, `${d}.${ext}`);
    if (fs.existsSync(file)) return { file, type, age: 0 };
  }
  return null;
}

/** The company's Simple Icons mark as an SVG in its brand colour (a near-white brand colour is drawn in ink). */
function brandSvg(company) {
  const icon = brandIcons()[domainOf(typeof company === 'string' ? { domain: company } : company)];
  if (!icon || !/^[0-9A-F]{6}$/i.test(icon.hex) || !/^[MmLlHhVvCcSsQqTtAaZz0-9.,\s-]+$/.test(icon.path)) return null;
  const n = parseInt(icon.hex, 16);
  const lum = (0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255;
  const fill = lum > 0.85 ? '#111111' : `#${icon.hex}`;
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" role="img"><title>${icon.title.replace(/[<&>"]/g, '')}</title><path fill="${fill}" d="${icon.path}"/></svg>`);
}

/** Width in pixels of a PNG, an ICO's largest picture, a GIF or WebP; null when unknown (JPEG, SVG). */
function pixelWidth(buf, type) {
  try {
    if (type === 'image/png') return buf.readUInt32BE(16);
    if (type === 'image/gif') return buf.readUInt16LE(6);
    if (type === 'image/x-icon') {
      const count = buf.readUInt16LE(4);
      let max = 0;
      for (let i = 0; i < Math.min(count, 32); i++) max = Math.max(max, buf[6 + i * 16] || 256);
      return max;
    }
    if (type === 'image/webp' && buf.slice(12, 16).toString('ascii') === 'VP8X') return 1 + buf.readUIntLE(24, 3);
  } catch { /* unknown */ }
  return null;
}

function sniff(buf) {
  if (buf.length < 4) return null;
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return 'image/png';
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg';
  if (buf.slice(0, 4).toString('ascii') === 'GIF8') return 'image/gif';
  if (buf.slice(0, 4).toString('ascii') === 'RIFF' && buf.slice(8, 12).toString('ascii') === 'WEBP') return 'image/webp';
  if (buf[0] === 0 && buf[1] === 0 && buf[2] === 1 && buf[3] === 0) return 'image/x-icon';
  const head = buf.slice(0, 512).toString('utf8').trimStart().toLowerCase();
  if (head.startsWith('<svg') || (head.startsWith('<?xml') && head.includes('<svg'))) return 'image/svg+xml';
  return null;
}

/** An SVG we are willing to serve: no script, handlers, links, foreign objects or entities. */
function safeSvg(buf) {
  const s = buf.toString('utf8');
  return !/<script|<foreignobject|\son[a-z]+\s*=|(?:xlink:)?href\s*=\s*["']?\s*(?!#)|<!entity|<!doctype|javascript:|<iframe|<embed|<object|@import/i.test(s);
}

const EXT = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/gif': 'gif', 'image/webp': 'webp', 'image/x-icon': 'ico', 'image/svg+xml': 'svg' };

function cached(id) {
  for (const [type, ext] of Object.entries(EXT)) {
    const f = path.join(DIR, `${id}.${ext}`);
    try {
      const st = fs.statSync(f);
      return { file: f, type, age: Date.now() - st.mtimeMs };
    } catch { /* next */ }
  }
  return null;
}

/** Icon candidates a homepage declares, best first. */
function iconLinks(html, base) {
  const $ = cheerio.load(html);
  const out = [];
  $('link[rel][href]').each((_, el) => {
    const rel = String($(el).attr('rel') || '').toLowerCase();
    if (!/(^|\s)(icon|apple-touch-icon|apple-touch-icon-precomposed)(\s|$)/.test(rel)) return;
    let href;
    try { href = new URL($(el).attr('href'), base).toString(); } catch { return; }
    if (!href.startsWith('https://')) return;
    const sizes = String($(el).attr('sizes') || '');
    const size = Math.max(0, ...sizes.split(/\s+/).map((s) => Number(s.split('x')[0]) || 0));
    const score = (rel.includes('apple-touch') ? 1000 : 0) + Math.min(size, 512) + (/\.svg(\?|$)/i.test(href) ? 300 : 0);
    out.push({ href, score });
  });
  out.sort((a, b) => b.score - a.score);
  const more = ['/favicon.svg', '/apple-touch-icon.png', '/apple-touch-icon-precomposed.png', '/favicon.ico'].map((p) => new URL(p, base).toString());
  return [...new Set([...out.map((x) => x.href), ...more])];
}

async function fetchLogo(company) {
  const fromSite = await siteIcon(company).catch(() => null);
  if (fromSite) return fromSite;
  const fromWikidata = await wikidataIcon(company).catch(() => null);
  if (fromWikidata) return fromWikidata;
  const mark = brandSvg(company);
  if (mark) return { body: mark, type: 'image/svg+xml', from: 'simple-icons' };
  return null;
}

/** The logo Wikidata records for the company (a free file on Commons), checked like a site icon, or null. */
async function wikidataIcon(company) {
  const got = await require('./logo-wikidata').wikidataLogo(company);
  if (!got) return null;
  const type = sniff(got.body);
  if (!type || got.body.length < 100) return null;
  if (type === 'image/svg+xml' ? !safeSvg(got.body) : (pixelWidth(got.body, type) ?? (type === 'image/jpeg' ? MIN_PX : 0)) < MIN_PX) return null;
  return { body: got.body, type, from: got.from };
}

/** A sharp icon from the company's own site, or null. */
async function siteIcon(company) {
  // Reserved names (RFC 2606) never resolve: no request for them.
  if (!company.domain || /\.(example|test|invalid|localhost)$/i.test(company.domain)) return null;
  const base = `https://${company.domain.replace(/^https?:\/\//, '').replace(/\/.*$/, '')}/`;
  // The usual icon addresses, tried after what the page itself declares (and
  // alone when the home page refuses readers, as amazon.com does).
  const usual = ['/apple-touch-icon.png', '/apple-touch-icon-precomposed.png', '/favicon.svg', '/android-chrome-192x192.png', '/icon-192.png', '/favicon.png'].map((x) => new URL(x, base).toString());
  let links = usual;
  try {
    const page = await getText(base, { maxBytes: 1.5 * 1024 * 1024, timeoutMs: 12000 });
    links = [...new Set([...iconLinks(page.text, page.url || base).slice(0, 7), ...usual])];
  } catch { /* the usual addresses only */ }
  // A small icon is kept as a last resort: a 48–95 px logo reads better than initials.
  let small = null;
  for (const href of links.slice(0, 12)) {
    try {
      const r = await getBuffer(href, { maxBytes: MAX_BYTES, timeoutMs: 12000 });
      const type = sniff(r.body);
      if (!type || r.body.length < 100) continue;
      if (type === 'image/svg+xml') {
        if (!safeSvg(r.body)) continue;
      } else {
        const w = pixelWidth(r.body, type);
        if (w == null && type !== 'image/jpeg') continue;
        if (w != null && w < MIN_PX) {
          if (w >= SMALL_PX && (!small || w > small.w)) small = { body: r.body, type, from: href, w };
          continue;
        }
      }
      return { body: r.body, type, from: href };
    } catch { /* next candidate */ }
  }
  return small ? { body: small.body, type: small.type, from: small.from } : null;
}

/* ── The database copy ──────────────────────────────────────────────── */

let tableReady = null;
function ensureTable() {
  if (!tableReady) {
    tableReady = run(`CREATE TABLE IF NOT EXISTS jobs_logos (
      company_id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      body BLOB NOT NULL,
      source TEXT,
      fetched_at TEXT NOT NULL
    )`).catch((e) => {
      tableReady = null;
      throw e;
    });
  }
  return tableReady;
}

const safeId = (id) => /^[a-z0-9][a-z0-9._-]{0,80}$/i.test(String(id || ''));

/** Write a logo to the disk copy, replacing any older file of another type. */
function writeDisk(id, type, body) {
  fs.mkdirSync(DIR, { recursive: true });
  for (const ext of Object.values(EXT)) fs.rmSync(path.join(DIR, `${id}.${ext}`), { force: true });
  const file = path.join(DIR, `${id}.${EXT[type]}`);
  fs.writeFileSync(file, body);
  return file;
}

/** The database copy of a company's logo, checked again before use, or null. */
async function fromDb(id) {
  await ensureTable();
  const row = await get('SELECT type, body, fetched_at FROM jobs_logos WHERE company_id = ?', [id]);
  if (!row || !EXT[row.type] || !row.body) return null;
  const body = Buffer.from(row.body);
  if (sniff(body) !== row.type || (row.type === 'image/svg+xml' && !safeSvg(body))) return null;
  return { body, type: row.type, age: Date.now() - (Date.parse(row.fetched_at) || 0) };
}

async function saveDb(id, got, at) {
  await ensureTable();
  await run(
    `INSERT INTO jobs_logos (company_id, type, body, source, fetched_at) VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(company_id) DO UPDATE SET type = excluded.type, body = excluded.body, source = excluded.source, fetched_at = excluded.fetched_at`,
    [id, got.type, got.body, String(got.from || '').slice(0, 500), at],
  );
}

/** Where a fetched logo came from, in one word for the admin count. */
const sourceWord = (from) => (from === 'simple-icons' ? 'simple-icons' : /^https:\/\/commons\.wikimedia\.org\//.test(String(from)) ? 'wikidata' : 'site');

/**
 * Fetch a company's logo now and keep it on disk and in the database.
 * → { file, type, age } | null. A failure is remembered, so it is not asked for
 * again for three days.
 */
let fetcher = fetchLogo; // replaced only by tests (setFetcher)

async function refresh(company, have) {
  if ((await staffSet().catch(() => new Set())).has(company.id)) return have || null;
  const got = await fetcher(company).catch(() => null);
  const at = new Date().toISOString();
  if (!got) {
    failed.set(company.id, Date.now());
    await run("UPDATE jobs_companies SET logo_source = COALESCE(logo_source, 'none'), logo_checked_at = ? WHERE id = ?", [at, company.id]).catch(() => {});
    return have || null;
  }
  const file = writeDisk(company.id, got.type, got.body);
  await saveDb(company.id, got, at).catch((e) => console.warn('[jobs] logo not saved to the database:', e.message));
  await run('UPDATE jobs_companies SET logo_source = ?, logo_url = ?, logo_checked_at = ? WHERE id = ?', [sourceWord(got.from), String(got.from).slice(0, 500), at, company.id]).catch(() => {});
  return { file, type: got.type, age: 0 };
}

/* ── Logos staff upload (Admin → Jobs) ──────────────────────────────── */

// Company ids whose logo staff chose: it wins over every automatic source and
// is never replaced by a fetch. Loaded once, kept in step on upload and removal.
let staffIds = null;
async function staffSet() {
  if (!staffIds) {
    await ensureTable();
    staffIds = new Set((await all("SELECT company_id FROM jobs_logos WHERE source = 'staff'")).map((r) => r.company_id));
  }
  return staffIds;
}

/**
 * Check an uploaded logo: PNG, JPEG, WebP, GIF or a safe SVG, at most 300 KB,
 * raster at least 96 px wide. → { type } or { error }.
 */
function checkUpload(body) {
  if (!Buffer.isBuffer(body) || body.length < 100) return { error: 'Choose an image file.' };
  if (body.length > MAX_BYTES) return { error: 'The image is larger than 300 KB. Use a smaller one.' };
  const type = sniff(body);
  if (!type || type === 'image/x-icon') return { error: 'Use a PNG, JPEG, WebP, GIF or SVG image.' };
  if (type === 'image/svg+xml') {
    if (!safeSvg(body)) return { error: 'This SVG has scripts or outside links, so it cannot be used. Export a plain SVG or a PNG.' };
  } else {
    const w = pixelWidth(body, type);
    if (w != null && w < MIN_PX) return { error: `The image is ${w} px wide; use one at least ${MIN_PX} px wide so it stays sharp.` };
  }
  return { type };
}

/** Save a logo staff uploaded for a company (disk and database). → { ok } or { error }. */
async function saveStaffLogo(companyId, body) {
  if (!safeId(companyId)) return { error: 'Unknown company.' };
  const c = await get('SELECT id FROM jobs_companies WHERE id = ?', [companyId]);
  if (!c) return { error: 'Unknown company.' };
  const ok = checkUpload(body);
  if (ok.error) return ok;
  const at = new Date().toISOString();
  writeDisk(companyId, ok.type, body);
  await saveDb(companyId, { type: ok.type, body, from: 'staff' }, at);
  await run("UPDATE jobs_companies SET logo_source = 'staff', logo_url = NULL, logo_checked_at = ? WHERE id = ?", [at, companyId]);
  (await staffSet()).add(companyId);
  failed.delete(companyId);
  return { ok: true, type: ok.type, at };
}

/** Remove a staff logo: the company goes back to the automatic sources. */
async function removeStaffLogo(companyId) {
  if (!safeId(companyId)) return { error: 'Unknown company.' };
  await ensureTable();
  await run("DELETE FROM jobs_logos WHERE company_id = ? AND source = 'staff'", [companyId]);
  for (const ext of Object.values(EXT)) fs.rmSync(path.join(DIR, `${companyId}.${ext}`), { force: true });
  await run("UPDATE jobs_companies SET logo_source = NULL, logo_url = NULL, logo_checked_at = NULL WHERE id = ? AND logo_source = 'staff'", [companyId]);
  (await staffSet()).delete(companyId);
  failed.delete(companyId);
  return { ok: true };
}

/** { file, type } for the company's logo, fetching it when missing or old; null when there is none. */
async function logoFor(company, { wait = true } = {}) {
  if (safeId(company.id) && (await staffSet().catch(() => new Set())).has(company.id)) {
    const disk = cached(company.id);
    if (disk) return disk;
    const saved = await fromDb(company.id).catch(() => null);
    if (saved) return { file: writeDisk(company.id, saved.type, saved.body), type: saved.type, age: 0 };
  }
  const local = localLogo(company);
  if (local) return local;
  if (!safeId(company.id)) return null;
  let have = cached(company.id);
  if (have && have.age < FRESH_MS) return have;
  // The database copy (fetched ahead of time, or before a move to a new disk).
  const saved = await fromDb(company.id).catch(() => null);
  if (saved) {
    const file = writeDisk(company.id, saved.type, saved.body);
    // Keep the disk file's age honest, so an old copy is still refreshed.
    const when = new Date(Date.now() - saved.age);
    try { fs.utimesSync(file, when, when); } catch { /* fine */ }
    have = { file, type: saved.type, age: saved.age };
    if (saved.age < FRESH_MS) return have;
  }
  const lastFail = failed.get(company.id);
  if (lastFail && Date.now() - lastFail < FAILED_MS) return have || null;
  const fresh = refresh(company, have);
  if (wait) return fresh;
  // A visitor never waits for a company's website: this page shows the copy in
  // hand (or the initials) and the next one has the new logo.
  fresh.catch(() => {});
  return have || null;
}

/**
 * Fetch logos ahead of time, so a company page shows its logo from the first
 * view: companies never checked first (those with open openings first), then
 * ones whose copy is older than 30 days, and ones without a logo again after
 * three days. At most `limit` companies per call, `concurrency` at a time.
 * → { checked, got, none, repo }
 */
async function prefetch({ limit = 40, concurrency = 3, now = Date.now() } = {}) {
  await ensureTable();
  await applyNewRules();
  const old = new Date(now - FRESH_MS).toISOString();
  const retry = new Date(now - FAILED_MS).toISOString();
  const rows = await all(
    `SELECT id, name, domain, logo_source, logo_checked_at FROM jobs_companies
      WHERE state != 'hidden' AND domain IS NOT NULL AND domain != ''
        AND (logo_checked_at IS NULL
             OR (logo_source = 'none' AND logo_checked_at < ?)
             OR (logo_source NOT IN ('none', 'staff') AND logo_checked_at < ?))
      ORDER BY (logo_checked_at IS NOT NULL), open_count DESC, id
      LIMIT ?`,
    [retry, old, Math.max(1, Math.min(500, limit))],
  );
  const out = { checked: 0, got: 0, none: 0, repo: 0 };
  const at = new Date(now).toISOString();
  const one = async (c) => {
    out.checked++;
    if (localLogo(c)) {
      out.repo++;
      await run("UPDATE jobs_companies SET logo_source = 'repo', logo_checked_at = ? WHERE id = ?", [at, c.id]).catch(() => {});
      return;
    }
    if (!safeId(c.id)) return;
    const got = await refresh(c, null);
    if (got) out.got++;
    else out.none++;
  };
  for (let i = 0; i < rows.length; i += concurrency) await Promise.all(rows.slice(i, i + concurrency).map((c) => one(c).catch(() => {})));
  return out;
}

/** How many companies have a logo, by where it came from (Admin → Jobs). */
async function coverage() {
  await ensureTable();
  const rows = await all("SELECT id, domain, logo_source FROM jobs_companies WHERE state != 'hidden'");
  const stored = new Set((await all('SELECT company_id FROM jobs_logos')).map((r) => r.company_id));
  const out = { total: rows.length, staff: 0, repo: 0, site: 0, wiki: 0, mark: 0, none: 0, waiting: 0, stored: stored.size, missing: [] };
  for (const r of rows) {
    if (r.logo_source === 'staff') out.staff++;
    else if (localLogo(r)) out.repo++;
    else if (r.logo_source === 'site' || (r.logo_source && /^https:/.test(r.logo_source))) out.site++;
    else if (r.logo_source === 'simple-icons') out.mark++;
    else if (r.logo_source === 'wikidata') out.wiki++;
    else if (r.logo_source === 'none') {
      out.none++;
      if (out.missing.length < 50) out.missing.push(r.id);
    } else out.waiting++;
  }
  return out;
}

/** Tests only: fetch logos with `fn` instead of the network (null restores it). */
function setFetcher(fn) {
  fetcher = fn || fetchLogo;
  failed.clear();
  staffIds = null;
}

module.exports = { logoFor, prefetch, coverage, setFetcher, saveStaffLogo, removeStaffLogo, checkUpload, fromDb, sniff, safeSvg, iconLinks, pixelWidth, brandSvg, localLogo, ensureTable };

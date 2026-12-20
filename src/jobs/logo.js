// Jobs: company logos from the company's own website (docs/jobs/README.md §7.4).
//
// Logo services that allowed bulk use have closed (Clearbit, 2025) or forbid
// caching (logo.dev, Brandfetch), so the logo comes, best first, from:
//   1. the company's own site: an SVG icon it declares, or its
//      apple-touch-icon / largest icon when at least 96 px (a 16 px favicon
//      looks blurred in the 64 px tile, so it is never used);
//   0. a full-colour logo kept in the repository (svgl, MIT; content/jobs/logos),
//   2. its brand mark from Simple Icons (CC0; content/jobs/brand-icons.json,
//      built by scripts/jobs/build-logos.mjs, exact matches checked by
//      hand), drawn in the brand's own colour;
// Fetched through the guarded network layer, checked by its first bytes
// (raster images only; an SVG only when it has no script, event handler, link
// or foreign object), kept on disk for 30 days and served from our own
// address, so a visitor's browser never contacts the company or a third
// party. No logo → the page draws the company's initials.
'use strict';

const fs = require('fs');
const path = require('path');
const cheerio = require('cheerio');
const { getText, getBuffer } = require('./net');
const { run } = require('../db');

const DIR = process.env.JOBS_LOGO_DIR || path.join(__dirname, '../../data/jobs-logos');
const MAX_BYTES = 300 * 1024;
const FRESH_MS = 30 * 86400e3;
const FAILED_MS = 3 * 86400e3;

const failed = new Map(); // id → time of the last failure
const MIN_PX = 96;

let brand = null;
function brandIcons() {
  if (!brand) {
    try { brand = JSON.parse(fs.readFileSync(path.join(__dirname, '../../content/jobs/brand-icons.json'), 'utf8')).icons || {}; } catch { brand = {}; }
  }
  return brand;
}

const LOCAL = path.join(__dirname, '../../content/jobs/logos');
const domainOf = (c) => String(c?.domain || '').toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/.*$/, '');

/** A full-colour logo kept in the repository (svgl, built by scripts/jobs/build-logos.mjs), or null. */
function localLogo(company) {
  const d = domainOf(company);
  if (!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(d)) return null;
  const file = path.join(LOCAL, `${d}.svg`);
  return fs.existsSync(file) ? { file, type: 'image/svg+xml', age: 0 } : null;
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
  const mark = brandSvg(company);
  if (mark) return { body: mark, type: 'image/svg+xml', from: 'simple-icons' };
  return null;
}

/** A sharp icon from the company's own site, or null. */
async function siteIcon(company) {
  // Reserved names (RFC 2606) never resolve: no request for them.
  if (!company.domain || /\.(example|test|invalid|localhost)$/i.test(company.domain)) return null;
  const base = `https://${company.domain.replace(/^https?:\/\//, '').replace(/\/.*$/, '')}/`;
  let links = [new URL('/apple-touch-icon.png', base).toString()];
  try {
    const page = await getText(base, { maxBytes: 1.5 * 1024 * 1024, timeoutMs: 12000 });
    links = iconLinks(page.text, page.url || base);
  } catch { /* try the usual address only */ }
  for (const href of links.slice(0, 7)) {
    try {
      const r = await getBuffer(href, { maxBytes: MAX_BYTES, timeoutMs: 12000 });
      const type = sniff(r.body);
      if (!type || r.body.length < 100) continue;
      if (type === 'image/svg+xml') {
        if (!safeSvg(r.body)) continue;
      } else {
        const w = pixelWidth(r.body, type);
        if (w != null && w < MIN_PX) continue;
        if (w == null && type !== 'image/jpeg') continue;
      }
      return { body: r.body, type, from: href };
    } catch { /* next candidate */ }
  }
  return null;
}

/** { file, type } for the company's logo, fetching it when missing or old; null when there is none. */
async function logoFor(company) {
  const local = localLogo(company);
  if (local) return local;
  const have = cached(company.id);
  if (have && have.age < FRESH_MS) return have;
  const lastFail = failed.get(company.id);
  if (lastFail && Date.now() - lastFail < FAILED_MS) return have || null;
  const got = await fetchLogo(company).catch(() => null);
  if (!got) {
    failed.set(company.id, Date.now());
    return have || null;
  }
  fs.mkdirSync(DIR, { recursive: true });
  for (const ext of Object.values(EXT)) fs.rmSync(path.join(DIR, `${company.id}.${ext}`), { force: true });
  const file = path.join(DIR, `${company.id}.${EXT[got.type]}`);
  fs.writeFileSync(file, got.body);
  await run('UPDATE jobs_companies SET logo_source = ?, logo_checked_at = ? WHERE id = ?', [got.from, new Date().toISOString(), company.id]).catch(() => {});
  return { file, type: got.type, age: 0 };
}

module.exports = { logoFor, sniff, safeSvg, iconLinks, pixelWidth, brandSvg, localLogo };

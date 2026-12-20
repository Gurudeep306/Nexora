// Jobs: company logos from the company's own website (docs/jobs/README.md §7.4).
//
// Logo services that allowed bulk use have closed (Clearbit, 2025) or forbid
// caching (logo.dev, Brandfetch), so the logo is the icon the company's own
// site declares: its apple-touch-icon or largest <link rel="icon">, else
// /favicon.ico. Fetched through the guarded network layer, checked by its
// first bytes (raster images only; an SVG only when it has no script, event
// handler, link or foreign object), kept on disk for 30 days and served from
// our own address, so a visitor's browser never contacts the company or a
// third party. No logo → the page draws the company's initials.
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
  out.push({ href: new URL('/favicon.ico', base).toString(), score: 0 });
  return out.map((x) => x.href);
}

async function fetchLogo(company) {
  if (!company.domain) return null;
  const base = `https://${company.domain.replace(/^https?:\/\//, '').replace(/\/.*$/, '')}/`;
  let links = [new URL('/favicon.ico', base).toString()];
  try {
    const page = await getText(base, { maxBytes: 1.5 * 1024 * 1024, timeoutMs: 12000 });
    links = iconLinks(page.text, page.url || base);
  } catch { /* fall back to /favicon.ico */ }
  for (const href of links.slice(0, 4)) {
    try {
      const r = await getBuffer(href, { maxBytes: MAX_BYTES, timeoutMs: 12000 });
      const type = sniff(r.body);
      if (!type) continue;
      if (type === 'image/svg+xml' && !safeSvg(r.body)) continue;
      if (r.body.length < 100) continue;
      return { body: r.body, type, from: href };
    } catch { /* next candidate */ }
  }
  return null;
}

/** { file, type } for the company's logo, fetching it when missing or old; null when there is none. */
async function logoFor(company) {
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

module.exports = { logoFor, sniff, safeSvg, iconLinks };

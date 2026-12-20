// Jobs: a company's logo from Wikidata, when its own site gave none
// (src/jobs/logo.js). Wikidata records an item's official website (P856) and
// its logo (P154), a file on Wikimedia Commons, which hosts only freely
// licensed or public-domain files. A match must be exact: the item's official
// website must be the company's own domain, so a namesake never lends its logo.
// The file is fetched as a 256 px PNG through Commons' own redirect and checked
// like every other logo. Requests carry the fetcher's bot user agent, as
// Wikimedia's API rules ask.
'use strict';

const net = require('./net');

const API = 'https://www.wikidata.org/w/api.php';
const host = (u) => {
  try {
    return new URL(String(u)).hostname.toLowerCase().replace(/^www\./, '');
  } catch {
    return '';
  }
};

/** The values of one property, best rank first, deprecated ones left out. */
function claimValues(entity, prop) {
  const rank = { preferred: 0, normal: 1 };
  return (entity?.claims?.[prop] || [])
    .filter((c) => c.rank !== 'deprecated' && c.mainsnak?.snaktype === 'value')
    .sort((a, b) => (rank[a.rank] ?? 2) - (rank[b.rank] ?? 2))
    .map((c) => c.mainsnak.datavalue?.value)
    .filter((v) => typeof v === 'string' && v);
}

/** Of the search results, the first item whose official website is the domain, with its logo file. */
function pickEntity(ids, entities, domain) {
  for (const id of ids) {
    const e = entities?.[id];
    if (!e) continue;
    const sites = claimValues(e, 'P856').map(host);
    if (!sites.includes(domain)) continue;
    const file = claimValues(e, 'P154')[0];
    if (file && /\.(svg|png|jpe?g|gif|webp)$/i.test(file)) return { id, file };
  }
  return null;
}

/**
 * { body, type, from } from Wikidata and Commons, or null.
 * `io` replaces the network in tests ({ getJson, getBuffer }).
 */
async function wikidataLogo(company, io = net) {
  const domain = String(company?.domain || '').toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/.*$/, '');
  const name = String(company?.name || '').trim();
  if (!name || !/^[a-z0-9.-]+\.[a-z]{2,}$/.test(domain) || /\.(example|test|invalid|localhost)$/.test(domain)) return null;
  const q = new URLSearchParams({ action: 'wbsearchentities', search: name.slice(0, 80), language: 'en', type: 'item', limit: '7', format: 'json' });
  const found = await io.getJson(`${API}?${q}`, { timeoutMs: 12000, maxBytes: 512 * 1024 });
  const ids = (found.data?.search || []).map((s) => s.id).filter((id) => /^Q\d+$/.test(id));
  if (!ids.length) return null;
  const g = new URLSearchParams({ action: 'wbgetentities', ids: ids.join('|'), props: 'claims', format: 'json' });
  const got = await io.getJson(`${API}?${g}`, { timeoutMs: 12000, maxBytes: 4 * 1024 * 1024 });
  const hit = pickEntity(ids, got.data?.entities, domain);
  if (!hit) return null;
  const title = hit.file.replace(/ /g, '_');
  const url = `https://commons.wikimedia.org/w/index.php?title=Special:Redirect/file/${encodeURIComponent(title)}&width=256`;
  const r = await io.getBuffer(url, { maxBytes: 300 * 1024, timeoutMs: 15000 });
  return { body: r.body, from: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(title)}`, wikidata: hit.id };
}

module.exports = { wikidataLogo, pickEntity, claimValues };

// Jobs: finding the same opening twice (docs/jobs/README.md §5.5).
//
// One job can reach us from several places: two boards of one company, the
// company's own feed and a job board, or one board listing a job once per
// city. They are joined into one opening with several sources, in this order:
//   1. the same source, company and external id (exact)
//   2. the same company and requisition id
//   3. the same company, the same title key, overlapping places, and text that
//      is at least 85% alike (MinHash estimate of word 3-shingle Jaccard)
// A pair that is alike but not alike enough is left as two openings: a wrong
// join would hide a real job, which is worse than a duplicate.
'use strict';

const crypto = require('crypto');
const { plainText } = require('./text');

const PERMS = 64;
const SIMILAR = 0.85;

// FNV-1a, 32-bit.
function fnv(s) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

// Fixed seeds so signatures stay comparable across runs and servers.
const SEEDS = Array.from({ length: PERMS }, (_, i) => {
  const b = crypto.createHash('sha256').update(`nexora-jobs-minhash-${i}`).digest();
  return [b.readUInt32LE(0) | 1, b.readUInt32LE(4)];
});

function shingles(text, k = 3) {
  const w = plainText(text).toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  const out = new Set();
  if (w.length < k) {
    if (w.length) out.add(w.join(' '));
    return out;
  }
  for (let i = 0; i + k <= w.length; i++) out.add(w.slice(i, i + k).join(' '));
  return out;
}

/** A MinHash signature of the text, as a base64 string (64 × uint32). */
function minhash(text) {
  const sh = shingles(text);
  const sig = new Uint32Array(PERMS).fill(0xffffffff);
  for (const s of sh) {
    const h = fnv(s);
    for (let i = 0; i < PERMS; i++) {
      const [a, b] = SEEDS[i];
      const v = (Math.imul(a, h) + b) >>> 0;
      if (v < sig[i]) sig[i] = v;
    }
  }
  return Buffer.from(sig.buffer).toString('base64');
}

/** Estimated Jaccard similarity of two signatures (0..1). */
function similarity(a, b) {
  if (!a || !b) return 0;
  const x = new Uint32Array(new Uint8Array(Buffer.from(a, 'base64')).buffer);
  const y = new Uint32Array(new Uint8Array(Buffer.from(b, 'base64')).buffer);
  if (x.length !== PERMS || y.length !== PERMS) return 0;
  let same = 0;
  for (let i = 0; i < PERMS; i++) if (x[i] === y[i]) same++;
  return same / PERMS;
}

/** City keys like ",bengaluru,pune," overlap (or both empty / both remote-only). */
function placesOverlap(a, b) {
  const sa = String(a || '').split(',').filter(Boolean);
  const sb = new Set(String(b || '').split(',').filter(Boolean));
  if (!sa.length || !sb.size) return !sa.length && !sb.size;
  return sa.some((c) => sb.has(c));
}

/**
 * Of the company's open openings (rows with id, req_id, title_key, city_keys,
 * minhash), the one this posting duplicates, with the reason; or null.
 */
function findDuplicate(candidate, rows) {
  if (candidate.req_id) {
    const r = rows.find((o) => o.req_id && o.req_id === candidate.req_id && o.title_key === candidate.title_key);
    if (r) return { row: r, reason: 'same requisition id' };
  }
  let best = null;
  for (const o of rows) {
    if (o.title_key !== candidate.title_key) continue;
    if (!placesOverlap(o.city_keys, candidate.city_keys)) continue;
    const s = similarity(o.minhash, candidate.minhash);
    if (s >= SIMILAR && (!best || s > best.s)) best = { row: o, s };
  }
  return best ? { row: best.row, reason: `same title and place, text ${Math.round(best.s * 100)}% alike` } : null;
}

module.exports = { minhash, similarity, findDuplicate, placesOverlap, SIMILAR };

'use strict';
/*
 * DSA practice problems that were kept once when the course had two or three
 * copies of the same problem (src/learn/moved.json: old slug → the copy that
 * stays). Nothing stored is rewritten: an old address opens the copy that
 * stays, and a solve saved under the old slug is read as a solve of it.
 */
const { moved: MOVED } = require('./moved.json');

/** The slug a problem lives under now (the same slug when it never moved). */
const currentSlug = (slug) => MOVED[slug] || slug;

/** Old slugs whose solves count for this slug. */
const OLD_OF = new Map();
for (const [from, to] of Object.entries(MOVED)) OLD_OF.set(to, [...(OLD_OF.get(to) || []), from]);

/** Every progress item that counts for `code:<slug>`: its own and its old copies'. */
const codeItems = (slug) => [slug, ...(OLD_OF.get(slug) || [])].map((s) => `code:${s}`);

const DONE = new Set(['correct', 'solved', 'read']);
const rank = (r) => (r ? (DONE.has(r.status) ? 2 : 1) : 0);

/**
 * A learner's progress items with each moved problem's old solves also shown
 * under the copy that stays (the better of the two wins; stored rows stay as
 * they are).
 */
function withMovedSolves(items) {
  for (const [from, to] of Object.entries(MOVED)) {
    const old = items[`code:${from}`];
    if (!old) continue;
    const now = items[`code:${to}`];
    if (rank(old) > rank(now)) items[`code:${to}`] = old;
  }
  return items;
}

/** The progress item to write for an item a page sent (an old slug writes under the current one). */
const currentItem = (item) => (typeof item === 'string' && item.startsWith('code:') ? `code:${currentSlug(item.slice(5))}` : item);

module.exports = { MOVED, currentSlug, codeItems, withMovedSolves, currentItem };

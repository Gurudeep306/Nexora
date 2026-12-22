// Jobs: the CSE skills a job description names (docs/jobs/README.md §9.3).
//
// The dictionary is content/jobs/skills.json: each skill with its aliases and
// a group. Matching is whole-word and case-aware where a name is a common word
// ("Go", "C", "R", "Rust" are only taken in a list or next to other skills).
// Each hit keeps the sentence it came from.
'use strict';

const fs = require('fs');
const path = require('path');

let dict = null;
function load() {
  if (dict) return dict;
  const raw = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'content', 'jobs', 'skills.json'), 'utf8'));
  const entries = [];
  for (const s of raw.skills) {
    for (const alias of [s.name, ...(s.aliases || [])]) {
      const esc = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');
      // Word edges that also work for C++, C#, .NET, Node.js.
      const re = new RegExp(`(?<![\\p{L}\\p{N}_+#.-])${esc}(?![\\p{L}\\p{N}_+#-]|\\.[\\p{L}])`, s.caseSensitive ? 'gu' : 'giu');
      // A cheap first test: the alias's letters must appear in the sentence
      // (lower case, spaces folded) before the full pattern runs. Running every
      // pattern on every sentence took most of a second per board and froze
      // the server (2026-12-21).
      const needle = alias.toLowerCase().replace(/\s+/g, ' ');
      entries.push({ id: s.id, name: s.name, group: s.group, re, needle, ambiguous: !!s.ambiguous });
    }
  }
  dict = { entries, byId: new Map(raw.skills.map((s) => [s.id, s])), groups: raw.groups || {} };
  return dict;
}

// A sentence that reads like a list of technologies (commas, slashes, "and").
const LISTY = /(,|\/|\band\b|\bor\b|•|:)/i;

/**
 * Skills named in `text` → [{ id, name, group, quote }], one per skill, in
 * order of first appearance. Ambiguous names (Go, C, R, Swift, Spark…) count
 * only inside a list-like sentence that also names another skill.
 */
function skillsIn(text) {
  const { entries } = load();
  const t = String(text || '');
  if (!t) return [];
  const sentences = t.split(/(?<=[.!?\n])\s+/);
  const found = new Map();
  for (const sent of sentences) {
    const hits = [];
    const low = sent.toLowerCase().replace(/\s+/g, ' ');
    for (const e of entries) {
      if (!low.includes(e.needle)) continue;
      e.re.lastIndex = 0;
      const m = e.re.exec(sent);
      if (m) hits.push({ e, at: m.index });
    }
    if (!hits.length) continue;
    const clear = hits.filter((h) => !h.e.ambiguous);
    for (const h of hits) {
      if (found.has(h.e.id)) continue;
      if (h.e.ambiguous && !(clear.length >= 1 && LISTY.test(sent))) continue;
      found.set(h.e.id, { id: h.e.id, name: h.e.name, group: h.e.group, quote: sent.trim().slice(0, 240), at: found.size });
    }
  }
  return [...found.values()];
}

module.exports = { skillsIn, loadSkills: load };

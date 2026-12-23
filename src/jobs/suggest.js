// Jobs: what to suggest while someone types (docs/jobs/README.md §13.2).
//
//   Roles      job titles employers really use, with the level, team and place
//              taken off ("Senior Data Engineer II, Payments (Pune)" → "Data
//              Engineer"), only when two or more openings use them.
//   Skills     from the same dictionary the postings are read with (js finds
//              JavaScript).
//   Companies  with openings now, and how many are in India.
//   Cities     in India, with how many openings.
//   Openings   the closest titles, for the site search (⌘K).
//
// The first four come from a small list made from the feed's index and kept
// for ten minutes, so a keystroke never scans the openings.
'use strict';

const feed = require('./feed');
const DICT = require('../../content/jobs/skills.json').skills;

const KEEP_MS = 10 * 60e3;
const SLICE = 2000;
const tick = () => new Promise((r) => setImmediate(r));

/** Lower case, accents off, and every separator a space; c++, c# and .net keep their signs. */
const fold = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}+#.&]+/gu, ' ').trim();

const LEVEL_WORDS = /^(?:senior|sr|junior|jr|lead|staff|principal|associate|assistant|contract|temporary|freelance|part[- ]time|full[- ]time|remote)\b\.?\s+/i;
/** The role in a job title, or null when what is left does not read as one. */
function roleOf(title) {
  let t = String(title || '').replace(/\([^)]*\)|\[[^\]]*\]/g, ' ');
  // A dash, bar, comma or colon starts the team, place or batch.
  t = t.split(/\s[-–—|:]+\s|[|,;:–—]/)[0].replace(/\s+/g, ' ').trim();
  for (let was = ''; was !== t; ) {
    was = t;
    t = t.replace(LEVEL_WORDS, '').replace(/\s+(?:[IVX]+|[0-9]+|L[0-9])$/, '').trim();
  }
  if (t.length < 4 || t.length > 44 || /\d/.test(t)) return null;
  const words = t.split(' ').length;
  return words >= 2 && words <= 5 ? t : null;
}

async function build() {
  const { rows } = await feed.index();
  const india = feed.parseFilters({});
  const roles = new Map();
  const skills = new Map();
  const companies = new Map();
  const cities = new Map();
  for (let i = 0; i < rows.length; i++) {
    if (i && i % SLICE === 0) await tick();
    const r = rows[i];
    const here = feed.matches(r, india);
    const role = roleOf(r.title);
    if (role) {
      const k = fold(role);
      const had = roles.get(k);
      if (had) had.n += here ? 2 : 1; // roles hiring in India come first
      else roles.set(k, { label: role, key: k, n: here ? 2 : 1, seen: 0 });
      roles.get(k).seen++;
    }
    const c = companies.get(r.company_id) || { id: r.company_id, label: r.company.name, key: fold(r.company.name), open: 0, n: 0 };
    c.open++;
    if (here) c.n++;
    companies.set(r.company_id, c);
    if (!here) continue;
    for (const s of r.skills) skills.set(s.id, (skills.get(s.id) || 0) + 1);
    for (const key of r.citiesIn) {
      const had = cities.get(key);
      if (had) had.n++;
      else {
        const name = r.places.find((p) => p.city && p.country === 'IN' && fold(p.city).replace(/ /g, '-') === key)?.city;
        if (name) cities.set(key, { id: key, label: name, key: fold(name), n: 1 });
      }
    }
  }
  return {
    at: Date.now(),
    roles: [...roles.values()].filter((x) => x.seen >= 2),
    skills: DICT.filter((s) => skills.has(s.id)).map((s) => ({ id: s.id, label: s.name, key: fold(s.name), also: (s.aliases || []).map(fold), n: skills.get(s.id) })),
    companies: [...companies.values()],
    cities: [...cities.values()],
  };
}

let made = null;
let making = null;
async function lists() {
  if ((!made || Date.now() - made.at > KEEP_MS) && !making) {
    making = build()
      .then((m) => (made = m))
      .finally(() => { making = null; });
    if (made) making.catch(() => {}); // the list in hand serves meanwhile
  }
  return made || making;
}

/** 0 when it does not match: the whole name, its start, the start of a word, then every word typed starting some word. */
function scoreOf(key, q, words) {
  if (key === q) return 4;
  if (key.startsWith(q)) return 3;
  if (key.includes(` ${q}`)) return 2;
  if (words.length > 1) {
    const own = key.split(' ');
    if (words.every((w) => own.some((o) => o.startsWith(w)))) return 1;
  }
  return 0;
}

function pick(items, q, words, max) {
  const hits = [];
  for (const x of items) {
    let s = scoreOf(x.key, q, words);
    if (s < 4 && x.also?.some((a) => a === q)) s = 4;
    if (s) hits.push([s, x]);
  }
  return hits.sort((a, b) => b[0] - a[0] || b[1].n - a[1].n || a[1].key.length - b[1].key.length).slice(0, max).map((h) => h[1]);
}

/** Openings whose title and company hold every word typed: whole matches in the title first, then in India, then the newest. */
async function openingsFor(words, max) {
  const { rows } = await feed.index();
  const india = feed.parseFilters({});
  const hits = [];
  // From the newest row back, and only as far as needed: a common word
  // ("engineer") would otherwise read every title on each keystroke.
  for (let i = rows.length - 1; i >= 0 && hits.length < 200; i--) {
    const r = rows[i];
    if (!words.every((w) => r.search.includes(w))) continue;
    const title = ` ${fold(r.title)}`;
    const own = words.every((w) => title.includes(` ${w}`));
    if (!own) {
      const text = `${title} ${fold(r.company.name)}`;
      if (!words.every((w) => text.includes(` ${w}`))) continue;
    }
    hits.push([(own ? 2 : 0) + (feed.matches(r, india) ? 1 : 0), r]);
  }
  hits.sort((a, b) => b[0] - a[0] || b[1].when - a[1].when);
  return hits.slice(0, max).map(([, r]) => ({ id: r.id, title: r.title, company: r.company.name, place: r.places[0]?.city || r.places[0]?.text || null }));
}

async function suggest(text, { openings = 0 } = {}) {
  const q = fold(String(text || '').slice(0, 80));
  if (!q) return { roles: [], skills: [], companies: [], cities: [], openings: [] };
  const words = q.split(' ');
  const l = await lists();
  return {
    roles: pick(l.roles, q, words, 3).map((x) => ({ label: x.label })),
    skills: pick(l.skills, q, words, 2).map((x) => ({ id: x.id, label: x.label, count: x.n })),
    companies: pick(l.companies, q, words, 3).map((x) => ({ id: x.id, label: x.label, count: x.n, open: x.open })),
    cities: pick(l.cities, q, words, 1).map((x) => ({ id: x.id, label: x.label, count: x.n })),
    openings: openings && q.length >= 3 ? await openingsFor(words, Math.min(8, openings)) : [],
  };
}

const forget = () => { made = null; };

module.exports = { suggest, roleOf, forget };

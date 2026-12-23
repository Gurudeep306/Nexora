// Jobs: the feed's in-memory index (docs/jobs/README.md §13.2, §14).
//
// Every open, published opening is kept in memory in a light form (no
// description), rebuilt at most every 90 seconds after a change. The rows are
// sorted once for each index and what the filters read (early career, last
// date, cities) is worked out as they load, so a search is one pass over the
// rows with only the chosen filters. Each filter's counts are "disjunctive": the counts of one filter ignore that
// filter's own choices, so ticking Bengaluru still shows how many are in Pune.
'use strict';

const { all } = require('../db');
const { ensureJobsSchema } = require('./schema');
const { FIELD_LABELS } = require('./cse');
const { FAMILY_LABELS, TECH_FAMILIES } = require('./families');

const REFRESH_MS = 120e3;
let cache = null; // the index: see load()
let loading = null;

const LEVEL_LABELS = { internship: 'Internship', entry: 'Entry level / fresher', junior: 'Junior', mid: 'Mid level', senior: 'Senior', lead: 'Lead / staff / principal', manager: 'Manager', director: 'Director and above' };
const TYPE_LABELS = { fulltime: 'Full time', internship: 'Internship', contract: 'Contract', parttime: 'Part time', apprentice: 'Apprenticeship' };
const KIND_LABELS = { psu: 'PSU', govt: 'Government', 'big-tech': 'Big tech', startup: 'Startup', product: 'Product company', enterprise: 'Enterprise', fintech: 'Fintech', service: 'IT services', services: 'IT services and consulting', studio: 'Studio', trading: 'Trading firm' };
const WORKPLACE_LABELS = { onsite: 'On-site', hybrid: 'Hybrid', remote: 'Remote' };

const splitCsv = (s) => String(s || '').split(',').filter(Boolean);
const cityKey = (c) => String(c || '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/** The city keys a row offers in the chosen view. */
const citiesFor = (r, f) => (f.where === 'india' ? r.citiesIn : f.where === 'abroad' ? r.citiesOut : r.cities.filter((c) => c !== 'remote'));

// Built in slices of SLICE rows with a turn for the event loop between them,
// so a rebuild never holds up the visitors it serves (2026-12-21: the whole
// list in one go blocked every request for seconds on the 2-vCPU server).
const SLICE = 800;
const tick = () => new Promise((r) => setImmediate(r));

/** One value kept once: rows that share a list of skills or places share one object. */
function shared(read) {
  const seen = new Map();
  return (json) => {
    const key = json || '[]';
    let v = seen.get(key);
    if (v === undefined) {
      let list = [];
      try { list = JSON.parse(key); } catch { /* stored by us; empty on damage */ }
      v = read(Array.isArray(list) ? list : []);
      seen.set(key, v);
    }
    return v;
  };
}

async function load() {
  await ensureJobsSchema();
  const now = new Date().toISOString();
  const companies = new Map(
    (await all("SELECT id, name, domain, kind, logo_url, state FROM jobs_companies WHERE state <> 'hidden'")).map((c) => [c.id, c]),
  );
  const idx = {
    at: 0,
    rows: [],
    companies,
    byCompany: new Map(), // company id → its rows, newest first
    cityName: new Map(),
    skillName: new Map(),
    orders: {}, // sort name → every row in that order
    lists: new Map(), // recent filters → the matching rows, in order (paging reads slices)
    facets: new Map(), // recent filters → their counts
    answers: new Map(), // recent whole answers
  };
  const readers = {
    // A company's card fields, one object for all its rows.
    company: new Map([...companies.values()].map((c) => [c.id, { id: c.id, name: c.name, domain: c.domain, kind: c.kind }])),
    lower: new Map([...companies.values()].map((c) => [c.id, c.name.toLowerCase()])),
    skills: shared((list) => {
      const skills = list.slice(0, 12).map((s) => ({ id: s.id, name: s.name }));
      for (const s of skills) idx.skillName.set(s.id, s.name);
      return skills;
    }),
    places: shared((places) => {
      const inIndia = new Set();
      const abroad = new Set();
      for (const p of places) {
        if (!p.city) continue;
        const k = cityKey(p.city);
        idx.cityName.set(k, p.city);
        (p.country === 'IN' ? inIndia : abroad).add(k);
      }
      return { places, citiesIn: [...inIndia], citiesOut: [...abroad] };
    }),
    csv: new Map(),
  };
  let after = 0;
  for (;;) {
    const rows = await all(
      `SELECT id, company_id, title, field, family, tech, level, type, workplace, places, countries, in_india, remote, city_keys,
              pay_min, pay_max, pay_currency, pay_period, pay_inr_min, pay_inr_max, exp_min, exp_max,
              posted_at, first_seen, last_checked, closes_at, version, source_id, tier, trust, skills, substr(search_text, 1, 360) AS search_text
         FROM jobs_openings WHERE id > ? AND status = 'open' AND review_state IN ('none','approved') AND (closes_at IS NULL OR closes_at >= ?)
        ORDER BY id LIMIT ?`,
      // Past its last date: never shown, even before the sweep closes it (src/jobs/upkeep.js).
      [after, now, SLICE],
    );
    if (!rows.length) break;
    after = rows[rows.length - 1].id;
    addRows(rows, readers, idx.rows);
    if (rows.length < SLICE) break;
    await tick();
  }
  await tick();
  // The two orders every visitor uses, ready before anyone asks.
  for (const r of ordered(idx, 'new')) {
    const mine = idx.byCompany.get(r.company_id);
    if (mine) mine.push(r);
    else idx.byCompany.set(r.company_id, [r]);
  }
  await tick();
  ordered(idx, 'early');
  await tick();
  idx.at = Date.now();
  cache = idx;
  dirty = false;
  return cache;
}

function addRows(rows, readers, out) {
  const csv = (v) => {
    const key = v || '';
    let list = readers.csv.get(key);
    if (!list) readers.csv.set(key, (list = splitCsv(key)));
    return list;
  };
  for (const r of rows) {
    const company = readers.company.get(r.company_id);
    if (!company) continue;
    const { places, citiesIn, citiesOut } = readers.places(r.places);
    const row = {
      id: r.id,
      company_id: company.id,
      title: r.title,
      field: r.field,
      family: r.family || 'other',
      tech: r.tech,
      level: r.level,
      type: r.type,
      workplace: r.workplace,
      places,
      countries: csv(r.countries),
      in_india: r.in_india,
      remote: r.remote,
      cities: csv(r.city_keys),
      // City keys by country, so the India view lists only Indian cities (a job in
      // Mexico City and Bengaluru counts under Bengaluru only).
      citiesIn,
      citiesOut,
      pay_min: r.pay_min,
      pay_max: r.pay_max,
      pay_currency: r.pay_currency,
      pay_period: r.pay_period,
      pay_inr_min: r.pay_inr_min,
      pay_inr_max: r.pay_inr_max,
      exp_min: r.exp_min,
      exp_max: r.exp_max,
      posted_at: r.posted_at,
      first_seen: r.first_seen,
      last_checked: r.last_checked,
      closes_at: r.closes_at,
      version: r.version,
      source_id: r.source_id,
      tier: r.tier,
      trust: r.trust,
      skills: readers.skills(r.skills),
      company,
      when: Date.parse(r.posted_at || r.first_seen) || 0,
      seen: Date.parse(r.first_seen) || 0,
      closes: Date.parse(r.closes_at || '') || 0, // 0: no last date
      early: false,
      fresher: false,
      step: 0,
      // Kept small: with every role there are tens of thousands of rows in a
      // 1 GB server's memory (docs/jobs/research/fetching.md §3).
      search: `${String(r.search_text || '')} ${readers.lower.get(company.id)}`,
    };
    row.early = isEarly(row);
    row.fresher = isFresher(row);
    row.step = earlyStep(row);
    out.push(row);
  }
}

// When to rebuild: changes mark the list dirty; it is rebuilt at most every
// MIN_GAP (the fetcher changes something every few seconds), and at least
// every REFRESH_MS. Staff's own edits ask for it at once. Visitors are always
// served the list in hand while a new one is built.
const MIN_GAP = 90e3;
let dirty = false;
let urgent = false;

async function index() {
  const age = cache ? Date.now() - cache.at : Infinity;
  const due = !cache || age > REFRESH_MS * 5 || (dirty && (urgent || age > MIN_GAP));
  if (due && !loading) {
    urgent = false;
    loading = load().finally(() => { loading = null; });
  }
  if (cache) return cache;
  return loading;
}
/** The openings changed. `now`: staff's own change, shown on the next request. */
function invalidate(now = false) {
  dirty = true;
  if (now) urgent = true;
}

/* ── Filters ────────────────────────────────────────────────────────────── */

const list = (v) => String(v || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean).slice(0, 50);
const numOr = (v, d = null) => {
  if (v === undefined || v === null || v === '') return d;
  const n = Number(v);
  return Number.isFinite(n) ? n : d;
};

/** Query string → a clean filter object (unknown values ignored, never errors). */
function parseFilters(q = {}) {
  const f = {
    q: String(q.q || '').trim().toLowerCase().slice(0, 120),
    where: ['india', 'world', 'abroad'].includes(q.where) ? q.where : 'india',
    city: list(q.city),
    country: list(q.country).map((s) => s.toUpperCase()),
    workplace: list(q.workplace).filter((v) => WORKPLACE_LABELS[v]),
    type: list(q.type).filter((v) => TYPE_LABELS[v]),
    level: list(q.level).filter((v) => LEVEL_LABELS[v]),
    field: list(q.field).filter((v) => FIELD_LABELS[v]),
    // Job families (every role); "tech" stands for the four tech families.
    family: [...new Set(list(q.family).flatMap((v) => (v === 'tech' ? TECH_FAMILIES : FAMILY_LABELS[v] ? [v] : [])))],
    company: list(q.company),
    kind: list(q.kind),
    skills: list(q.skills),
    expFrom: numOr(q.exp_from),
    expTo: numOr(q.exp_to),
    expStated: q.exp_stated === '1',
    ctcMin: numOr(q.ctc_min), // lakhs a year
    ctcMax: numOr(q.ctc_max),
    payStated: q.pay === 'stated',
    posted: numOr(q.posted), // days
    closing: numOr(q.closing), // days
    source: q.source === 'own' ? 'own' : 'all',
    // Who it is for. '1': early career (owner, 2026-12-21: freshers first):
    // internships, apprenticeships, entry roles and anything asking a year or
    // less. 'fresher': only what someone with no experience at all can apply to
    // (owner, 2026-12-22).
    early: q.early === '1' || q.early === 'fresher' ? q.early : '',
    // Best match: the member's own skills, sent by the page (src/jobs/member.js).
    have: q.sort === 'match' ? list(q.have) : [],
    sort: ['early', 'new', 'pay', 'closing', 'relevance', 'exp', 'match'].includes(q.sort) ? q.sort : q.q ? 'relevance' : 'early',
  };
  return f;
}

/**
 * Is an opening asking for `min` (to `max`) years in the band from..to? "0–1
 * years" means what it says: it starts at 0 and ends by 1. "1+", "0–2" and
 * "1–3 years" are in the next band, "1–3 years" (owner, 2026-12-22: 0–1 showed
 * openings asking for 1, 2 and 3). Later bands go by the least asked and start
 * just above the one before, so every opening sits in exactly one band.
 */
const upToOne = (min, max) => (max == null ? min === 0 : min <= 1 && max <= 1);
const inBand = (min, from, to, max = null) => {
  if (from <= 0) return to <= 1 ? upToOne(min, max) : min <= to;
  if (from <= 1) return min <= to && !upToOne(min, max);
  return min > from && min <= to;
};

// One test per filter, so a facet can be counted with every filter except its own.
// A filter nobody chose passes every row: activeTests() leaves it out.
const TESTS = {
  where: (r, f) => {
    if (f.where === 'world') return true;
    const india = r.in_india === 1 || (r.remote === 1 && (!r.countries.length || r.countries.includes('IN')));
    return f.where === 'india' ? india : !r.countries.includes('IN') && r.countries.length > 0;
  },
  q: (r, f) => !f.q || f.q.split(/\s+/).every((w) => r.search.includes(w)),
  city: (r, f) => !f.city.length || f.city.some((c) => (c === 'remote' ? r.remote === 1 : citiesFor(r, f).includes(c))),
  country: (r, f) => !f.country.length || f.country.some((c) => r.countries.includes(c)),
  workplace: (r, f) => !f.workplace.length || f.workplace.includes(r.workplace || (r.remote ? 'remote' : '')),
  type: (r, f) => !f.type.length || f.type.includes(r.type || ''),
  level: (r, f) => !f.level.length || f.level.includes(r.level || ''),
  field: (r, f) => !f.field.length || f.field.includes(r.field || ''),
  family: (r, f) => !f.family.length || f.family.includes(r.family),
  company: (r, f) => !f.company.length || f.company.includes(r.company_id),
  kind: (r, f) => !f.kind.length || f.kind.includes(String(r.company.kind || '')),
  skills: (r, f) => !f.skills.length || f.skills.every((s) => r.skills.some((x) => x.id === s)),
  // Choosing a band shows only openings that state experience.
  exp: (r, f) => {
    if (f.expFrom == null && f.expTo == null) return !f.expStated || r.exp_min != null;
    return r.exp_min != null && inBand(r.exp_min, f.expFrom ?? 0, f.expTo ?? 99, r.exp_max);
  },
  pay: (r, f) => {
    if (f.ctcMin == null && f.ctcMax == null) return !f.payStated || r.pay_min != null || r.pay_max != null;
    const top = r.pay_inr_max ?? r.pay_inr_min;
    const bottom = r.pay_inr_min ?? r.pay_inr_max;
    if (top == null) return false; // a CTC filter needs a stated rupee figure
    if (f.ctcMin != null && top < f.ctcMin * 1e5) return false;
    if (f.ctcMax != null && bottom > f.ctcMax * 1e5) return false;
    return true;
  },
  posted: (r, f) => f.posted == null || r.when >= Date.now() - f.posted * 86400e3,
  closing: (r, f) => f.closing == null || closesWithin(r, f.closing, Date.now()),
  source: (r, f) => f.source === 'all' || r.tier <= 2,
  early: (r, f) => !f.early || (f.early === 'fresher' ? r.fresher : r.early),
};
const closesWithin = (r, days, now) => r.closes >= now && r.closes > 0 && r.closes <= now + days * 86400e3;

const CHOSEN = {
  where: (f) => f.where !== 'world',
  q: (f) => !!f.q,
  city: (f) => f.city.length > 0,
  country: (f) => f.country.length > 0,
  workplace: (f) => f.workplace.length > 0,
  type: (f) => f.type.length > 0,
  level: (f) => f.level.length > 0,
  field: (f) => f.field.length > 0,
  family: (f) => f.family.length > 0,
  company: (f) => f.company.length > 0,
  kind: (f) => f.kind.length > 0,
  skills: (f) => f.skills.length > 0,
  exp: (f) => f.expFrom != null || f.expTo != null || f.expStated,
  pay: (f) => f.ctcMin != null || f.ctcMax != null || f.payStated,
  posted: (f) => f.posted != null,
  closing: (f) => f.closing != null,
  source: (f) => f.source !== 'all',
  early: (f) => !!f.early,
};
/** The filters that can reject a row, as [name, test]. The text search runs last: it is the dearest. */
function activeTests(f) {
  const names = Object.keys(TESTS).filter((k) => k !== 'q' && CHOSEN[k](f));
  if (CHOSEN.q(f)) names.push('q');
  return names.map((k) => [k, k === 'q' ? wordTest(f) : TESTS[k]]);
}
function wordTest(f) {
  const words = f.q.split(/\s+/);
  return (r) => {
    for (const w of words) if (!r.search.includes(w)) return false;
    return true;
  };
}

function matches(r, f, except = null) {
  for (const [k, t] of Object.entries(TESTS)) if (k !== except && !t(r, f)) return false;
  return true;
}

// Early career first (the default for students): internships, then roles for
// freshers, then by the least experience asked; openings that state no level
// or experience sit after junior roles. Newest first within each step.
const LEVEL_STEP = { internship: 0, entry: 1, junior: 2, mid: 4, senior: 5, lead: 6, manager: 6, director: 7 };
function earlyStep(r) {
  if (r.type === 'internship' || r.type === 'apprentice') return 0;
  if (r.level && LEVEL_STEP[r.level] != null) return LEVEL_STEP[r.level];
  if (r.exp_min != null) return r.exp_min <= 1 ? 1 : r.exp_min <= 3 ? 2 : r.exp_min <= 5 ? 4 : 5;
  return 3;
}
const newest = (a, b) => b.when - a.when || b.id - a.id;
const SORTS = {
  early: (a, b) => a.step - b.step || newest(a, b),
  new: newest,
  pay: (a, b) => (b.pay_inr_max ?? b.pay_inr_min ?? -1) - (a.pay_inr_max ?? a.pay_inr_min ?? -1) || newest(a, b),
  closing: (a, b) => (a.closes || 9e15) - (b.closes || 9e15) || newest(a, b),
  exp: (a, b) => (a.exp_min ?? 99) - (b.exp_min ?? 99) || newest(a, b),
};
// These two are worked out per search, on top of an order that is ready.
const BASE_ORDER = { relevance: 'new', match: 'early' };
/** Every row in one order, sorted once for each index: a search filters it and never sorts. */
function ordered(idx, sort) {
  if (!idx.orders[sort]) idx.orders[sort] = idx.rows.slice().sort(SORTS[sort]);
  return idx.orders[sort];
}

function relevance(r, f) {
  if (!f.q) return 0;
  const t = r.title.toLowerCase();
  let s = 0;
  for (const w of f.q.split(/\s+/)) {
    if (t.includes(w)) s += 3;
    if (r.company.name.toLowerCase().includes(w)) s += 2;
    if (r.skills.some((x) => x.name.toLowerCase() === w || x.id === w)) s += 2;
  }
  return s;
}

/**
 * Best match for the skills a member says they know: the share of the asked
 * skills they have, counted over at least four so a posting that names one
 * skill does not beat one that names six and matches five. The rows come in
 * the "early" order, which stays between equals (the sort is stable).
 */
function byMatch(rows, f) {
  const have = new Set(f.have);
  const score = (r) => {
    let n = 0;
    for (const s of r.skills) if (have.has(s.id)) n++;
    return n / Math.max(4, r.skills.length);
  };
  return rows.map((r) => [score(r), r]).sort((a, b) => b[0] - a[0]).map((x) => x[1]);
}

/** Counts of each value `keysOf` gives (one value, or a list of them) over several lists of rows. */
function tally(lists, keysOf) {
  const m = new Map();
  const add = (k) => { if (k) m.set(k, (m.get(k) || 0) + 1); };
  for (const rows of lists) {
    for (const r of rows) {
      const keys = keysOf(r);
      if (Array.isArray(keys)) for (const k of keys) add(k);
      else add(keys);
    }
  }
  return m;
}
/** How many rows pass `test` over several lists. */
function tallyIf(lists, test) {
  let n = 0;
  for (const rows of lists) for (const r of rows) if (test(r)) n++;
  return n;
}

// Early career: internships and apprenticeships, and roles a fresher can
// apply to. Years stated by the employer decide (at most 1 to start, and a
// range that ends by 3); a senior, lead or manager title never counts, even
// when its stated years are low ("Senior AI Engineer, 1–2 years").
const SENIOR_LEVELS = new Set(['senior', 'lead', 'manager', 'director']);
function isEarly(r) {
  if (r.type === 'internship' || r.type === 'apprentice' || r.level === 'internship') return true;
  if (SENIOR_LEVELS.has(r.level)) return false;
  if (r.exp_min != null) return r.exp_min <= 1 && (r.exp_max == null || r.exp_max <= 3);
  return r.level === 'entry' || r.level === 'junior';
}

/**
 * Can someone with no experience at all apply? Years stated by the employer
 * decide: the range must start at 0 (and end by 3, so "0–8 years" is not a
 * fresher role). With no years stated: internships, apprenticeships and roles
 * the employer calls entry level, graduate or trainee. Anything asking for a
 * year or more is out, an internship too.
 */
function isFresher(r) {
  if (SENIOR_LEVELS.has(r.level) || r.level === 'mid') return false;
  const student = r.type === 'internship' || r.type === 'apprentice' || r.level === 'internship';
  if (r.exp_min != null) return r.exp_min === 0 && (student || r.exp_max == null || r.exp_max <= 3);
  return student || r.level === 'entry';
}

/**
 * Which filters reject each row, in one pass: a row that fails none counts
 * everywhere; one that fails exactly one filter still counts in that filter's
 * own options (disjunctive counts); the rest count nowhere. Rows keep the
 * order they came in.
 */
function sortByFailure(rows, f) {
  const pass = [];
  const onlyFails = new Map(); // filter → rows failing only it
  const tests = activeTests(f);
  const n = tests.length;
  for (const r of rows) {
    let failed = -1;
    let i = 0;
    for (; i < n; i++) {
      if (!tests[i][1](r, f)) {
        if (failed >= 0) break;
        failed = i;
      }
    }
    if (i < n) continue; // two filters reject it
    if (failed < 0) pass.push(r);
    else {
      const name = tests[failed][0];
      const list = onlyFails.get(name);
      if (list) list.push(r);
      else onlyFails.set(name, [r]);
    }
  }
  return { pass, onlyFails };
}

function facets(idx, f, split) {
  const { companies, cityName, skillName } = idx;
  // The rows one filter's options are counted over: every match, plus those only that filter rejects.
  const sub = (name) => (split.onlyFails.has(name) ? [split.pass, split.onlyFails.get(name)] : [split.pass]);
  const now = Date.now();
  const out = {};
  const byCount = (m, label, top = 40) => [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, top).map(([value, count]) => ({ value, label: label(value), count }));
  const cities = tally(sub('city'), (r) => citiesFor(r, f));
  const remote = tallyIf(sub('city'), (r) => r.remote);
  if (remote) cities.set('remote', remote);
  out.city = byCount(cities, (v) => (v === 'remote' ? 'Remote' : cityName.get(v) || v), 60);
  out.workplace = byCount(tally(sub('workplace'), (r) => r.workplace || (r.remote ? 'remote' : null)), (v) => WORKPLACE_LABELS[v] || v);
  out.type = byCount(tally(sub('type'), (r) => r.type), (v) => TYPE_LABELS[v] || v);
  const lv = tally(sub('level'), (r) => r.level);
  out.level = Object.keys(LEVEL_LABELS).map((v) => ({ value: v, label: LEVEL_LABELS[v], count: lv.get(v) || 0 }));
  out.field = byCount(tally(sub('field'), (r) => r.field), (v) => FIELD_LABELS[v] || v);
  out.family = byCount(tally(sub('family'), (r) => r.family), (v) => FAMILY_LABELS[v] || v);
  out.tech = tallyIf(sub('family'), (r) => r.tech === 1);
  out.kind = byCount(tally(sub('kind'), (r) => r.company.kind), (v) => KIND_LABELS[v] || v);
  out.company = byCount(tally(sub('company'), (r) => r.company_id), (v) => companies.get(v)?.name || v, 400);
  const skillCounts = new Map();
  for (const rows of sub('skills')) for (const r of rows) for (const s of r.skills) skillCounts.set(s.id, (skillCounts.get(s.id) || 0) + 1);
  out.skills = byCount(skillCounts, (v) => skillName.get(v) || v, 80);
  out.country = byCount(tally(sub('country'), (r) => r.countries), (v) => v, 60);
  const expRows = sub('exp');
  out.exp = [
    { value: '0-1', label: '0–1 years', from: 0, to: 1 },
    { value: '1-3', label: '1–3 years', from: 1, to: 3 },
    { value: '3-5', label: '4–5 years', from: 3, to: 5 },
    { value: '5-8', label: '6–8 years', from: 5, to: 8 },
    { value: '8-99', label: '9+ years', from: 8, to: 99 },
  ].map((b) => ({ ...b, count: tallyIf(expRows, (r) => r.exp_min != null && inBand(r.exp_min, b.from, b.to, r.exp_max)) }));
  out.expStated = tallyIf(expRows, (r) => r.exp_min != null);
  const payRows = sub('pay');
  out.payStated = tallyIf(payRows, (r) => r.pay_min != null || r.pay_max != null);
  out.ctc = [3, 6, 10, 15, 20, 30, 50].map((l) => ({ value: l, label: `${l}+ LPA`, count: tallyIf(payRows, (r) => (r.pay_inr_max ?? r.pay_inr_min ?? -1) >= l * 1e5) }));
  out.posted = [1, 3, 7, 14, 30].map((d) => ({ value: d, label: d === 1 ? 'Last 24 hours' : `Last ${d} days`, count: tallyIf(sub('posted'), (r) => r.when >= now - d * 86400e3) }));
  out.closing = [3, 7, 14, 30].map((d) => ({ value: d, label: `Closing in ${d} days`, count: tallyIf(sub('closing'), (r) => closesWithin(r, d, now)) }));
  out.early = tallyIf(sub('early'), (r) => r.early);
  out.fresher = tallyIf(sub('early'), (r) => r.fresher);
  const srcRows = sub('source');
  out.source = [{ value: 'all', label: 'All sources', count: tallyIf(srcRows, () => true) }, { value: 'own', label: "Company's own site only", count: tallyIf(srcRows, (r) => r.tier <= 2) }];
  return out;
}

function payText(r) {
  if (r.pay_min == null && r.pay_max == null) return null;
  const cur = r.pay_currency;
  const per = r.pay_period === 'month' ? ' a month' : r.pay_period === 'hour' ? ' an hour' : ' a year';
  const fmt = (n) => {
    if (n == null) return null;
    if (cur === 'INR') return r.pay_period === 'year' && n >= 1e5 ? `₹${+(n / 1e5).toFixed(n % 1e5 ? 1 : 0)}L` : `₹${Math.round(n).toLocaleString('en-IN')}`;
    const sym = { USD: '$', GBP: '£', EUR: '€', SGD: 'S$', CAD: 'C$', AUD: 'A$' }[cur] || `${cur} `;
    return n >= 1000 ? `${sym}${Math.round(n / 1000)}k` : `${sym}${n}`;
  };
  const a = fmt(r.pay_min);
  const b = fmt(r.pay_max);
  // Only a top figure: say so, so "up to 10 LPA" never reads as a fixed pay. A
  // single stated figure is stored as pay_min alone, so it is shown as it is.
  return `${a && b ? (a === b ? a : `${a}–${b}`) : b ? `Up to ${b}` : a}${per}`;
}

/** The light form of an opening sent to the feed. */
function card(r) {
  return {
    id: r.id,
    title: r.title,
    company: r.company,
    places: r.places.slice(0, 4).map((p) => p.city || p.text),
    placeCount: r.places.length,
    workplace: r.workplace || (r.remote ? 'remote' : null),
    type: r.type,
    level: r.level,
    field: r.field,
    fieldLabel: FIELD_LABELS[r.field] || null,
    family: r.family,
    familyLabel: FAMILY_LABELS[r.family] || null,
    exp: r.exp_min != null ? { min: r.exp_min, max: r.exp_max } : null,
    pay: payText(r),
    postedAt: r.posted_at,
    firstSeen: r.first_seen,
    lastChecked: r.last_checked,
    closesAt: r.closes_at,
    updated: r.version > 1,
    skills: r.skills.map((s) => s.name),
    trust: r.trust,
    own: r.tier <= 2,
    source: r.source_id,
  };
}

// Recent work, kept with the index it was done on (a rebuild drops it all):
// whole answers (many visitors open the same first page), the matching rows
// (the next page of a list is a slice) and the counts (a new sort or page
// keeps them). A minute at most, since "last 24 hours" moves with the clock.
const KEEP_MS = 60e3;
const ANSWERS_MAX = 200;
const LISTS_MAX = 24; // each holds up to one pointer per opening
const FACETS_MAX = 100;
function kept(map, key, max, make) {
  const hit = map.get(key);
  if (hit && Date.now() - hit.at < KEEP_MS) return hit.value;
  const value = make();
  map.delete(key);
  if (map.size >= max) map.delete(map.keys().next().value);
  map.set(key, { at: Date.now(), value });
  return value;
}

async function search(query = {}, { limit = 30, offset = 0, withFacets = true } = {}) {
  const idx = await index();
  const f = parseFilters(query);
  const lim = Math.max(1, Math.min(100, Number(limit) || 30));
  const off = Math.max(0, Number(offset) || 0);
  // Everything that changes an answer is in its key; the counts do not depend on the order.
  const { sort, have, ...choice } = f;
  const filterKey = JSON.stringify(choice);
  const listKey = `${sort}|${have.join()}|${filterKey}`;
  return kept(idx.answers, `${lim}|${off}|${withFacets}|${listKey}`, ANSWERS_MAX, () => {
    let split = null;
    const hits = kept(idx.lists, listKey, LISTS_MAX, () => {
      split = sortByFailure(ordered(idx, BASE_ORDER[sort] || sort), f);
      if (sort === 'match') return byMatch(split.pass, f);
      if (sort !== 'relevance' || !f.q) return split.pass;
      return split.pass.map((r) => [relevance(r, f), r]).sort((a, b) => b[0] - a[0] || b[1].when - a[1].when).map((x) => x[1]);
    });
    return {
      total: hits.length,
      items: hits.slice(off, off + lim).map(card),
      facets: withFacets ? kept(idx.facets, filterKey, FACETS_MAX, () => facets(idx, f, split || sortByFailure(idx.rows, f))) : undefined,
      filters: f,
    };
  });
}

/**
 * Up to four more at the same company and up to five like it elsewhere (same
 * field, closest level, most skills in common; one per company), so a big
 * employer never crowds out the rest. Kept for each opening like any answer.
 */
async function similar(o) {
  const idx = await index();
  return kept(idx.answers, `similar|${o.id}|${o.version}`, ANSWERS_MAX, () => {
    let asked = [];
    try { asked = JSON.parse(o.skills || '[]'); } catch { /* stored by us; empty on damage */ }
    const skills = new Set(asked.map((s) => s.id));
    const common = (r) => r.skills.reduce((n, s) => n + (skills.has(s.id) ? 1 : 0), 0);
    const score = (r, shared) => shared + (r.level === o.level ? 3 : 0) + (r.type === o.type ? 1 : 0);
    const best = (a, b) => b[0] - a[0] || b[1].when - a[1].when;
    const same = (idx.byCompany.get(o.company_id) || []).filter((r) => r.id !== o.id).map((r) => [score(r, common(r)), r]);
    const like = [];
    for (const r of idx.rows) {
      if (r.field !== o.field || r.in_india !== o.in_india || r.company_id === o.company_id) continue;
      const shared = common(r);
      if (r.level === o.level || shared >= 2) like.push([score(r, shared), r]);
    }
    const seen = new Set();
    const spread = like.sort(best).filter(([, r]) => !seen.has(r.company_id) && seen.add(r.company_id));
    return [...same.sort(best).slice(0, 4), ...spread.slice(0, 5)].map(([, r]) => card(r));
  });
}

/** Work a page needs from the whole index, done once for each index: `make(idx)` under a name. */
async function once(name, make) {
  const idx = await index();
  return kept(idx.answers, `once|${name}`, ANSWERS_MAX, () => make(idx));
}

/** Build the list before the first visitor asks for it (at boot). */
const warm = () => search({}).then(() => {});

/** Rebuild the index now and wait for it (tests, and right after staff publish). */
const reload = () => load();

module.exports = { isEarly, isFresher, inBand, similar, once, warm, index, invalidate, reload, search, parseFilters, matches, card, payText, LEVEL_LABELS, TYPE_LABELS, WORKPLACE_LABELS };

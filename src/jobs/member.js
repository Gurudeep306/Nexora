// Jobs: what a member keeps besides the tracker (docs/jobs/README.md §12, §9).
//
//   Saved searches  a name and the filters' address ("type=internship&city=pune").
//                   Following a company is a saved search for that company.
//                   With alerts on, new openings that match reach the Inbox and,
//                   where the member allowed it, their devices.
//   Skills          the skills the member says they know, for "matches 4 of
//                   your skills" and the Best match order. Never guessed.
//   Reminders       a saved opening whose last date is within two days, and a
//                   next step whose day has come: once each.
//
// These tables live in core (the default store); openings live in the jobs
// store, so rows are matched in code, never joined.
'use strict';

const { all, get, run } = require('../db');
const feed = require('./feed');

const MAX_SEARCHES = 25;
const MAX_SKILLS = 80;
const ALERT_GAP_MS = 12 * 3600e3; // at most one alert per search in this time
const KEYS = ['q', 'where', 'city', 'country', 'workplace', 'type', 'level', 'field', 'family', 'company', 'kind', 'skills', 'exp', 'exp_stated', 'ctc_min', 'pay', 'posted', 'closing', 'source', 'early', 'sort'];

let ready = null;
function ensureMemberSchema() {
  if (!ready) {
    ready = (async () => {
      await run(`CREATE TABLE IF NOT EXISTS jobs_searches (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL,
        name TEXT NOT NULL,
        query TEXT NOT NULL,
        alert INTEGER NOT NULL DEFAULT 1,
        seen_at TEXT NOT NULL,
        notified_at TEXT,
        created_at TEXT NOT NULL
      )`);
      await run('CREATE UNIQUE INDEX IF NOT EXISTS idx_jobs_searches_once ON jobs_searches(username, query)');
      await run('CREATE TABLE IF NOT EXISTS jobs_skills (username TEXT PRIMARY KEY, skills TEXT NOT NULL, updated_at TEXT NOT NULL)');
      await require('./keys').ensureTrackerColumns();
    })().catch((e) => {
      ready = null;
      throw e;
    });
  }
  return ready;
}

/* ── The filters' address ───────────────────────────────────────────────── */

/** A clean, ordered address: known filters only, so the same search is saved once. */
function cleanQuery(text) {
  const from = new URLSearchParams(String(text || '').replace(/^\?/, '').slice(0, 1500));
  const out = new URLSearchParams();
  for (const k of KEYS) {
    const v = (from.get(k) || '').trim().slice(0, 400);
    if (v) out.set(k, v);
  }
  return out.toString();
}

/** The address as the feed's filters (the page writes exp=0-1; the feed reads exp_from and exp_to). */
function filtersOf(query) {
  const q = Object.fromEntries(new URLSearchParams(query));
  const m = /^(\d+)-(\d+)$/.exec(q.exp || '');
  if (m) Object.assign(q, { exp_from: m[1], exp_to: m[2] });
  return feed.parseFilters(q);
}

/** How many openings match, and how many of them Nexora first saw after `since` (a time in ms). */
function countOf(rows, query, since) {
  const f = filtersOf(query);
  let total = 0;
  let fresh = 0;
  for (const r of rows) {
    if (!feed.matches(r, f)) continue;
    total++;
    if (r.seen > since) fresh++;
  }
  return { total, fresh };
}

/* ── Saved searches ─────────────────────────────────────────────────────── */

const view = (s, n) => ({ id: s.id, name: s.name, query: s.query, alert: !!s.alert, seenAt: s.seen_at, createdAt: s.created_at, ...n });

async function searches(username) {
  await ensureMemberSchema();
  const list = await all('SELECT * FROM jobs_searches WHERE username = ? ORDER BY created_at DESC, id DESC', [username]);
  if (!list.length) return [];
  const { rows } = await feed.index();
  return list.map((s) => view(s, countOf(rows, s.query, Date.parse(s.seen_at) || 0)));
}

const refuse = (message, status = 400) => Object.assign(new Error(message), { status });

async function addSearch(username, { name, query, alert = true } = {}) {
  await ensureMemberSchema();
  const clean = cleanQuery(query);
  const label = String(name || '').replace(/\s+/g, ' ').trim().slice(0, 60);
  if (!clean) throw refuse('Choose a filter or type a search first.');
  if (!label) throw refuse('Give the search a name.');
  const had = await get('SELECT * FROM jobs_searches WHERE username = ? AND query = ?', [username, clean]);
  if (!had) {
    const n = await get('SELECT COUNT(*) AS n FROM jobs_searches WHERE username = ?', [username]);
    if (n.n >= MAX_SEARCHES) throw refuse(`You can keep ${MAX_SEARCHES} searches. Remove one first.`, 409);
  }
  const at = new Date().toISOString();
  await run(
    `INSERT INTO jobs_searches (username, name, query, alert, seen_at, notified_at, created_at) VALUES (?,?,?,?,?,?,?)
     ON CONFLICT(username, query) DO UPDATE SET name = excluded.name, alert = excluded.alert`,
    [username, label, clean, alert ? 1 : 0, at, at, at],
  );
  const s = await get('SELECT * FROM jobs_searches WHERE username = ? AND query = ?', [username, clean]);
  const { rows } = await feed.index();
  return view(s, countOf(rows, clean, Date.parse(s.seen_at)));
}

async function changeSearch(username, id, { name, alert, seen } = {}) {
  await ensureMemberSchema();
  const s = await get('SELECT * FROM jobs_searches WHERE id = ? AND username = ?', [id, username]);
  if (!s) throw refuse('Not found', 404);
  const label = name === undefined ? s.name : String(name).replace(/\s+/g, ' ').trim().slice(0, 60);
  if (!label) throw refuse('Give the search a name.');
  const now = new Date().toISOString();
  // Turning alerts on starts from now: nothing older is announced.
  const on = alert === undefined ? s.alert : alert ? 1 : 0;
  await run('UPDATE jobs_searches SET name = ?, alert = ?, seen_at = ?, notified_at = ? WHERE id = ?', [label, on, seen ? now : s.seen_at, seen || (on && !s.alert) ? now : s.notified_at, id]);
}

async function removeSearch(username, id) {
  await ensureMemberSchema();
  await run('DELETE FROM jobs_searches WHERE id = ? AND username = ?', [id, username]);
}

/* ── Skills ─────────────────────────────────────────────────────────────── */

const DICT = require('../../content/jobs/skills.json');
const LEARN = require('../../content/jobs/skill-learn.json').learn;
const SKILLS = new Map(DICT.skills.map((s) => [s.id, s]));

/** Every skill the reader knows, for the picker: { id, name, group }. */
const skillList = () => ({ groups: DICT.groups, skills: DICT.skills.map((s) => ({ id: s.id, name: s.name, group: s.group })) });
/** Where Nexora teaches a skill, or null. */
const learnFor = (id) => LEARN[id] || null;

async function skillsOf(username) {
  await ensureMemberSchema();
  const r = await get('SELECT skills FROM jobs_skills WHERE username = ?', [username]);
  let ids = [];
  try { ids = JSON.parse(r?.skills || '[]'); } catch { /* stored by us; empty on damage */ }
  return ids.filter((id) => SKILLS.has(id)).map((id) => ({ id, name: SKILLS.get(id).name }));
}

async function setSkills(username, ids) {
  await ensureMemberSchema();
  if (!Array.isArray(ids)) throw refuse('Send a list of skills.');
  const clean = [...new Set(ids.map(String))].filter((id) => SKILLS.has(id)).slice(0, MAX_SKILLS);
  await run('INSERT INTO jobs_skills (username, skills, updated_at) VALUES (?,?,?) ON CONFLICT(username) DO UPDATE SET skills = excluded.skills, updated_at = excluded.updated_at', [username, JSON.stringify(clean), new Date().toISOString()]);
  return skillsOf(username);
}

/* ── Alerts and reminders (each housekeeping run) ───────────────────────── */

async function tell(username, { title, link, tag }) {
  await run('INSERT INTO social_notifications(username, actor, type, post_id, comment_id, created_at, ref) VALUES(?,?,?,?,?,?,?)', [username, username, 'job_alert', null, null, Date.now(), JSON.stringify({ link, title: title.slice(0, 140) })]);
  await require('../push').sendTo(username, { title: 'NexoraGuru Jobs', body: title, url: link, tag, icon: '/apple-touch-icon.png' }, { type: 'job_alert' }).catch(() => 0);
}

const plural = (n, one) => `${n} new ${one}${n === 1 ? '' : 's'}`;

async function alertSearches(now) {
  const due = await all('SELECT * FROM jobs_searches WHERE alert = 1 AND (notified_at IS NULL OR notified_at <= ?) ORDER BY id LIMIT 2000', [new Date(now - ALERT_GAP_MS).toISOString()]);
  if (!due.length) return 0;
  const { rows } = await feed.index();
  // Only openings first seen since the oldest alert can count: a short list, scanned once per search.
  const oldest = Math.min(...due.map((s) => Date.parse(s.notified_at) || 0));
  const recent = rows.filter((r) => r.seen > oldest);
  let sent = 0;
  for (const s of due) {
    const { fresh } = countOf(recent, s.query, Date.parse(s.notified_at) || 0);
    if (!fresh) continue;
    // Marked first: a failure never sends the same alert twice.
    await run('UPDATE jobs_searches SET notified_at = ? WHERE id = ?', [new Date(now).toISOString(), s.id]);
    const p = new URLSearchParams(s.query);
    p.set('sort', 'new');
    await tell(s.username, { title: `${plural(fresh, 'opening')}: ${s.name}`, link: `/jobs?${p}`, tag: `jobs-${s.id}` });
    sent++;
  }
  return sent;
}

/** India's calendar day ("2026-12-22"): the day a student means by "tomorrow". */
const indiaDay = (ms) => new Date(ms + 5.5 * 3600e3).toISOString().slice(0, 10);

async function remindTracked(now) {
  const list = await all("SELECT username, opening_id, state, next_at, next_what, reminded, title_snap FROM jobs_tracker WHERE state = 'saved' OR next_at IS NOT NULL");
  if (!list.length) return 0;
  const openings = await require('./keys').openingsByIds(list.map((t) => t.opening_id), 'id, title, status, closes_at');
  const today = indiaDay(now);
  let sent = 0;
  for (const t of list) {
    const o = openings.get(Number(t.opening_id));
    const title = o?.title || t.title_snap || 'An opening';
    const said = new Set(String(t.reminded || '').split('|').filter(Boolean));
    const todo = [];
    const closes = Date.parse(o?.closes_at || '');
    if (t.state === 'saved' && o?.status === 'open' && closes > now && closes - now < 48 * 3600e3) {
      const day = indiaDay(closes);
      todo.push([`close:${day}`, `Last date ${day === today ? 'today' : day === indiaDay(now + 86400e3) ? 'tomorrow' : `on ${day}`}: ${title}`]);
    }
    if (t.next_at && t.next_at <= today) todo.push([`next:${t.next_at}:${t.next_what || ''}`.replace(/\|/g, ' '), `${t.next_what || 'Next step'}${t.next_at === today ? ' today' : ''}: ${title}`]);
    const fresh = todo.filter(([k]) => !said.has(k));
    if (!fresh.length) continue;
    for (const [k] of fresh) said.add(k);
    await run('UPDATE jobs_tracker SET reminded = ? WHERE username = ? AND opening_id = ?', [[...said].slice(-6).join('|'), t.username, t.opening_id]);
    for (const [k, words] of fresh) {
      await tell(t.username, { title: words, link: k.startsWith('close') ? `/jobs/${t.opening_id}` : `/jobs/tracker?open=${t.opening_id}`, tag: `job-${t.opening_id}` });
      sent++;
    }
  }
  return sent;
}

async function step(now = Date.now()) {
  await ensureMemberSchema();
  return { searches: await alertSearches(now), reminders: await remindTracked(now) };
}

module.exports = { ensureMemberSchema, cleanQuery, filtersOf, searches, addSearch, changeSearch, removeSearch, skillList, skillsOf, setSkills, learnFor, step, MAX_SEARCHES };

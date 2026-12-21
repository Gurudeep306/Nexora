// Jobs → a Telegram channel (docs/jobs/README.md §19, owner's ask 2026-12-21).
//
// New openings are posted to the owner's own Telegram channel by the owner's
// own bot, through Telegram's free Bot API. Staff connect it once in
// Admin → Jobs → Telegram: the bot's token (sealed at rest, src/vault.js,
// only its last four characters ever go back to a browser) and the channel.
// After that it runs by itself on the jobs housekeeping tick (every 10
// minutes, src/jobs/run.js):
//
//   - Only openings the site itself shows: open, past staff review, not past
//     their last date, not waiting on Admin → Jobs → Check, company not hidden.
//   - Only what the filters allow (India, job families, levels).
//   - Never an old backlog: when the channel is connected, only openings
//     found from then on count, and an opening older than 3 days is never
//     posted (one approved late by staff still is, while it is fresh).
//   - Never twice: every opening posted (or counted in a round-up) is kept in
//     jobs_telegram_sent.
//   - Never spam: at most `perRun` posts a tick and `perDay` a day (India's
//     day); the rest go into one short round-up at most every few hours,
//     listing the newest and linking to the jobs page for the rest. Telegram
//     allows about 20 posts a minute in a channel; posts are 1.5 s apart.
//
// Each post is the employer's own facts (title, company, place, pay as the
// employer wrote it, experience, last date) and a link to the opening's page
// on NexoraGuru, where the full description and Apply live (§5.8).
'use strict';

const { all, get, run } = require('../db');
const { seal, open, last4 } = require('../vault');
const { ensureJobsSchema } = require('./schema');
const { TECH_FAMILIES, FAMILY_LABELS } = require('./families');

const KEY = 'jobs_telegram';
const API = 'https://api.telegram.org';
const FRESH_MS = 3 * 24 * 3600e3;
const GAP_MS = 1500;
const LEVELS = ['internship', 'entry', 'junior', 'mid', 'senior', 'lead', 'manager', 'director'];
const TOKEN_RE = /^\d{5,15}:[A-Za-z0-9_-]{30,60}$/;
const CHAT_RE = /^(@[A-Za-z][A-Za-z0-9_]{3,31}|-?\d{5,20})$/;
const DEFAULTS = {
  enabled: false,
  chat: '',
  chatTitle: '',
  india: true,
  families: [],
  levels: [],
  perRun: 6,
  perDay: 40,
  digestHours: 3,
  // How each job looks: 'card' (a picture with the logo and the facts, and the
  // details as its caption) or 'text' (the details alone).
  style: 'card',
  hashtags: true,
  // Edit a post to say "Closed" once its opening closes.
  markClosed: true,
  // The owner's filters for automatic posts (Admin → Jobs → Telegram → Automatic).
  exp: [], // bands: '0-1' (fresher), '1-3', '3-5', '5+'
  payOnly: false, // only openings that state pay
  ctcMin: 0, // lakhs a year; 0 = any (needs a stated rupee CTC)
  workplaces: [], // 'remote' | 'hybrid' | 'onsite'
  cities: [], // city names, any of them
  include: [], // words: the title, company or skills must have one
  exclude: [], // words: none of them in the title
};
const EXP_BANDS = { '0-1': [0, 1], '1-3': [1, 3], '3-5': [3, 5], '5+': [5, 99] };
const WORKPLACES = ['remote', 'hybrid', 'onsite'];

let busy = false;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const siteBase = () => String(process.env.PUBLIC_URL || process.env.APP_URL || 'https://nexoraguru.in').replace(/\/+$/, '');
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);
const fail = (msg, status = 400) => Object.assign(new Error(msg), { status });

/* ── Settings (core: site_settings) ─────────────────────────────────────── */

async function readRaw() {
  const row = await get('SELECT value FROM site_settings WHERE key = ?', [KEY]).catch(() => null);
  try {
    return { ...DEFAULTS, ...(row ? JSON.parse(row.value) || {} : {}) };
  } catch {
    return { ...DEFAULTS };
  }
}

async function writeRaw(c, by) {
  await run(
    `INSERT INTO site_settings(key, value, updated_by, updated_at) VALUES(?,?,?,?)
     ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_by=excluded.updated_by, updated_at=excluded.updated_at`,
    [KEY, JSON.stringify(c), by || null, Date.now()],
  );
}

/** What the admin page may see: never the token. */
function publicView(c) {
  return {
    enabled: !!c.enabled,
    connected: !!(c.token && c.chat),
    tokenLast4: c.tokenLast4 || '',
    botName: c.botName || '',
    chat: c.chat || '',
    chatTitle: c.chatTitle || '',
    india: !!c.india,
    families: c.families || [],
    levels: c.levels || [],
    perRun: c.perRun,
    perDay: c.perDay,
    digestHours: c.digestHours,
    style: c.style === 'text' ? 'text' : 'card',
    hashtags: c.hashtags !== false,
    markClosed: c.markClosed !== false,
    exp: c.exp || [],
    payOnly: !!c.payOnly,
    ctcMin: Number(c.ctcMin) || 0,
    workplaces: c.workplaces || [],
    cities: c.cities || [],
    include: c.include || [],
    exclude: c.exclude || [],
    lastError: c.lastError || null,
    lastErrorAt: c.lastErrorAt || null,
    options: {
      families: TECH_FAMILIES.map((id) => ({ id, label: FAMILY_LABELS[id] || id })),
      levels: LEVELS,
      exp: Object.keys(EXP_BANDS),
      workplaces: WORKPLACES,
    },
  };
}

async function settings() {
  return publicView(await readRaw());
}

/* ── The Bot API ────────────────────────────────────────────────────────── */

async function call(token, method, body, { fetchImpl = globalThis.fetch, timeoutMs = 15000 } = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  const form = typeof FormData !== 'undefined' && body instanceof FormData;
  try {
    const r = await fetchImpl(`${API}/bot${token}/${method}`, {
      method: 'POST',
      // A picture goes as multipart form data (fetch sets its boundary); everything else as JSON.
      headers: form ? undefined : { 'content-type': 'application/json' },
      body: form ? body : JSON.stringify(body || {}),
      signal: ctrl.signal,
    });
    const j = await r.json().catch(() => ({}));
    if (!j.ok) {
      const e = new Error(`Telegram said: ${String(j.description || `error ${r.status}`).slice(0, 200)}`);
      e.retryAfter = j.parameters?.retry_after || 0;
      e.code = j.error_code || r.status;
      throw e;
    }
    return j.result;
  } catch (e) {
    if (e.name === 'AbortError') throw new Error(`Telegram did not answer in ${Math.round(timeoutMs / 1000)} seconds. Try again in a minute.`);
    // No answer at all (network down, host refused): say so plainly.
    if (!e.code) throw new Error('Telegram could not be reached from the server. Try again in a minute.');
    // Never let the token reach a log or the admin page.
    e.message = String(e.message || '').split(token).join('…');
    throw e;
  } finally {
    clearTimeout(timer);
  }
}

/** Checks the bot can post in the channel; returns the names to show. */
async function verify(token, chat, opts) {
  const me = await call(token, 'getMe', {}, opts).catch((e) => {
    if (e.code === 401 || e.code === 404) throw fail('Telegram does not know that token. Copy it again from @BotFather.');
    throw e;
  });
  const ch = await call(token, 'getChat', { chat_id: chat }, opts).catch((e) => {
    if (!e.code) throw e;
    throw fail('The bot cannot see that channel. Add the bot to the channel as an admin, then try again.');
  });
  const member = await call(token, 'getChatMember', { chat_id: chat, user_id: me.id }, opts).catch(() => null);
  const isAdmin = member && (member.status === 'creator' || member.status === 'administrator');
  const canPost = ch.type !== 'channel' || (isAdmin && member.can_post_messages !== false);
  if (!canPost) throw fail('The bot is in the channel but cannot post. Make it an admin with "Post messages" allowed.');
  return { botName: me.username ? `@${me.username}` : me.first_name || 'bot', chatTitle: ch.title || ch.username || String(chat), chatId: ch.id };
}

/* ── Saving ─────────────────────────────────────────────────────────────── */

const clampInt = (v, lo, hi, d) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : d;
};

/**
 * Saves the connection and filters. A new token or channel is checked with
 * Telegram first. Turning it on (or connecting a new channel) starts from
 * now: nothing found before is posted.
 */
async function save(body = {}, by = null, opts = {}) {
  const prev = await readRaw();
  const next = { ...prev };
  const token = typeof body.token === 'string' ? body.token.trim() : '';
  if (token && !TOKEN_RE.test(token)) throw fail('That doesn’t look like a bot token. It looks like 123456789:AA… (from @BotFather).');
  if (body.chat != null) {
    let chat = String(body.chat).trim().replace(/^(https?:\/\/)?t\.me\//i, '@');
    if (chat && !chat.startsWith('@') && !/^-?\d+$/.test(chat)) chat = `@${chat}`;
    if (chat && !CHAT_RE.test(chat)) throw fail('Enter the channel as @name, or its number (like -1001234567890).');
    next.chat = chat;
  }
  if (body.disconnect) {
    Object.assign(next, { token: '', tokenLast4: '', botName: '', chat: '', chatTitle: '', enabled: false });
  }
  if (token) next.token = seal(token);
  const realToken = token || (next.token ? open(next.token) : '');
  const chatChanged = next.chat !== prev.chat;
  if ((token || chatChanged) && realToken && next.chat) {
    const v = await verify(realToken, next.chat, opts);
    next.botName = v.botName;
    next.chatTitle = v.chatTitle;
  } else if (chatChanged) next.chatTitle = '';
  if (token) next.tokenLast4 = last4(token);
  if (body.india != null) next.india = !!body.india;
  if (Array.isArray(body.families)) next.families = body.families.map(String).filter((f) => TECH_FAMILIES.includes(f));
  if (Array.isArray(body.levels)) next.levels = body.levels.map(String).filter((l) => LEVELS.includes(l));
  if (body.perRun != null) next.perRun = clampInt(body.perRun, 1, 15, DEFAULTS.perRun);
  if (body.perDay != null) next.perDay = clampInt(body.perDay, 1, 200, DEFAULTS.perDay);
  if (body.digestHours != null) next.digestHours = clampInt(body.digestHours, 0, 24, DEFAULTS.digestHours);
  const words = (v) => [...new Set((Array.isArray(v) ? v : String(v || '').split(','))
    .map((w) => String(w).replace(/\s+/g, ' ').trim().toLowerCase()).filter((w) => w.length >= 2 && w.length <= 40))].slice(0, 30);
  if (Array.isArray(body.exp)) next.exp = body.exp.map(String).filter((b) => EXP_BANDS[b]);
  if (body.payOnly != null) next.payOnly = !!body.payOnly;
  if (body.ctcMin != null) next.ctcMin = clampInt(body.ctcMin, 0, 200, 0);
  if (Array.isArray(body.workplaces)) next.workplaces = body.workplaces.map(String).filter((w) => WORKPLACES.includes(w));
  if (body.cities != null) next.cities = words(body.cities);
  if (body.include != null) next.include = words(body.include);
  if (body.exclude != null) next.exclude = words(body.exclude);
  if (body.style != null) next.style = body.style === 'text' ? 'text' : 'card';
  if (body.hashtags != null) next.hashtags = !!body.hashtags;
  if (body.markClosed != null) next.markClosed = !!body.markClosed;
  if (body.enabled != null) next.enabled = !!body.enabled;
  if (next.enabled && !(next.token && next.chat)) throw fail('Connect a bot and a channel first.');
  // Start from now when switched on or pointed at a new channel.
  if (next.enabled && (!prev.enabled || chatChanged)) await setFloor();
  if (body.enabled === true) next.lastError = null;
  await writeRaw(next, by);
  return publicView(next);
}

/* ── State (jobs store: jobs_telegram_sent, jobs_settings) ──────────────── */

async function ensureTables() {
  await ensureJobsSchema();
  await run(`CREATE TABLE IF NOT EXISTS jobs_telegram_sent (
    opening_id INTEGER PRIMARY KEY,
    at TEXT NOT NULL,
    kind TEXT NOT NULL,
    message_id INTEGER
  )`);
  await run('CREATE INDEX IF NOT EXISTS idx_jobs_telegram_sent_at ON jobs_telegram_sent(at)');
  // v2: what the post showed (so a closed job's post can still be edited after
  // the opening is gone), how it was sent, and when it was marked closed or deleted.
  const cols = new Set((await all('PRAGMA table_info(jobs_telegram_sent)')).map((c) => c.name));
  for (const [name, type] of [['title_snap', 'TEXT'], ['company_snap', 'TEXT'], ['mode', 'TEXT'], ['closed_at', 'TEXT'], ['deleted_at', 'TEXT'], ['by_user', 'TEXT']]) {
    if (!cols.has(name)) await run(`ALTER TABLE jobs_telegram_sent ADD COLUMN ${name} ${type}`);
  }
  // Jobs staff chose to send: now, or at a time they set.
  await run(`CREATE TABLE IF NOT EXISTS jobs_telegram_queue (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    opening_id INTEGER NOT NULL,
    send_at TEXT NOT NULL,
    state TEXT NOT NULL DEFAULT 'waiting',
    again INTEGER NOT NULL DEFAULT 0,
    added_by TEXT,
    added_at TEXT NOT NULL,
    sent_at TEXT,
    error TEXT
  )`);
  await run('CREATE INDEX IF NOT EXISTS idx_jobs_telegram_queue_due ON jobs_telegram_queue(state, send_at)');
  // Every automatic run, so staff see what it did and why (Admin → Telegram → Automatic).
  await run(`CREATE TABLE IF NOT EXISTS jobs_telegram_runs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    at TEXT NOT NULL,
    trigger TEXT NOT NULL,
    found INTEGER NOT NULL DEFAULT 0,
    matched INTEGER NOT NULL DEFAULT 0,
    posted INTEGER NOT NULL DEFAULT 0,
    digest INTEGER NOT NULL DEFAULT 0,
    closed INTEGER NOT NULL DEFAULT 0,
    note TEXT
  )`);
}

/** One line in the automatic posting's activity. */
async function logRun(r) {
  await run(
    'INSERT INTO jobs_telegram_runs (at, trigger, found, matched, posted, digest, closed, note) VALUES (?,?,?,?,?,?,?,?)',
    [r.at, r.trigger, r.found || 0, r.matched || 0, r.posted || 0, r.digest || 0, r.closed || 0, r.note ? String(r.note).slice(0, 300) : null],
  );
  await run('DELETE FROM jobs_telegram_runs WHERE at < ?', [new Date(Date.parse(r.at) - 14 * 86400e3).toISOString()]);
}

async function setting(key) {
  return (await get('SELECT value FROM jobs_settings WHERE key = ?', [key]))?.value ?? null;
}
async function setSetting(key, value) {
  await run('INSERT INTO jobs_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', [key, String(value)]);
}

/** Openings found before this id are never posted. */
async function setFloor() {
  await ensureTables();
  const max = (await get('SELECT MAX(id) AS m FROM jobs_openings'))?.m || 0;
  await setSetting('tg_floor', max);
  return max;
}

/** India's date, so "a day" matches the owner's. */
const indiaDay = (ms = Date.now()) => new Date(ms + 5.5 * 3600e3).toISOString().slice(0, 10);

/* ── Reading an opening ─────────────────────────────────────────────────── */

const OPENING_COLS = `o.id, o.title, o.title_key, o.company_id, c.name AS company, c.kind AS company_kind, o.places, o.in_india, o.remote,
  o.workplace, o.level, o.type, o.family, o.pay_min, o.pay_max, o.pay_currency, o.pay_period, o.pay_quote, o.exp_min, o.exp_max,
  o.pay_inr_min, o.pay_inr_max, o.apply_url, o.url,
  o.closes_at, o.first_seen, o.posted_at, o.source_id, o.skills, o.status, o.review_state, o.flags, o.flag_review, c.state AS company_state, c.domain AS company_domain`;

/** Openings by id, with their company (one jobs-store statement). */
async function openingsById(ids) {
  const list = [...new Set(ids.map(Number).filter((n) => Number.isInteger(n) && n > 0))];
  const out = new Map();
  for (let i = 0; i < list.length; i += 200) {
    const part = list.slice(i, i + 200);
    const rows = await all(`SELECT ${OPENING_COLS} FROM jobs_openings o JOIN jobs_companies c ON c.id = o.company_id WHERE o.id IN (${part.map(() => '?').join(',')})`, part);
    for (const r of rows) out.set(Number(r.id), r);
  }
  return out;
}

/** Shown on the site right now (the same rule as the feed): only those are ever posted. */
function visible(o, now = Date.now()) {
  if (!o || o.status !== 'open' || !['none', 'approved'].includes(o.review_state) || o.company_state === 'hidden') return false;
  if (o.closes_at && Date.parse(o.closes_at) < now) return false;
  const flagged = o.flags && o.flags !== '[]' && o.flag_review !== 'kept';
  return !flagged;
}

/* ── Choosing what to post automatically ────────────────────────────────── */

async function candidates(c, now = Date.now(), { withAll = false } = {}) {
  await ensureTables();
  let floor = await setting('tg_floor');
  // The jobs file is new (or was rebuilt): start from now, never flood.
  if (floor == null) floor = await setFloor();
  const where = [
    'o.id > ?',
    "o.status = 'open'",
    "o.review_state IN ('none','approved')",
    '(o.closes_at IS NULL OR o.closes_at >= ?)',
    "(o.flags IS NULL OR o.flags = '[]' OR o.flag_review = 'kept')",
    'o.first_seen >= ?',
    's.opening_id IS NULL',
    "c.state <> 'hidden'",
    // Aggregator listings (Adzuna, Jooble) need their credit shown at a set
    // size, which a Telegram post cannot promise: never posted on their own.
    "o.source_id NOT IN ('adzuna', 'jooble')",
  ];
  const args = [Number(floor) || 0, new Date(now).toISOString(), new Date(now - FRESH_MS).toISOString()];
  if (c.india) where.push('o.in_india = 1');
  // Notices from PSU and government bodies pass the family filter (staff publish each one).
  const fams = (c.families || []).length ? c.families : TECH_FAMILIES;
  where.push(`(o.source_id = 'notice' OR o.family IN (${fams.map(() => '?').join(',')}))`);
  args.push(...fams);
  if ((c.levels || []).length) {
    where.push(`(o.source_id = 'notice' OR o.level IN (${c.levels.map(() => '?').join(',')}))`);
    args.push(...c.levels);
  }
  const rows = await all(
    `SELECT ${OPENING_COLS}
       FROM jobs_openings o
       JOIN jobs_companies c ON c.id = o.company_id
       LEFT JOIN jobs_telegram_sent s ON s.opening_id = o.id
      WHERE ${where.join(' AND ')}
      ORDER BY o.id DESC LIMIT 600`,
    args,
  );
  return withAll ? { rows: rows.filter((o) => passesFilters(o, c)), all: rows.length } : rows.filter((o) => passesFilters(o, c));
}

/** The owner's own filters (experience, pay, CTC, work mode, cities, words). */
function passesFilters(o, c) {
  if ((c.exp || []).length) {
    const fresherByLevel = o.exp_min == null && (o.level === 'internship' || o.level === 'entry' || o.type === 'internship');
    const ok = c.exp.some((b) => {
      const [from, to] = EXP_BANDS[b] || [];
      if (from == null) return false;
      if (o.exp_min == null) return b === '0-1' && fresherByLevel;
      // As the site's filter: an opening sits in the band of the least experience it asks;
      // the fresher band also needs the range to end soon, and never a senior title.
      if (from <= 0) return o.exp_min <= to && (o.exp_max == null || o.exp_max <= to + 2) && !['senior', 'lead', 'manager', 'director'].includes(o.level);
      return o.exp_min > from && o.exp_min <= to;
    });
    if (!ok) return false;
  }
  if (c.payOnly && o.pay_min == null && o.pay_max == null && !o.pay_quote) return false;
  if (Number(c.ctcMin) > 0) {
    const top = o.pay_inr_max ?? o.pay_inr_min;
    if (top == null || top < Number(c.ctcMin) * 1e5) return false;
  }
  if ((c.workplaces || []).length && !c.workplaces.includes(o.workplace || (o.remote ? 'remote' : ''))) return false;
  if ((c.cities || []).length) {
    const names = placeList(o).map((p) => p.toLowerCase());
    if (!c.cities.some((city) => names.some((n) => n.includes(city)))) return false;
  }
  const skills = parse(o.skills, []).map((x) => String(x?.name || '').toLowerCase());
  const hay = `${o.title} ${o.company} ${skills.join(' ')}`.toLowerCase();
  if ((c.include || []).length && !c.include.some((w) => hay.includes(w))) return false;
  if ((c.exclude || []).length && c.exclude.some((w) => String(o.title).toLowerCase().includes(w))) return false;
  return true;
}

/* ── What a post says ───────────────────────────────────────────────────── */

const KIND = { psu: 'PSU', govt: 'Government', 'big-tech': 'Big tech', startup: 'Startup', product: 'Product company', enterprise: 'Enterprise', fintech: 'Fintech', service: 'IT services', services: 'IT services and consulting', studio: 'Studio', trading: 'Trading firm' };
const FAMILY_SHORT = { software: 'Software', data: 'Data and AI', it: 'IT and cloud', hardware: 'Hardware' };
const FAMILY_TAG = { software: 'Software', data: 'DataAI', it: 'Cloud', hardware: 'Hardware' };
const TYPE = { fulltime: 'Full time', internship: 'Internship', contract: 'Contract', parttime: 'Part time', apprentice: 'Apprenticeship' };
const LEVEL_TAG = { internship: 'Internship', entry: 'Fresher', junior: 'Junior', mid: 'MidLevel', senior: 'Senior', lead: 'Lead', manager: 'Manager', director: 'Director' };

function parse(json, d) {
  try { return JSON.parse(json || '') ?? d; } catch { return d; }
}

function placeList(o) {
  const places = parse(o.places, []);
  // An opening in India names its Indian cities first (the channel is read in India).
  if (o.in_india) places.sort((a, b) => (b?.country === 'IN') - (a?.country === 'IN'));
  return [...new Set(places.map((p) => (p.remote ? 'Remote' : p.city || p.text)).filter(Boolean))];
}

function placeText(o) {
  const names = placeList(o);
  const shown = names.slice(0, 3).join(', ') + (names.length > 3 ? ` +${names.length - 3} more` : '');
  const mode = o.workplace === 'remote' ? 'Remote' : o.workplace === 'hybrid' ? 'Hybrid' : '';
  return [shown, mode && !shown.includes(mode) ? mode : ''].filter(Boolean).join(' · ');
}

function expText(o) {
  if (o.exp_min == null && o.exp_max == null) {
    if (o.level === 'internship' || o.type === 'internship') return 'Internship';
    return o.level === 'entry' ? 'Freshers' : '';
  }
  const n = (x) => String(Math.round(x * 10) / 10);
  if (o.exp_min != null && o.exp_max != null && o.exp_max !== o.exp_min) return `${n(o.exp_min)}–${n(o.exp_max)} years`;
  const v = o.exp_min ?? o.exp_max;
  return v === 0 ? 'Freshers' : `${n(v)}+ years`;
}

/** Pay as a fact: CTC in lakhs a year, a monthly stipend, or the employer's own figure. */
function payFact(o) {
  const intern = o.level === 'internship' || o.type === 'internship';
  const lo = o.pay_min;
  const hi = o.pay_max;
  if (lo != null || hi != null) {
    // A lone figure is a floor or a top; an exact one is stored as both ends.
    const edge = hi == null ? 'From ' : lo == null ? 'Up to ' : '';
    const range = (f) => {
      const a = lo != null ? f(lo) : null;
      const b = hi != null ? f(hi) : null;
      return a && b && a !== b ? `${a}–${b}` : a || b;
    };
    if (o.pay_currency === 'INR' && o.pay_period === 'year') {
      const lakh = (n) => String(+(n / 1e5).toFixed(n % 1e5 ? 1 : 0));
      return { label: 'CTC', value: `${edge}₹${range(lakh)} LPA` };
    }
    if (o.pay_currency === 'INR' && o.pay_period === 'month') {
      return { label: intern ? 'Stipend' : 'Pay', value: `${edge}₹${range((n) => Math.round(n).toLocaleString('en-IN'))} a month` };
    }
    const sym = { USD: '$', GBP: '£', EUR: '€', SGD: 'S$', CAD: 'C$', AUD: 'A$', INR: '₹' }[o.pay_currency] || `${o.pay_currency || ''} `;
    const per = o.pay_period === 'month' ? ' a month' : o.pay_period === 'hour' ? ' an hour' : ' a year';
    return { label: 'Pay', value: `${edge}${sym}${range((n) => (n >= 1000 ? `${Math.round(n / 1000)}k` : String(n)))}${per}` };
  }
  if (o.pay_quote) return { label: intern ? 'Stipend' : 'Pay', value: String(o.pay_quote).replace(/\s+/g, ' ').trim().slice(0, 60) };
  return null;
}

const dateText = (iso, year = true) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', ...(year ? { year: 'numeric' } : {}), timeZone: 'Asia/Kolkata' });
};

const jobUrl = (o) => `${siteBase()}/jobs/${o.id}`;
const tagWord = (s) => String(s || '').normalize('NFKD').replace(/[^A-Za-z0-9]+(.)?/g, (_m, ch) => (ch ? ch.toUpperCase() : '')).slice(0, 28);

/** The hashtags readers search the channel by. */
function hashtags(o) {
  const tags = [];
  if (LEVEL_TAG[o.level]) tags.push(LEVEL_TAG[o.level]);
  else if (o.type === 'internship') tags.push('Internship');
  if (o.workplace === 'remote' || o.remote) tags.push('Remote');
  const city = placeList(o).find((p) => p !== 'Remote');
  if (city) tags.push(tagWord(city));
  if (FAMILY_TAG[o.family]) tags.push(FAMILY_TAG[o.family]);
  if (o.company) tags.push(tagWord(o.company));
  // A hashtag needs a letter in it ("#100ms" works, "#2026" would not).
  return [...new Set(tags.filter((t) => t && t.length > 1 && /[A-Za-z]/.test(t)))].slice(0, 6).map((t) => `#${t}`);
}

/** The picture's content. */
function cardFor(o, logo = null) {
  const facts = [];
  const exp = expText(o);
  if (exp) facts.push({ label: 'Experience', value: exp });
  facts.push(payFact(o) || { label: o.level === 'internship' || o.type === 'internship' ? 'Stipend' : 'CTC', value: 'Not disclosed' });
  const names = placeList(o);
  if (names.length) facts.push({ label: 'Location', value: names.length > 1 ? `${names[0]} +${names.length - 1}` : names[0] });
  if (o.closes_at) facts.push({ label: 'Apply by', value: dateText(o.closes_at, false) });
  if (facts.length < 4 && TYPE[o.type] && !(o.type === 'internship' && exp === 'Internship')) facts.push({ label: 'Type', value: TYPE[o.type] });
  if (facts.length < 4 && (o.workplace === 'hybrid' || o.workplace === 'remote')) facts.push({ label: 'Work mode', value: o.workplace === 'hybrid' ? 'Hybrid' : 'Remote' });
  const skills = parse(o.skills, []).map((x) => x?.name).filter(Boolean);
  const tags = [FAMILY_SHORT[o.family], ...skills.slice(0, 3)].filter(Boolean);
  const fresh = Date.now() - Date.parse(o.first_seen || '') < 2 * 86400e3;
  const badge = o.level === 'internship' || o.type === 'internship' ? 'Internship' : o.level === 'entry' ? 'Entry level' : fresh ? 'New' : null;
  const sub = [KIND[o.company_kind], names[0]].filter(Boolean).join(' · ');
  return { title: o.title, company: o.company, sub, facts, tags, badge, logo };
}

/** The post's text: a photo caption (Telegram allows 1,024 characters) or a message. */
const BOARD_CREDIT = { adzuna: { text: 'Jobs by Adzuna', url: 'https://www.adzuna.in' }, jooble: { text: 'Jobs by Jooble', url: 'https://in.jooble.org' } };

function captionFor(o, c = {}) {
  const head = [`<b>${esc(o.title)}</b>`, esc([o.company, placeText(o)].filter(Boolean).join(' · '))];
  const facts = [];
  const exp = expText(o);
  if (exp) facts.push(`<b>Experience:</b> ${esc(exp)}`);
  const pay = payFact(o);
  // The employer's figure when it gives one; never a guess (§5.8).
  if (pay) facts.push(`<b>${pay.label}:</b> ${esc(pay.value)}`);
  else facts.push(`<b>${o.level === 'internship' || o.type === 'internship' ? 'Stipend' : 'CTC'}:</b> Not disclosed by the company`);
  if (TYPE[o.type]) facts.push(`<b>Type:</b> ${esc(TYPE[o.type])}`);
  if (o.closes_at) facts.push(`<b>Apply by:</b> ${esc(dateText(o.closes_at))}`);
  const skills = parse(o.skills, []).map((x) => x?.name).filter(Boolean).slice(0, 6);
  const tags = c.hashtags === false ? [] : hashtags(o);
  const build = (withSkills) => [
    ...head,
    '',
    ...facts,
    ...(withSkills && skills.length ? [`<b>Skills:</b> ${esc(skills.join(', '))}`] : []),
    '',
    `<a href="${esc(jobUrl(o))}">Full details on NexoraGuru</a>`,
    ...(BOARD_CREDIT[o.source_id] ? [`<a href="${BOARD_CREDIT[o.source_id].url}">${BOARD_CREDIT[o.source_id].text}</a>`] : []),
    ...(tags.length ? ['', tags.join(' ')] : []),
  ].join('\n');
  let text = build(true);
  // Telegram counts the text without the tags.
  const plain = (t) => t.replace(/<[^>]+>/g, '').replace(/&(amp|lt|gt|quot);/g, ' ');
  if (plain(text).length > 1000) text = build(false);
  return text;
}

function applyLink(o) {
  const u = String(o.apply_url || o.url || '').trim();
  return /^https:\/\/[^\s<>"]+$/i.test(u) && u.length < 1500 ? u : null;
}

function buttonsFor(o) {
  const url = jobUrl(o);
  const apply = applyLink(o);
  const share = `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(`${o.title} at ${o.company}`)}`;
  // Apply opens the company's own application page; the details page on
  // NexoraGuru opens without signing in. Nothing asks for an account.
  return {
    inline_keyboard: [
      apply ? [{ text: 'Apply now', url: apply }, { text: 'Full details', url }] : [{ text: 'Details and apply', url }],
      [{ text: 'Share', url: share }, { text: 'More jobs', url: `${siteBase()}/jobs` }],
    ],
  };
}

/** One opening as a text post (also the fallback when a picture cannot be drawn). */
function postFor(o, c = {}) {
  return { text: captionFor(o, c), parse_mode: 'HTML', link_preview_options: { is_disabled: true }, reply_markup: buttonsFor(o) };
}

/** The round-up of openings that did not get their own post. */
function digestFor(list, extra, c) {
  const show = list.slice(0, 20);
  const n = list.length + extra;
  const lines = [`<b>${n} more new tech ${n === 1 ? 'job' : 'jobs'}${c.india ? ' in India' : ''}</b>`, ''];
  for (const o of show) {
    const exp = expText(o);
    lines.push(`• <a href="${esc(jobUrl(o))}">${esc(o.title)}</a> · ${esc(o.company)}${exp ? ` · ${esc(exp)}` : ''}`);
  }
  const rest = n - show.length;
  // The jobs page shows India by default; ?where=world shows every country.
  const page = `${siteBase()}/jobs${c.india ? '' : '?where=world'}`;
  lines.push('', rest > 0 ? `<a href="${esc(page)}">${rest} more on NexoraGuru</a>` : `<a href="${esc(page)}">All jobs on NexoraGuru</a>`);
  return { text: lines.join('\n'), parse_mode: 'HTML', link_preview_options: { is_disabled: true } };
}

/* ── Drawing the picture ────────────────────────────────────────────────── */

const cards = new Map(); // `${id}:${version}` → PNG, the last 40
async function cardPng(o) {
  const key = `${o.id}:${o.title}:${o.pay_min}:${o.pay_max}:${o.exp_min}:${o.closes_at}`;
  if (cards.has(key)) return cards.get(key);
  const T = require('./tgcard');
  let logo = null;
  try {
    const L = require('./logo');
    const got = await Promise.race([L.logoFor({ id: o.company_id, domain: o.company_domain || null }), sleep(4000).then(() => null)]);
    logo = T.logoData(got);
  } catch { /* initials instead */ }
  const png = await T.renderJobCard(cardFor(o, logo));
  if (cards.size >= 40) cards.delete(cards.keys().next().value);
  cards.set(key, png);
  return png;
}

/* ── Sending one job ────────────────────────────────────────────────────── */

async function mark(ids, kind, messageId, at, extra = {}) {
  for (let i = 0; i < ids.length; i += 200) {
    const part = ids.slice(i, i + 200);
    await run(
      `INSERT OR IGNORE INTO jobs_telegram_sent (opening_id, at, kind, message_id) VALUES ${part.map(() => '(?,?,?,?)').join(',')}`,
      part.flatMap((id) => [id, at, kind, messageId ?? null]),
    );
  }
  if (extra.again && ids.length === 1) {
    await run('UPDATE jobs_telegram_sent SET at = ?, kind = ?, message_id = ?, closed_at = NULL, deleted_at = NULL WHERE opening_id = ?', [at, kind, messageId ?? null, ids[0]]);
  }
}

/** Posts one opening as a picture with its caption (or as text), and records it. */
async function sendOne(c, token, o, { kind = 'post', by = null, again = false, opts = {}, at = new Date().toISOString() } = {}) {
  let m = null;
  let mode = 'text';
  if (c.style !== 'text') {
    let png = null;
    try { png = await cardPng(o); } catch (e) { console.warn('[jobs] telegram card failed:', e.message); }
    if (png) {
      const fd = new FormData();
      fd.append('chat_id', String(c.chat));
      fd.append('photo', new Blob([png], { type: 'image/png' }), `job-${o.id}.png`);
      fd.append('caption', captionFor(o, c));
      fd.append('parse_mode', 'HTML');
      fd.append('reply_markup', JSON.stringify(buttonsFor(o)));
      try {
        m = await call(token, 'sendPhoto', fd, { ...opts, timeoutMs: 30000 });
        mode = 'photo';
      } catch (e) {
        // A picture Telegram will not take (its size, a caption it cannot read): the job
        // still goes out, as text. Limits, a removed bot or a network blip are not retried here.
        if (e.code !== 400) throw e;
        console.warn('[jobs] telegram picture refused, sending text:', e.message);
      }
    }
  }
  if (!m) m = await call(token, 'sendMessage', { chat_id: c.chat, ...postFor(o, c) }, opts);
  await mark([o.id], kind, m?.message_id, at, { again });
  await run('UPDATE jobs_telegram_sent SET title_snap = ?, company_snap = ?, mode = ?, by_user = ? WHERE opening_id = ?', [String(o.title).slice(0, 200), String(o.company).slice(0, 120), mode, by, o.id]);
  return { messageId: m?.message_id, mode };
}

async function noteError(c, e) {
  const fresh = await readRaw();
  fresh.lastError = String(e.message || e).slice(0, 300);
  fresh.lastErrorAt = new Date().toISOString();
  // Telegram refused the bot (token revoked, bot removed): stop until staff fix it.
  if (e.code === 401 || e.code === 403) fresh.enabled = false;
  await writeRaw(fresh, null).catch(() => {});
}

async function clearError(c) {
  if (!c.lastError) return;
  const fresh = await readRaw();
  fresh.lastError = null;
  await writeRaw(fresh, null);
}

async function countToday(day, n) {
  let today = (await setting('tg_day')) === day ? Number(await setting('tg_day_count')) || 0 : 0;
  today += n;
  await setSetting('tg_day', day);
  await setSetting('tg_day_count', today);
  return today;
}

/* ── Automatic posting (from housekeeping, or "Post now") ───────────────── */

/**
 * Posts what is due. `force` (Post now) runs even while automatic posting is
 * off and sends the round-up at once, but keeps every other rule.
 */
async function step({ force = false, now = Date.now(), fetchImpl, gapMs = GAP_MS } = {}) {
  if (busy) return { skipped: 'busy' };
  busy = true;
  try {
    const c = await readRaw();
    if (!c.token || !c.chat) return { skipped: 'off' };
    const opts = fetchImpl ? { fetchImpl } : {};
    const token = open(c.token);
    const out = { posted: 0, digest: 0, skipped: 0, errors: 0, closed: 0 };
    // Posts of jobs that closed since: say so in the channel.
    if (c.markClosed !== false) out.closed = await markClosed(c, token, { now, opts }).catch(() => 0);
    const at0 = new Date(now).toISOString();
    if (!c.enabled && !force) {
      if (out.closed) await logRun({ at: at0, trigger: 'auto', closed: out.closed, note: 'Automatic posting is off.' });
      return { ...out, skipped: 'off' };
    }
    const { rows, all: found } = await candidates(c, now, { withAll: true });
    out.found = found;
    out.matched = rows.length;
    // One post per role: the same title at the same company in several cities is one opening to a reader.
    const seen = new Set();
    const list = [];
    const dupes = [];
    for (const o of rows) {
      const k = `${o.company_id}|${o.title_key}`;
      if (seen.has(k)) dupes.push(o.id);
      else { seen.add(k); list.push(o); }
    }
    const day = indiaDay(now);
    const today = (await setting('tg_day')) === day ? Number(await setting('tg_day_count')) || 0 : 0;
    const room = Math.max(0, Math.min(c.perRun, c.perDay - today));
    // Oldest first, so the channel reads in the order openings appeared.
    const singles = list.slice(0, room).reverse();
    const at = new Date(now).toISOString();
    out.skipped = dupes.length;
    if (dupes.length) await mark(dupes, 'same-role', null, at);
    for (const o of singles) {
      try {
        await sendOne(c, token, o, { kind: 'post', opts, at });
        out.posted++;
        await countToday(day, 1);
      } catch (e) {
        out.errors++;
        await noteError(c, e);
        // A post Telegram cannot read is set aside so it never blocks the rest;
        // anything else (rate limit, bot removed, channel gone) waits for the next tick.
        if (e.code === 400 && /parse|entities|caption/i.test(e.message)) await mark([o.id], 'failed', null, at);
        else {
          await logRun({ at: at0, trigger: force ? 'now' : 'auto', found, matched: rows.length, posted: out.posted, closed: out.closed, note: String(e.message).slice(0, 300) });
          return out;
        }
      }
      if (gapMs) await sleep(gapMs);
    }
    // The rest: one round-up, at most every `digestHours` (0 = never; they wait for room).
    const rest = list.slice(room);
    if (rest.length && c.digestHours > 0) {
      const last = Number(await setting('tg_digest_at')) || 0;
      if (force || now - last >= c.digestHours * 3600e3) {
        try {
          const m = await call(token, 'sendMessage', { chat_id: c.chat, ...digestFor(rest, 0, c) }, opts);
          await mark(rest.map((o) => o.id), 'digest', m?.message_id, at);
          await setSetting('tg_digest_at', now);
          out.digest = rest.length;
        } catch (e) {
          out.errors++;
          await noteError(c, e);
        }
      }
    }
    if (!out.errors) await clearError(c);
    let note = null;
    if (out.errors) note = (await readRaw()).lastError || 'Telegram refused a post.';
    else if (!out.posted && !out.digest) {
      if (!found) note = 'No new jobs since the last run.';
      else if (!rows.length) note = `${found} new ${found === 1 ? 'job' : 'jobs'}, none matching your filters.`;
      else if (!room) note = `Today's limit of ${c.perDay} posts is reached; the rest wait for the round-up or tomorrow.`;
      else note = 'Waiting for the next round-up.';
    }
    await logRun({ at: at0, trigger: force ? 'now' : 'auto', found, matched: rows.length, posted: out.posted, digest: out.digest, closed: out.closed, note });
    await setSetting('tg_last_auto', now);
    // Keep the sent list short: openings older than the fresh window can never come back.
    await run('DELETE FROM jobs_telegram_sent WHERE at < ?', [new Date(now - 45 * 24 * 3600e3).toISOString()]);
    return out;
  } finally {
    busy = false;
  }
}

/* ── Closed jobs: the post says so ──────────────────────────────────────── */

function closedText(s, c) {
  const page = `${siteBase()}/jobs${c.india === false ? '?where=world' : ''}`;
  return [
    '<b>Closed</b> · this job no longer takes applications.',
    '',
    `<s>${esc(s.title_snap || 'This job')}</s>`,
    esc(s.company_snap || ''),
    '',
    `<a href="${esc(page)}">See open jobs on NexoraGuru</a>`,
  ].join('\n');
}

/** Edits the posts of openings that closed (at most 10 a run). */
async function markClosed(c, token, { now = Date.now(), opts = {} } = {}) {
  await ensureTables();
  const sent = await all(
    `SELECT s.opening_id, s.message_id, s.mode, s.title_snap, s.company_snap, o.status, o.closes_at
       FROM jobs_telegram_sent s LEFT JOIN jobs_openings o ON o.id = s.opening_id
      WHERE s.kind IN ('post','manual') AND s.message_id IS NOT NULL AND s.closed_at IS NULL AND s.deleted_at IS NULL
        AND (o.id IS NULL OR o.status <> 'open' OR (o.closes_at IS NOT NULL AND o.closes_at < ?))
      ORDER BY s.at LIMIT 10`,
    [new Date(now).toISOString()],
  );
  let n = 0;
  for (const s of sent) {
    const text = closedText(s, c);
    try {
      if (s.mode === 'photo') await call(token, 'editMessageCaption', { chat_id: c.chat, message_id: s.message_id, caption: text, parse_mode: 'HTML', reply_markup: { inline_keyboard: [] } }, opts);
      else await call(token, 'editMessageText', { chat_id: c.chat, message_id: s.message_id, text, parse_mode: 'HTML', link_preview_options: { is_disabled: true }, reply_markup: { inline_keyboard: [] } }, opts);
      n++;
    } catch (e) {
      if (e.retryAfter || e.code === 401 || e.code === 403 || !e.code) break;
      // Gone from the channel, or too old to edit: nothing more to do for it.
    }
    await run('UPDATE jobs_telegram_sent SET closed_at = ? WHERE opening_id = ?', [new Date(now).toISOString(), s.opening_id]);
  }
  return n;
}

/* ── Sending by hand: now, or at a time staff choose ────────────────────── */

let draining = false;

/**
 * Adds openings to the send queue. `at` (ISO) sends them from then, `every`
 * minutes apart; without it they go now, a few seconds apart. Openings
 * already posted are skipped unless `again`.
 */
async function enqueue(ids, { at = null, every = 0, again = false, by = null, now = Date.now(), kick = true } = {}) {
  await ensureTables();
  const want = [...new Set((ids || []).map(Number).filter((n) => Number.isInteger(n) && n > 0))].slice(0, 100);
  if (!want.length) throw fail('Choose at least one job.');
  const c = await readRaw();
  if (!c.token || !c.chat) throw fail('Connect a bot and a channel first.');
  let start = now;
  if (at) {
    start = Date.parse(at);
    if (!Number.isFinite(start)) throw fail('Choose a valid time.');
    if (start < now - 60e3) throw fail('That time has passed. Choose a later one.');
    if (start > now + 30 * 86400e3) throw fail('Schedule at most 30 days ahead.');
  }
  const gap = Math.max(0, Math.min(24 * 60, Number(every) || 0)) * 60e3;
  const found = await openingsById(want);
  const posted = new Set((await all(`SELECT opening_id FROM jobs_telegram_sent WHERE kind IN ('post','manual') AND deleted_at IS NULL AND opening_id IN (${want.map(() => '?').join(',')})`, want)).map((r) => Number(r.opening_id)));
  const queued = new Set((await all(`SELECT opening_id FROM jobs_telegram_queue WHERE state = 'waiting' AND opening_id IN (${want.map(() => '?').join(',')})`, want)).map((r) => Number(r.opening_id)));
  const out = { added: 0, skipped: [] };
  let i = 0;
  for (const id of want) {
    const o = found.get(id);
    if (!visible(o, now)) { out.skipped.push({ id, why: 'not open on the site' }); continue; }
    if (queued.has(id)) { out.skipped.push({ id, why: 'already waiting to send' }); continue; }
    if (posted.has(id) && !again) { out.skipped.push({ id, why: 'already posted' }); continue; }
    const when = new Date(start + i * gap).toISOString();
    await run('INSERT INTO jobs_telegram_queue (opening_id, send_at, again, added_by, added_at) VALUES (?,?,?,?,?)', [id, when, again ? 1 : 0, by, new Date(now).toISOString()]);
    out.added++;
    i++;
  }
  if (out.added && !at && kick) setImmediate(() => drain().catch((e) => console.warn('[jobs] telegram send failed:', e.message)));
  return out;
}

/** Sends what is due in the queue: a few a run, about 20 a minute at most (Telegram's limit for a channel). */
async function drain({ now = Date.now(), fetchImpl, gapMs = 3000, max = 3 } = {}) {
  if (draining) return { skipped: 'busy' };
  draining = true;
  try {
    await ensureTables();
    const due = await all("SELECT * FROM jobs_telegram_queue WHERE state = 'waiting' AND send_at <= ? ORDER BY send_at, id LIMIT ?", [new Date(now).toISOString(), max]);
    if (!due.length) return { sent: 0 };
    const c = await readRaw();
    if (!c.token || !c.chat) return { sent: 0, skipped: 'off' };
    const token = open(c.token);
    const opts = fetchImpl ? { fetchImpl } : {};
    const found = await openingsById(due.map((q) => q.opening_id));
    const out = { sent: 0, failed: 0 };
    for (const q of due) {
      const o = found.get(Number(q.opening_id));
      const at = new Date().toISOString();
      if (!visible(o)) {
        await run("UPDATE jobs_telegram_queue SET state = 'failed', error = ? WHERE id = ?", ['Closed or hidden before it was sent.', q.id]);
        out.failed++;
        continue;
      }
      try {
        await sendOne(c, token, o, { kind: 'manual', by: q.added_by, again: !!q.again, opts, at });
        await run("UPDATE jobs_telegram_queue SET state = 'sent', sent_at = ? WHERE id = ?", [at, q.id]);
        await countToday(indiaDay(), 1);
        out.sent++;
      } catch (e) {
        await noteError(c, e);
        // Rate limit or a network blip: try again later. A refused post: give up on it.
        if (e.retryAfter || !e.code || e.code >= 500) {
          await run('UPDATE jobs_telegram_queue SET send_at = ? WHERE id = ?', [new Date(Date.now() + Math.max(30, e.retryAfter || 60) * 1000).toISOString(), q.id]);
          break;
        }
        await run("UPDATE jobs_telegram_queue SET state = 'failed', error = ? WHERE id = ?", [String(e.message).slice(0, 300), q.id]);
        out.failed++;
        if (e.code === 401 || e.code === 403) break;
      }
      if (gapMs) await sleep(gapMs);
    }
    if (out.sent && !out.failed) await clearError(c);
    // Keep the queue's history to a month.
    await run("DELETE FROM jobs_telegram_queue WHERE state <> 'waiting' AND added_at < ?", [new Date(now - 30 * 86400e3).toISOString()]);
    return out;
  } finally {
    draining = false;
  }
}

async function cancelQueued(id) {
  await ensureTables();
  const r = await run("UPDATE jobs_telegram_queue SET state = 'cancelled' WHERE id = ? AND state = 'waiting'", [Number(id)]);
  return { ok: (r?.rowsAffected ?? r?.changes ?? 1) > 0 };
}

/** Takes a post out of the channel (and lets the job be posted again). */
async function deletePost(openingId, opts = {}) {
  await ensureTables();
  const c = await readRaw();
  if (!c.token || !c.chat) throw fail('Connect a bot and a channel first.');
  const s = await get('SELECT * FROM jobs_telegram_sent WHERE opening_id = ?', [Number(openingId)]);
  if (!s?.message_id) throw fail('That post is not in the channel.', 404);
  try {
    await call(open(c.token), 'deleteMessage', { chat_id: c.chat, message_id: s.message_id }, opts);
  } catch (e) {
    if (e.code === 400) throw fail('Telegram could not delete it. Make sure the bot has "Delete messages" in the channel, or delete it in Telegram.');
    throw e;
  }
  await run('UPDATE jobs_telegram_sent SET deleted_at = ? WHERE opening_id = ?', [new Date().toISOString(), Number(openingId)]);
  return { ok: true };
}

let queueTimer = null;
/** Sends the queue every 10 seconds (called from src/jobs/run.js on the server). */
function startQueue() {
  if (queueTimer) return;
  queueTimer = setInterval(() => drain().catch((e) => console.warn('[jobs] telegram queue failed:', e.message)), 10e3);
  queueTimer.unref?.();
}

/* ── Admin → Jobs → Telegram ────────────────────────────────────────────── */

/** Jobs to choose from: the site's own feed and filters, each marked posted or waiting. */
async function pickList(query = {}, { limit = 24 } = {}) {
  await ensureTables();
  const feed = require('./feed');
  const offset = Math.max(0, Number(query.offset) || 0);
  const unsent = query.unsent === '1';
  let items = [];
  let total = 0;
  let scanned = offset;
  const batch = unsent ? 100 : limit;
  // "Not posted yet": read the feed in pages until enough are found (at most 600 looked at).
  for (let round = 0; round < (unsent ? 6 : 1); round++) {
    const r = await feed.search(query, { limit: batch, offset: scanned, withFacets: false });
    total = r.total;
    const ids = r.items.map((x) => x.id);
    scanned += r.items.length;
    const marks = ids.map(() => '?').join(',');
    const sent = ids.length ? await all(`SELECT opening_id FROM jobs_telegram_sent WHERE kind IN ('post','manual','digest') AND deleted_at IS NULL AND opening_id IN (${marks})`, ids) : [];
    // Waiting in the queue counts as taken care of too.
    const queuedNow = ids.length ? await all(`SELECT opening_id FROM jobs_telegram_queue WHERE state = 'waiting' AND opening_id IN (${marks})`, ids) : [];
    const posted = new Set([...sent, ...queuedNow].map((x) => Number(x.opening_id)));
    items.push(...(unsent ? r.items.filter((x) => !posted.has(x.id)) : r.items));
    if (!unsent || items.length >= limit || scanned >= total) break;
  }
  items = items.slice(0, limit);
  const ids = items.map((x) => x.id);
  const state = new Map();
  if (ids.length) {
    const marks = ids.map(() => '?').join(',');
    for (const s of await all(`SELECT opening_id, at, kind, closed_at, deleted_at FROM jobs_telegram_sent WHERE opening_id IN (${marks})`, ids)) state.set(Number(s.opening_id), { posted: s.deleted_at ? null : s.at, kind: s.kind });
    for (const q of await all(`SELECT opening_id, send_at FROM jobs_telegram_queue WHERE state = 'waiting' AND opening_id IN (${marks})`, ids)) state.set(Number(q.opening_id), { ...(state.get(Number(q.opening_id)) || {}), queued: q.send_at });
  }
  const detail = await openingsById(ids);
  return {
    total,
    next: unsent ? (scanned < total ? scanned : null) : offset + limit < total ? offset + limit : null,
    items: items.map((x) => {
      const o = detail.get(x.id);
      const pay = o ? payFact(o) : null;
      return {
        id: x.id,
        title: x.title,
        company: x.company?.name || o?.company || '',
        companyId: x.company?.id || o?.company_id || '',
        exp: o ? expText(o) : '',
        pay: pay ? `${pay.label} ${pay.value}` : null,
        place: o ? placeText(o) : '',
        level: x.level,
        firstSeen: x.firstSeen,
        closesAt: x.closesAt,
        posted: state.get(x.id)?.kind === 'same-role' || state.get(x.id)?.kind === 'failed' ? null : state.get(x.id)?.posted || null,
        queued: state.get(x.id)?.queued || null,
      };
    }),
  };
}

/** What a job's post will look like (Admin's preview). */
async function preview(id) {
  const o = (await openingsById([id])).get(Number(id));
  if (!o) throw fail('Not found', 404);
  const c = await readRaw();
  await ensureTables();
  const sent = await get("SELECT at, kind, deleted_at FROM jobs_telegram_sent WHERE opening_id = ? AND kind IN ('post','manual','digest')", [o.id]);
  const queued = await get("SELECT send_at FROM jobs_telegram_queue WHERE opening_id = ? AND state = 'waiting' ORDER BY send_at LIMIT 1", [o.id]);
  return {
    id: o.id, title: o.title, company: o.company, style: c.style === 'text' ? 'text' : 'card', caption: captionFor(o, c), buttons: buttonsFor(o).inline_keyboard,
    visible: visible(o), connected: !!(c.token && c.chat), channel: c.chatTitle || c.chat || null,
    posted: sent && !sent.deleted_at ? sent.at : null, queued: queued?.send_at || null,
  };
}

async function previewPng(id) {
  const o = (await openingsById([id])).get(Number(id));
  if (!o) throw fail('Not found', 404);
  return cardPng(o);
}

/** Admin → Jobs → Telegram: what was posted lately and what waits. */
async function status() {
  const c = await readRaw();
  await ensureTables();
  const recent = await all(
    `SELECT s.opening_id, s.at, s.kind, s.mode, s.closed_at, s.deleted_at, s.message_id, s.by_user,
            COALESCE(o.title, s.title_snap) AS title, COALESCE(c.name, s.company_snap) AS company
       FROM jobs_telegram_sent s
       LEFT JOIN jobs_openings o ON o.id = s.opening_id
       LEFT JOIN jobs_companies c ON c.id = o.company_id
      WHERE s.kind IN ('post','manual','digest')
      ORDER BY s.at DESC, s.opening_id DESC LIMIT 40`,
  );
  const queue = await all(
    `SELECT q.id, q.opening_id, q.send_at, q.state, q.error, q.added_by, o.title, c.name AS company
       FROM jobs_telegram_queue q
       LEFT JOIN jobs_openings o ON o.id = q.opening_id
       LEFT JOIN jobs_companies c ON c.id = o.company_id
      WHERE q.state = 'waiting' OR (q.state = 'failed' AND q.added_at >= ?)
      ORDER BY q.state = 'failed', q.send_at, q.id LIMIT 100`,
    [new Date(Date.now() - 2 * 86400e3).toISOString()],
  );
  const day = indiaDay();
  const today = (await setting('tg_day')) === day ? Number(await setting('tg_day_count')) || 0 : 0;
  const cand = c.token && c.chat ? await candidates(c, Date.now(), { withAll: true }) : { rows: [], all: 0 };
  const waiting = cand.rows.length;
  const digestAt = Number(await setting('tg_digest_at')) || null;
  const runs = await all('SELECT * FROM jobs_telegram_runs ORDER BY id DESC LIMIT 30');
  const lastAuto = Number(await setting('tg_last_auto')) || null;
  // What the next run will post first (newest first in the list; posted oldest first).
  const next = cand.rows.slice(0, 8).map((o) => ({ id: o.id, title: o.title, company: o.company, exp: expText(o), pay: payFact(o) ? `${payFact(o).label} ${payFact(o).value}` : null, place: placeText(o) }));
  const channel = c.chat && c.chat.startsWith('@') ? `https://t.me/${c.chat.slice(1)}` : null;
  return {
    ...publicView(c), channel, today, waiting, newAll: cand.all, digestAt: digestAt ? new Date(digestAt).toISOString() : null, recent, queue, runs, next,
    lastAutoAt: lastAuto ? new Date(lastAuto).toISOString() : null,
    // Housekeeping runs every 10 minutes (src/jobs/run.js).
    nextAutoAt: lastAuto ? new Date(lastAuto + 10 * 60e3).toISOString() : null,
  };
}

/** Admin → Send a test post. */
async function testPost(opts = {}) {
  const c = await readRaw();
  if (!c.token || !c.chat) throw fail('Connect a bot and a channel first.');
  const text = `<b>NexoraGuru Jobs</b>\nThis channel is connected. New tech jobs and internships will appear here.\n\n<a href="${esc(siteBase())}/jobs">Browse jobs on NexoraGuru</a>`;
  await call(open(c.token), 'sendMessage', { chat_id: c.chat, text, parse_mode: 'HTML', link_preview_options: { is_disabled: true } }, opts);
  return { ok: true };
}

/* ── For the assistant (src/jobs/tgagent.js): a message and a round-up ─── */

/** Posts staff's own words to the channel (plain text; Telegram makes links clickable). */
async function sendText({ text, pin = false } = {}, opts = {}) {
  const c = await readRaw();
  if (!c.token || !c.chat) throw fail('Connect a bot and a channel first.');
  const body = String(text || '').trim();
  if (!body) throw fail('The message is empty.');
  if (body.length > 3500) throw fail('Keep a message under 3,500 characters.');
  const token = open(c.token);
  const m = await call(token, 'sendMessage', { chat_id: c.chat, text: body, link_preview_options: { is_disabled: false } }, opts);
  if (pin && m?.message_id) await call(token, 'pinChatMessage', { chat_id: c.chat, message_id: m.message_id, disable_notification: true }, opts).catch(() => null);
  return { ok: true, messageId: m?.message_id || null, pinned: !!pin };
}

/** One message listing chosen openings under staff's own heading ("10 fresher jobs this week"). */
async function sendRoundup({ title, ids = [] } = {}, opts = {}) {
  const c = await readRaw();
  if (!c.token || !c.chat) throw fail('Connect a bot and a channel first.');
  const found = await openingsById(ids.slice(0, 30));
  const list = ids.map((id) => found.get(Number(id))).filter((o) => visible(o));
  if (!list.length) throw fail('None of those jobs is open on the site.');
  const lines = [`<b>${esc(String(title || 'New tech jobs').slice(0, 120))}</b>`, ''];
  for (const o of list) {
    const exp = expText(o);
    const pay = payFact(o);
    lines.push(`• <a href="${esc(jobUrl(o))}">${esc(o.title)}</a> · ${esc(o.company)}${exp ? ` · ${esc(exp)}` : ''}${pay ? ` · ${esc(pay.value)}` : ''}`);
  }
  lines.push('', `<a href="${esc(siteBase())}/jobs">All jobs on NexoraGuru</a>`);
  const m = await call(open(c.token), 'sendMessage', { chat_id: c.chat, text: lines.join('\n'), parse_mode: 'HTML', link_preview_options: { is_disabled: true } }, opts);
  return { ok: true, messageId: m?.message_id || null, count: list.length };
}

module.exports = {
  sendText, sendRoundup, openingsById,
  settings, save, step, status, testPost, postFor, captionFor, cardFor, buttonsFor, hashtags, digestFor, candidates, setFloor, indiaDay, LEVELS,
  passesFilters, enqueue, drain, cancelQueued, deletePost, startQueue, pickList, preview, previewPng, markClosed, visible, payFact, expText,
};

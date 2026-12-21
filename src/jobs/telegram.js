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
};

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
    lastError: c.lastError || null,
    lastErrorAt: c.lastErrorAt || null,
    options: {
      families: TECH_FAMILIES.map((id) => ({ id, label: FAMILY_LABELS[id] || id })),
      levels: LEVELS,
    },
  };
}

async function settings() {
  return publicView(await readRaw());
}

/* ── The Bot API ────────────────────────────────────────────────────────── */

async function call(token, method, body, { fetchImpl = globalThis.fetch } = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15000);
  try {
    const r = await fetchImpl(`${API}/bot${token}/${method}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body || {}),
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
    if (e.name === 'AbortError') throw new Error('Telegram did not answer in 15 seconds. Try again in a minute.');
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

/* ── Choosing what to post ──────────────────────────────────────────────── */

async function candidates(c, now = Date.now()) {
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
  return all(
    `SELECT o.id, o.title, o.title_key, o.company_id, c.name AS company, o.places, o.in_india, o.remote, o.workplace, o.level, o.type,
            o.pay_quote, o.exp_min, o.exp_max, o.closes_at, o.first_seen, o.source_id
       FROM jobs_openings o
       JOIN jobs_companies c ON c.id = o.company_id
       LEFT JOIN jobs_telegram_sent s ON s.opening_id = o.id
      WHERE ${where.join(' AND ')}
      ORDER BY o.id DESC LIMIT 400`,
    args,
  );
}

/* ── Writing the posts ──────────────────────────────────────────────────── */

function placeText(o) {
  let places = [];
  try { places = JSON.parse(o.places || '[]'); } catch { /* stored by us */ }
  const names = [...new Set(places.map((p) => (p.remote ? 'Remote' : p.city || p.text)).filter(Boolean))];
  const shown = names.slice(0, 3).join(', ') + (names.length > 3 ? ` +${names.length - 3} more` : '');
  const mode = o.workplace === 'remote' ? 'Remote' : o.workplace === 'hybrid' ? 'Hybrid' : '';
  return [shown, mode && !shown.includes(mode) ? mode : ''].filter(Boolean).join(' · ');
}

function expText(o) {
  if (o.level === 'internship' || o.type === 'internship') return 'Internship';
  if (o.exp_min == null && o.exp_max == null) return o.level === 'entry' ? 'Freshers' : '';
  const n = (x) => String(Math.round(x * 10) / 10);
  if (o.exp_min != null && o.exp_max != null && o.exp_max !== o.exp_min) return `${n(o.exp_min)}–${n(o.exp_max)} years`;
  const v = o.exp_min ?? o.exp_max;
  return v === 0 ? 'Freshers' : `${n(v)}+ years`;
}

const dateText = (iso) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });
};

const jobUrl = (o) => `${siteBase()}/jobs/${o.id}`;

/** One opening as a Telegram post (HTML parse mode). */
function postFor(o) {
  const lines = [`<b>${esc(o.title)}</b>`, esc(o.company)];
  const place = placeText(o);
  if (place) lines.push(esc(place));
  const facts = [];
  const exp = expText(o);
  if (exp) facts.push(`Experience: ${esc(exp)}`);
  if (o.pay_quote) facts.push(`Pay: ${esc(String(o.pay_quote).replace(/\s+/g, ' ').slice(0, 90))}`);
  if (o.closes_at) facts.push(`Apply by: ${esc(dateText(o.closes_at))}`);
  if (facts.length) lines.push('', ...facts);
  lines.push('', `<a href="${esc(jobUrl(o))}">View and apply on NexoraGuru</a>`);
  return {
    text: lines.join('\n'),
    parse_mode: 'HTML',
    link_preview_options: { is_disabled: true },
    reply_markup: { inline_keyboard: [[{ text: 'View job', url: jobUrl(o) }]] },
  };
}

/** The round-up of openings that did not get their own post. */
function digestFor(list, extra, c) {
  const show = list.slice(0, 20);
  const lines = [`<b>${list.length + extra} more new tech ${list.length + extra === 1 ? 'job' : 'jobs'}${c.india ? ' in India' : ''}</b>`, ''];
  for (const o of show) lines.push(`• <a href="${esc(jobUrl(o))}">${esc(o.title)}</a> · ${esc(o.company)}`);
  const rest = list.length + extra - show.length;
  // The jobs page shows India by default; ?where=world shows every country.
  const page = `${siteBase()}/jobs${c.india ? '' : '?where=world'}`;
  lines.push('', rest > 0 ? `<a href="${esc(page)}">${rest} more on NexoraGuru</a>` : `<a href="${esc(page)}">All jobs on NexoraGuru</a>`);
  return { text: lines.join('\n'), parse_mode: 'HTML', link_preview_options: { is_disabled: true } };
}

/* ── One step (from housekeeping, or "Post now") ────────────────────────── */

async function mark(ids, kind, messageId, at) {
  for (let i = 0; i < ids.length; i += 200) {
    const part = ids.slice(i, i + 200);
    await run(
      `INSERT OR IGNORE INTO jobs_telegram_sent (opening_id, at, kind, message_id) VALUES ${part.map(() => '(?,?,?,?)').join(',')}`,
      part.flatMap((id) => [id, at, kind, messageId ?? null]),
    );
  }
}

async function noteError(c, e) {
  const fresh = await readRaw();
  fresh.lastError = String(e.message || e).slice(0, 300);
  fresh.lastErrorAt = new Date().toISOString();
  // Telegram refused the bot (token revoked, bot removed): stop until staff fix it.
  if (e.code === 401 || e.code === 403) fresh.enabled = false;
  await writeRaw(fresh, null).catch(() => {});
}

/**
 * Posts what is due. `force` (Post now) ignores the round-up wait but keeps
 * every other rule. Returns what it did.
 */
async function step({ force = false, now = Date.now(), fetchImpl, gapMs = GAP_MS } = {}) {
  if (busy) return { skipped: 'busy' };
  busy = true;
  try {
    const c = await readRaw();
    if (!c.enabled || !c.token || !c.chat) return { skipped: 'off' };
    const token = open(c.token);
    const opts = fetchImpl ? { fetchImpl } : {};
    const rows = await candidates(c, now);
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
    let today = (await setting('tg_day')) === day ? Number(await setting('tg_day_count')) || 0 : 0;
    const room = Math.max(0, Math.min(c.perRun, c.perDay - today));
    // Oldest first, so the channel reads in the order openings appeared.
    const singles = list.slice(0, room).reverse();
    const at = new Date(now).toISOString();
    const out = { posted: 0, digest: 0, skipped: dupes.length, errors: 0 };
    if (dupes.length) await mark(dupes, 'same-role', null, at);
    for (const o of singles) {
      try {
        const m = await call(token, 'sendMessage', { chat_id: c.chat, ...postFor(o) }, opts);
        await mark([o.id], 'post', m?.message_id, at);
        out.posted++;
        today++;
        await setSetting('tg_day', day);
        await setSetting('tg_day_count', today);
      } catch (e) {
        out.errors++;
        await noteError(c, e);
        // A post Telegram cannot read is set aside so it never blocks the rest;
        // anything else (rate limit, bot removed, channel gone) waits for the next tick.
        if (e.code === 400 && /parse|entities/i.test(e.message)) await mark([o.id], 'failed', null, at);
        else return out;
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
    if (!out.errors && c.lastError) {
      const fresh = await readRaw();
      fresh.lastError = null;
      await writeRaw(fresh, null);
    }
    // Keep the sent list short: openings older than the fresh window can never come back.
    await run('DELETE FROM jobs_telegram_sent WHERE at < ?', [new Date(now - 30 * 24 * 3600e3).toISOString()]);
    return out;
  } finally {
    busy = false;
  }
}

/** Admin → Jobs → Telegram: what was posted lately and what waits. */
async function status() {
  const c = await readRaw();
  await ensureTables();
  const recent = await all(
    `SELECT s.opening_id, s.at, s.kind, o.title, c.name AS company
       FROM jobs_telegram_sent s
       LEFT JOIN jobs_openings o ON o.id = s.opening_id
       LEFT JOIN jobs_companies c ON c.id = o.company_id
      WHERE s.kind IN ('post','digest')
      ORDER BY s.at DESC, s.opening_id DESC LIMIT 30`,
  );
  const day = indiaDay();
  const today = (await setting('tg_day')) === day ? Number(await setting('tg_day_count')) || 0 : 0;
  const waiting = c.token && c.chat ? (await candidates(c)).length : 0;
  const digestAt = Number(await setting('tg_digest_at')) || null;
  return { ...publicView(c), today, waiting, digestAt: digestAt ? new Date(digestAt).toISOString() : null, recent };
}

/** Admin → Send a test post. */
async function testPost(opts = {}) {
  const c = await readRaw();
  if (!c.token || !c.chat) throw fail('Connect a bot and a channel first.');
  const text = `<b>NexoraGuru jobs</b>\nThis channel is connected. New tech jobs will appear here.\n\n<a href="${esc(siteBase())}/jobs">Browse jobs on NexoraGuru</a>`;
  await call(open(c.token), 'sendMessage', { chat_id: c.chat, text, parse_mode: 'HTML', link_preview_options: { is_disabled: true } }, opts);
  return { ok: true };
}

module.exports = { settings, save, step, status, testPost, postFor, digestFor, candidates, setFloor, indiaDay, LEVELS };

// Jobs → Telegram channel (src/jobs/telegram.js; owner, 2026-12-21).
// New openings the site shows are posted to the owner's channel by their own
// bot: never an old backlog, never twice, never flagged or hidden ones, at
// most a few a tick and a day, the rest in one round-up. The token is sealed
// and never shown. Telegram is faked here: no request leaves the machine.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-telegram-'));
process.env.DB_PATH = path.join(tmp, 'test.db');
process.env.PUBLIC_URL = 'https://nexoraguru.in';

const T = require('../src/jobs/telegram');
const pipeline = require('../src/jobs/pipeline');
const { run, get, all } = require('../src/db');
const { ensureJobsSchema } = require('../src/jobs/schema');

const TOKEN = '123456789:AAHfake_token_for_tests_only_0123456789';
const NOW = Date.now();
const COMPANY = { id: 'acme', name: 'Acme', domain: 'acme.example', state: 'live' };
const SOURCE = { id: 'greenhouse', kind: 'greenhouse', tier: 1, label: 'Greenhouse' };
const BODY = '<p>Build the payments platform in Go and PostgreSQL. You will design APIs, own services in production and review code with a small team in Bengaluru, India, using Kubernetes and Kafka every day. You will also mentor two engineers and write design notes.</p>';
const posting = (id, over = {}) => ({
  externalId: id, title: `Backend Engineer ${id}`, descriptionHtml: BODY, locations: ['Bengaluru, India'],
  url: `https://boards.greenhouse.io/acme/jobs/${id}`, applyUrl: `https://boards.greenhouse.io/acme/jobs/${id}`,
  postedAt: new Date(NOW - 86400e3).toISOString(), ...over,
});
// Each run of a source is the company's whole list (missing ones close), so the list grows.
const live = [];
async function store(list, at = NOW) {
  live.push(...list);
  return pipeline.storeRun(COMPANY, SOURCE, live.map((p) => ({ posting: p, result: pipeline.shape(COMPANY, SOURCE, p, at) })), { at: new Date(at).toISOString() });
}
const idOf = async (ext) => (await get('SELECT opening_id FROM jobs_opening_sources WHERE external_id = ?', [ext])).opening_id;

// A fake Bot API: records every call.
function fakeTelegram({ refuse = null } = {}) {
  const calls = [];
  let n = 100;
  const fetchImpl = async (url, init) => {
    const method = url.split('/').pop();
    const body = JSON.parse(init.body);
    calls.push({ url, method, body });
    const reply = (ok, result, extra = {}) => ({ ok: true, status: ok ? 200 : extra.error_code, json: async () => (ok ? { ok, result } : { ok, ...extra }) });
    if (refuse) return reply(false, null, refuse);
    if (method === 'getMe') return reply(true, { id: 42, username: 'nexora_jobs_bot', first_name: 'NexoraGuru Jobs' });
    if (method === 'getChat') return reply(true, { id: -1001234567890, type: 'channel', title: 'NexoraGuru Jobs', username: 'nexorajobs' });
    if (method === 'getChatMember') return reply(true, { status: 'administrator', can_post_messages: true });
    if (method === 'sendMessage') return reply(true, { message_id: ++n });
    return reply(false, null, { error_code: 404, description: 'Not Found' });
  };
  return { calls, fetchImpl, sent: () => calls.filter((c) => c.method === 'sendMessage') };
}

test.before(async () => {
  await ensureJobsSchema();
  await run('CREATE TABLE IF NOT EXISTS site_settings (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_by TEXT, updated_at INTEGER NOT NULL)');
  await run("INSERT INTO jobs_companies (id, name, domain, state) VALUES ('acme', 'Acme', 'acme.example', 'live')");
  await run("INSERT OR IGNORE INTO jobs_sources (id, kind, tier, label, enabled) VALUES ('greenhouse','greenhouse',1,'Greenhouse',1)");
});

test('a token that is not a bot token, or no channel, is refused before anything is saved', async () => {
  await assert.rejects(T.save({ token: 'hello', chat: '@nexorajobs' }), /bot token/);
  await assert.rejects(T.save({ chat: 'not a channel!' }), /@name/);
  await assert.rejects(T.save({ enabled: true }), /Connect a bot/);
});

test('connecting checks the bot can post in the channel, and the token is never shown', async () => {
  const tg = fakeTelegram();
  const view = await T.save({ token: TOKEN, chat: 't.me/nexorajobs' }, 'owner', { fetchImpl: tg.fetchImpl });
  assert.equal(view.chat, '@nexorajobs');
  assert.equal(view.chatTitle, 'NexoraGuru Jobs');
  assert.equal(view.botName, '@nexora_jobs_bot');
  assert.equal(view.tokenLast4, TOKEN.slice(-4));
  assert.deepEqual(tg.calls.map((c) => c.method), ['getMe', 'getChat', 'getChatMember']);
  const status = await T.status();
  assert.equal(JSON.stringify(status).includes(TOKEN), false, 'the token never goes back to a browser');
  const stored = (await get("SELECT value FROM site_settings WHERE key = 'jobs_telegram'")).value;
  assert.equal(stored.includes(TOKEN), false, 'the token is sealed at rest');
  // A bot that is not an admin of the channel is refused with a plain reason.
  const notAdmin = fakeTelegram();
  const inner = notAdmin.fetchImpl;
  notAdmin.fetchImpl = async (url, init) => (url.endsWith('/getChatMember')
    ? { ok: true, status: 200, json: async () => ({ ok: true, result: { status: 'member' } }) }
    : inner(url, init));
  await assert.rejects(T.save({ chat: '@otherchannel' }, 'owner', { fetchImpl: notAdmin.fetchImpl }), /cannot post/);
});

test('posts only what is new since it was switched on, a few at a time, the rest in one round-up', async () => {
  await store([posting('old1')]); // found before the channel was switched on
  await T.save({ enabled: true, perRun: 3, perDay: 4, digestHours: 3, india: true }, 'owner');
  await store([1, 2, 3, 4, 5, 6].map((i) => posting(`n${i}`)));
  await store([posting('abroad', { locations: ['Berlin, Germany'] })]);
  await store([posting('flagged', { descriptionHtml: `${BODY} A refundable registration fee of Rs 2000 is required.` })]);
  await store([posting('stale')]);
  await run('UPDATE jobs_openings SET first_seen = ? WHERE id = ?', [new Date(NOW - 5 * 86400e3).toISOString(), await idOf('stale')]);

  const tg = fakeTelegram();
  const r1 = await T.step({ fetchImpl: tg.fetchImpl, gapMs: 0 });
  assert.equal(r1.posted, 3);
  assert.equal(r1.digest, 3, 'the other three go into one round-up');
  const texts = tg.sent().map((c) => c.body.text);
  assert.equal(texts.length, 4);
  // Oldest first, each linking to its own page on the site.
  const ids = await Promise.all(['n4', 'n5', 'n6'].map(idOf));
  assert.ok(texts[0].includes(`https://nexoraguru.in/jobs/${ids[0]}`));
  assert.ok(texts[2].includes(`https://nexoraguru.in/jobs/${ids[2]}`));
  assert.match(texts[0], /<b>Backend Engineer n4<\/b>\nAcme\nBengaluru/);
  assert.equal(tg.sent()[0].body.reply_markup.inline_keyboard[0][0].text, 'View job');
  assert.match(texts[3], /3 more new tech jobs in India/);
  const all3 = texts.join('\n');
  for (const skip of ['old1', 'abroad', 'flagged', 'stale']) assert.equal(all3.includes(`Engineer ${skip}`), false, `${skip} is not posted`);
  assert.equal(all3.includes(TOKEN), false);

  // Nothing twice.
  const again = fakeTelegram();
  const r2 = await T.step({ fetchImpl: again.fetchImpl, gapMs: 0 });
  assert.equal(r2.posted + r2.digest, 0);
  assert.equal(again.sent().length, 0);

  // The day's limit: 4 a day, 3 used, so one more single; the round-up waits its hours.
  await store([7, 8].map((i) => posting(`m${i}`)));
  const tg3 = fakeTelegram();
  const r3 = await T.step({ fetchImpl: tg3.fetchImpl, gapMs: 0 });
  assert.equal(r3.posted, 1);
  assert.equal(r3.digest, 0, 'the round-up waits for its next slot');
  // "Post now" sends the waiting round-up at once.
  const r4 = await T.step({ force: true, fetchImpl: fakeTelegram().fetchImpl, gapMs: 0 });
  assert.equal(r4.digest, 1);
  const st = await T.status();
  assert.equal(st.today, 4);
  assert.equal(st.waiting, 0);
  assert.ok(st.recent.length >= 5);
});

test('a bot Telegram refuses (token revoked, removed from the channel) switches itself off and says why', async () => {
  await store([posting('r1')]);
  const tg = fakeTelegram({ refuse: { error_code: 401, description: 'Unauthorized' } });
  await T.save({ perDay: 50 }, 'owner');
  const r = await T.step({ fetchImpl: tg.fetchImpl, gapMs: 0 });
  assert.equal(r.errors, 1);
  const st = await T.status();
  assert.equal(st.enabled, false);
  assert.match(st.lastError, /Unauthorized/);
  assert.equal(st.lastError.includes(TOKEN), false, 'the token is cut out of every message');
  // Nothing was marked sent: it goes out once staff fix the bot.
  assert.equal(await get('SELECT 1 AS x FROM jobs_telegram_sent WHERE opening_id = ?', [await idOf('r1')]), undefined);
});

test('switching on again never floods the channel with what came in while it was off', async () => {
  await store([posting('while-off')]);
  await T.save({ enabled: true }, 'owner');
  const tg = fakeTelegram();
  await T.step({ fetchImpl: tg.fetchImpl, gapMs: 0 });
  assert.equal(tg.sent().length, 0);
});

test('a post is plain, escaped text built from the employer\'s facts', () => {
  const p = T.postFor({
    id: 7, title: 'C++ <Engineer> & "Lead"', company: 'Acme & Co', places: JSON.stringify([{ city: 'Pune' }, { remote: true }]),
    workplace: 'hybrid', level: 'entry', exp_min: 0, exp_max: 2, pay_quote: '₹12–18 LPA', closes_at: '2027-01-15T00:00:00Z',
  });
  assert.match(p.text, /^<b>C\+\+ &lt;Engineer&gt; &amp; &quot;Lead&quot;<\/b>\nAcme &amp; Co\nPune, Remote · Hybrid\n\nExperience: 0–2 years\nPay: ₹12–18 LPA\nApply by: 15 Jan 2027/);
  assert.equal(p.parse_mode, 'HTML');
  assert.equal(p.link_preview_options.is_disabled, true);
  assert.equal(T.indiaDay(Date.parse('2026-12-21T19:00:00Z')), '2026-12-22', 'a day is India\'s day');
});

test.after(async () => {
  void all;
  fs.rmSync(tmp, { recursive: true, force: true });
});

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
    // A picture post is multipart form data: read it back as an object, with its caption as text.
    let body;
    if (init.body instanceof FormData) {
      body = Object.fromEntries([...init.body.entries()].map(([k, v]) => [k, typeof v === 'string' ? v : v]));
      body.text = body.caption;
      body.reply_markup = JSON.parse(body.reply_markup || '{}');
    } else body = JSON.parse(init.body);
    calls.push({ url, method, body });
    const reply = (ok, result, extra = {}) => ({ ok: true, status: ok ? 200 : extra.error_code, json: async () => (ok ? { ok, result } : { ok, ...extra }) });
    if (refuse) return reply(false, null, refuse);
    if (method === 'getMe') return reply(true, { id: 42, username: 'nexora_jobs_bot', first_name: 'NexoraGuru Jobs' });
    if (method === 'getChat') return reply(true, { id: -1001234567890, type: 'channel', title: 'NexoraGuru Jobs', username: 'nexorajobs' });
    if (method === 'getChatMember') return reply(true, { status: 'administrator', can_post_messages: true });
    if (method === 'sendMessage' || method === 'sendPhoto') return reply(true, { message_id: ++n });
    if (['editMessageCaption', 'editMessageText', 'deleteMessage'].includes(method)) return reply(true, true);
    return reply(false, null, { error_code: 404, description: 'Not Found' });
  };
  return { calls, fetchImpl, sent: () => calls.filter((c) => c.method === 'sendMessage' || c.method === 'sendPhoto') };
}

test.before(async () => {
  // Logos come from the repository or nowhere: no network in tests.
  require('../src/jobs/logo').setFetcher(async () => null);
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
  assert.match(texts[0], /^<b>Backend Engineer n4<\/b>\nAcme · Bengaluru/);
  // Each job is a picture (the card) with the details as its caption, and buttons.
  assert.equal(tg.sent()[0].method, 'sendPhoto');
  assert.ok(tg.sent()[0].body.photo instanceof Blob && tg.sent()[0].body.photo.size > 5000, 'the card is a real PNG');
  // Apply goes straight to the company's own page; the details page needs no sign-in.
  const keys = tg.sent()[0].body.reply_markup.inline_keyboard;
  assert.deepEqual(keys.flat().map((b) => b.text), ['Apply now', 'Full details', 'Share', 'More jobs']);
  assert.match(keys[0][0].url, /^https:\/\/boards\.greenhouse\.io\/acme\/jobs\/n4$/);
  // Pay the employer did not state is said plainly, never guessed.
  assert.match(texts[0], /<b>CTC:<\/b> Not disclosed by the company/);
  assert.match(texts[0], /#Bengaluru/);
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
  assert.match(p.text, /^<b>C\+\+ &lt;Engineer&gt; &amp; &quot;Lead&quot;<\/b>\nAcme &amp; Co · Pune, Remote · Hybrid\n\n<b>Experience:<\/b> 0–2 years\n<b>Pay:<\/b> ₹12–18 LPA\n<b>Apply by:<\/b> 15 Jan 2027/);
  // CTC in lakhs a year when the employer gives a rupee figure; a stipend a month for an internship.
  assert.deepEqual(T.payFact({ pay_min: 1200000, pay_max: 1850000, pay_currency: 'INR', pay_period: 'year' }), { label: 'CTC', value: '₹12–18.5 LPA' });
  assert.deepEqual(T.payFact({ pay_min: 40000, pay_max: 40000, pay_currency: 'INR', pay_period: 'month', level: 'internship' }), { label: 'Stipend', value: '₹40,000 a month' });
  // One end only: a floor or a top, and said so.
  assert.equal(T.payFact({ pay_min: 800000, pay_currency: 'INR', pay_period: 'year' }).value, 'From ₹8 LPA');
  assert.equal(T.payFact({ pay_max: 1000000, pay_currency: 'INR', pay_period: 'year' }).value, 'Up to ₹10 LPA');
  assert.equal(T.payFact({}), null, 'no pay given: none shown, never guessed');
  assert.deepEqual(T.hashtags({ level: 'entry', company: 'Tata Consultancy Services', places: JSON.stringify([{ city: 'Navi Mumbai' }]), family: 'data' }), ['#Fresher', '#NaviMumbai', '#DataAI', '#TataConsultancyServices']);
  assert.equal(p.parse_mode, 'HTML');
  assert.equal(p.link_preview_options.is_disabled, true);
  assert.equal(T.indiaDay(Date.parse('2026-12-21T19:00:00Z')), '2026-12-22', 'a day is India\'s day');
});

test('staff send chosen jobs by hand: posted once, skipped when closed or already posted unless again', async () => {
  await store([posting('h1'), posting('h2'), posting('h3')]);
  const [h1, h2, h3] = await Promise.all(['h1', 'h2', 'h3'].map(idOf));
  await run("UPDATE jobs_openings SET status = 'closed' WHERE id = ?", [h3]);
  const q = await T.enqueue([h1, h2, h3, 999999], { by: 'owner', at: new Date(Date.now() + 1000).toISOString() });
  assert.equal(q.added, 2);
  assert.deepEqual(q.skipped.map((x) => x.why).sort(), ['not open on the site', 'not open on the site']);
  // Scheduled: nothing goes before its time.
  const early = fakeTelegram();
  assert.equal((await T.drain({ fetchImpl: early.fetchImpl, gapMs: 0 })).sent, 0);
  const tg = fakeTelegram();
  const r = await T.drain({ now: Date.now() + 5000, fetchImpl: tg.fetchImpl, gapMs: 0 });
  assert.equal(r.sent, 2);
  assert.equal(tg.sent().every((c) => c.method === 'sendPhoto'), true);
  const row = await get('SELECT kind, title_snap, company_snap, mode, by_user FROM jobs_telegram_sent WHERE opening_id = ?', [h1]);
  assert.deepEqual({ ...row }, { kind: 'manual', title_snap: 'Backend Engineer h1', company_snap: 'Acme', mode: 'photo', by_user: 'owner' });
  // Already posted: skipped, unless staff ask to send it again.
  assert.equal((await T.enqueue([h1], { by: 'owner', kick: false })).skipped[0].why, 'already posted');
  assert.equal((await T.enqueue([h1], { by: 'owner', again: true, kick: false })).added, 1);
  await new Promise((res) => setTimeout(res, 50));
  await T.drain({ fetchImpl: fakeTelegram().fetchImpl, gapMs: 0 });
  // Spread out: one every 30 minutes from a time.
  await store([posting('h4'), posting('h5')]);
  const [h4, h5] = await Promise.all(['h4', 'h5'].map(idOf));
  const start = new Date(Date.now() + 3600e3);
  await T.enqueue([h4, h5], { at: start.toISOString(), every: 30, by: 'owner' });
  const times = (await all('SELECT send_at FROM jobs_telegram_queue WHERE opening_id IN (?,?) ORDER BY send_at', [h4, h5])).map((x) => Date.parse(x.send_at));
  assert.equal(times[1] - times[0], 30 * 60e3);
  const waiting = (await T.status()).queue.filter((x) => x.state === 'waiting');
  assert.equal(waiting.length, 2);
  assert.equal((await T.cancelQueued(waiting[0].id)).ok, true);
  assert.equal((await T.status()).queue.filter((x) => x.state === 'waiting').length, 1);
  await assert.rejects(T.enqueue([h5], { at: '2020-01-01T00:00:00Z' }), /passed/);
});

test('the job picker lists what the site shows, marks what is posted, and can hide it', async () => {
  await require('../src/jobs/feed').reload();
  const all1 = await T.pickList({ where: 'world' });
  assert.ok(all1.items.length > 0);
  const h1 = await idOf('h1');
  const row = all1.items.find((x) => x.id === h1);
  assert.ok(row?.posted, 'a posted job says so');
  assert.equal(row.company, 'Acme');
  const unsent = await T.pickList({ where: 'world', unsent: '1' });
  assert.equal(unsent.items.some((x) => x.id === h1), false, '"Not posted yet" leaves it out');
  const pv = await T.preview(h1);
  assert.match(pv.caption, /Backend Engineer h1/);
  const png = await T.previewPng(h1);
  assert.equal(png.subarray(1, 4).toString(), 'PNG');
});

test('a closed job\'s post says so in the channel, and a post can be deleted', async () => {
  const h2 = await idOf('h2');
  await run("UPDATE jobs_openings SET status = 'closed' WHERE id = ?", [h2]);
  const tg = fakeTelegram();
  await T.save({ enabled: true }, 'owner');
  const r = await T.step({ fetchImpl: tg.fetchImpl, gapMs: 0 });
  assert.ok(r.closed >= 1);
  const edit = tg.calls.find((c) => c.method === 'editMessageCaption');
  assert.match(edit.body.caption, /^<b>Closed<\/b>/);
  assert.match(edit.body.caption, /<s>Backend Engineer h2<\/s>/);
  assert.deepEqual(edit.body.reply_markup.inline_keyboard, [], 'the Apply button goes');
  // Not edited twice.
  const tg2 = fakeTelegram();
  await T.step({ fetchImpl: tg2.fetchImpl, gapMs: 0 });
  assert.equal(tg2.calls.filter((c) => c.method === 'editMessageCaption').length, 0);
  // Delete from the channel.
  const h1 = await idOf('h1');
  const del = fakeTelegram();
  assert.equal((await T.deletePost(h1, { fetchImpl: del.fetchImpl })).ok, true);
  assert.equal(del.calls[0].method, 'deleteMessage');
  assert.ok((await get('SELECT deleted_at FROM jobs_telegram_sent WHERE opening_id = ?', [h1])).deleted_at);
});

test('"Post now" works while automatic posting is off', async () => {
  await T.save({ enabled: false }, 'owner');
  const tg = fakeTelegram();
  const r = await T.step({ force: true, fetchImpl: tg.fetchImpl, gapMs: 0 });
  assert.notEqual(r.skipped, 'off');
});

test('the owner\'s own filters choose what automatic posting sends, and every run is logged', async () => {
  const o = (over) => ({ title: 'Backend Engineer', company: 'Acme', places: JSON.stringify([{ city: 'Pune', country: 'IN' }]), skills: '[]', ...over });
  assert.equal(T.passesFilters(o({ exp_min: 0 }), { exp: ['0-1'] }), true);
  assert.equal(T.passesFilters(o({ exp_min: null, level: 'entry' }), { exp: ['0-1'] }), true, 'a fresher role with no years stated counts as fresher');
  assert.equal(T.passesFilters(o({ exp_min: 4 }), { exp: ['0-1', '1-3'] }), false);
  assert.equal(T.passesFilters(o({ exp_min: 6 }), { exp: ['5+'] }), true);
  assert.equal(T.passesFilters(o({}), { payOnly: true }), false);
  assert.equal(T.passesFilters(o({ pay_inr_max: 1.2e6 }), { ctcMin: 10 }), true);
  assert.equal(T.passesFilters(o({ pay_inr_max: 6e5 }), { ctcMin: 10 }), false);
  assert.equal(T.passesFilters(o({ workplace: 'remote' }), { workplaces: ['hybrid'] }), false);
  assert.equal(T.passesFilters(o({}), { cities: ['pune'] }), true);
  assert.equal(T.passesFilters(o({}), { cities: ['delhi'] }), false);
  assert.equal(T.passesFilters(o({ skills: JSON.stringify([{ name: 'Golang' }]) }), { include: ['golang'] }), true);
  assert.equal(T.passesFilters(o({ title: 'Senior Backend Engineer' }), { exclude: ['senior'] }), false);
  // Saved from Admin, cleaned.
  const v = await T.save({ exp: ['0-1', 'bogus'], ctcMin: 6, include: 'Python, Go ,  ', exclude: ['Senior'], workplaces: ['remote', 'mars'] }, 'owner');
  assert.deepEqual([v.exp, v.ctcMin, v.include, v.exclude, v.workplaces], [['0-1'], 6, ['python', 'go'], ['senior'], ['remote']]);
  await T.save({ exp: [], ctcMin: 0, include: [], exclude: [], workplaces: [], enabled: true }, 'owner');
  await T.step({ fetchImpl: fakeTelegram().fetchImpl, gapMs: 0 });
  const st = await T.status();
  assert.ok(st.runs.length >= 1, 'each run is in the activity');
  assert.ok(st.runs[0].note || st.runs[0].posted >= 0);
  assert.ok(st.lastAutoAt && st.nextAutoAt);
});

test.after(async () => {
  void all;
  fs.rmSync(tmp, { recursive: true, force: true });
});

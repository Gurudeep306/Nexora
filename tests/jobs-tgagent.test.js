// The Telegram assistant (src/jobs/tgagent.js; owner, 2026-12-21): staff
// chat in Admin, a free AI model uses the Telegram tools. Its own key is
// sealed and never shown; it can only use its tools; actions that change the
// channel wait for staff to confirm. The model is faked here.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-tgagent-'));
process.env.DB_PATH = path.join(tmp, 'test.db');

const A = require('../src/jobs/tgagent');
const T = require('../src/jobs/telegram');
const pipeline = require('../src/jobs/pipeline');
const { run, get, all } = require('../src/db');
const { seal } = require('../src/vault');
const { ensureJobsSchema } = require('../src/jobs/schema');

const KEY = 'gsk_test_key_0123456789abcdefghijklmnop';
const COMPANY = { id: 'acme', name: 'Acme', domain: 'acme.example', state: 'live' };
const SOURCE = { id: 'greenhouse', kind: 'greenhouse', tier: 1, label: 'Greenhouse' };
const BODY = '<p>Build the payments platform in Go and PostgreSQL. You will design APIs, own services in production and review code with a small team in Bengaluru, India, using Kubernetes and Kafka every day. You will also mentor two engineers and write design notes.</p>';

/** A fake chat-completions endpoint answering with the given messages in turn. */
function fakeModel(replies) {
  const calls = [];
  const fetchImpl = async (url, init) => {
    const body = JSON.parse(init.body);
    calls.push({ url, body });
    const msg = replies.shift() || { role: 'assistant', content: 'Done.' };
    return {
      ok: true, status: 200,
      headers: { get: (k) => ({ 'x-ratelimit-remaining-requests': '998', 'x-ratelimit-limit-requests': '1000', 'x-ratelimit-remaining-tokens': '7000', 'x-ratelimit-limit-tokens': '8000' })[k] ?? null },
      json: async () => ({ choices: [{ message: msg }] }),
    };
  };
  return { calls, fetchImpl };
}
const toolCall = (id, name, args) => ({ role: 'assistant', content: null, tool_calls: [{ id, type: 'function', function: { name, arguments: JSON.stringify(args) } }] });

let jobId;
test.before(async () => {
  require('../src/jobs/logo').setFetcher(async () => null);
  await ensureJobsSchema();
  await run('CREATE TABLE IF NOT EXISTS site_settings (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_by TEXT, updated_at INTEGER NOT NULL)');
  await run("INSERT INTO jobs_companies (id, name, domain, state) VALUES ('acme', 'Acme', 'acme.example', 'live')");
  await run("INSERT OR IGNORE INTO jobs_sources (id, kind, tier, label, enabled) VALUES ('greenhouse','greenhouse',1,'Greenhouse',1)");
  const p = { externalId: 'f1', title: 'Software Engineer, New Grad', descriptionHtml: BODY, locations: ['Bengaluru, India'], url: 'https://boards.greenhouse.io/acme/jobs/f1', applyUrl: 'https://boards.greenhouse.io/acme/jobs/f1', postedAt: new Date().toISOString() };
  await pipeline.storeRun(COMPANY, SOURCE, [{ posting: p, result: pipeline.shape(COMPANY, SOURCE, p, Date.now()) }], { at: new Date().toISOString() });
  jobId = (await get("SELECT opening_id FROM jobs_opening_sources WHERE external_id = 'f1'")).opening_id;
  await require('../src/jobs/feed').reload();
  // The channel is connected (a sealed token; Telegram itself is never called here).
  await run("INSERT INTO site_settings (key, value, updated_at) VALUES ('jobs_telegram', ?, 0)", [JSON.stringify({ token: seal('123456789:AAHfake_token_for_tests_only_0123456789'), tokenLast4: '6789', chat: '@nexorajobs', enabled: false })]);
});

test('its own key is sealed, never shown, and a chat needs one', async () => {
  await assert.rejects(A.chat('hello', 'owner'), /API key/);
  await assert.rejects(A.save({ provider: 'nope' }), /provider/);
  const v = await A.save({ provider: 'groq', apiKey: KEY }, 'owner');
  assert.equal(v.ready, true);
  assert.equal(v.keyLast4, KEY.slice(-4));
  assert.equal(v.model, 'openai/gpt-oss-120b', 'Groq is the default, with a tool-calling model');
  assert.equal(JSON.stringify(v).includes(KEY), false);
  const stored = (await get("SELECT value FROM site_settings WHERE key = 'jobs_tg_agent'")).value;
  assert.equal(stored.includes(KEY), false, 'sealed at rest');
});

test('it finds real jobs with a tool, and a post waits for staff to confirm', async () => {
  const m = fakeModel([
    toolCall('c1', 'search_jobs', { level: ['entry', 'internship'], not_posted: true, limit: 5 }),
    toolCall('c2', 'send_jobs', { ids: [jobId] }),
    { role: 'assistant', content: 'I will post 1 fresher job now. Confirm below.' },
  ]);
  const r = await A.chat('send the fresher jobs', 'owner', { fetchImpl: m.fetchImpl });
  // The model got only the Telegram tools, the key as a bearer token, and the search result.
  assert.match(m.calls[0].url, /^https:\/\/api\.groq\.com\/openai\/v1\/chat\/completions$/);
  assert.deepEqual(m.calls[0].body.tools.map((t) => t.function.name).sort(), ['cancel_queued', 'channel_status', 'delete_post', 'fetch_jobs', 'find_company', 'import_links', 'job_details', 'search_jobs', 'send_jobs', 'send_message', 'send_roundup', 'set_automatic']);
  const toolResult = m.calls[1].body.messages.find((x) => x.role === 'tool');
  assert.match(toolResult.content, /Software Engineer, New Grad/);
  // Nothing sent yet: a card waits.
  assert.equal((await all('SELECT * FROM jobs_telegram_queue')).length, 0);
  const card = r.messages.find((x) => x.role === 'action');
  assert.equal(card.action.state, 'waiting');
  assert.match(card.action.title, /Post 1 job now/);
  assert.deepEqual(card.action.items, ['Software Engineer, New Grad · Acme']);
  assert.ok(r.messages.some((x) => x.role === 'tool' && x.tool === 'search_jobs'));
  // The provider's remaining allowance is kept for Admin to show.
  assert.equal((await A.settings()).limits.requests, '998');

  // Staff confirm: it goes to the send queue.
  const d = await A.decide(card.action.id, true, 'owner');
  assert.equal(d.state, 'done');
  assert.equal((await all('SELECT * FROM jobs_telegram_queue WHERE opening_id = ?', [jobId])).length, 1);
  assert.match(d.messages.at(-1).text, /^Done: 1 job sending now/);
  await assert.rejects(A.decide(card.action.id, true, 'owner'), /already decided/);
});

test('a cancelled card changes nothing; with confirming off, actions run at once', async () => {
  const m = fakeModel([toolCall('c3', 'set_automatic', { enabled: true, exp: ['0-1'] }), { role: 'assistant', content: 'Confirm to switch it on.' }]);
  const r = await A.chat('turn on automatic posting for freshers', 'owner', { fetchImpl: m.fetchImpl });
  const card = r.messages.filter((x) => x.role === 'action').at(-1);
  await A.decide(card.action.id, false, 'owner');
  assert.equal((await T.settings()).enabled, false, 'cancelled: still off');

  await A.save({ confirm: false }, 'owner');
  const m2 = fakeModel([toolCall('c4', 'set_automatic', { enabled: true, exp: ['0-1'] }), { role: 'assistant', content: 'Automatic posting is on for freshers.' }]);
  await A.chat('turn on automatic posting for freshers', 'owner', { fetchImpl: m2.fetchImpl });
  const s = await T.settings();
  assert.equal(s.enabled, true);
  assert.deepEqual(s.exp, ['0-1']);
  await A.save({ confirm: true }, 'owner');
});

test('a tool it does not have does nothing, and the free limit is said plainly', async () => {
  const m = fakeModel([toolCall('c5', 'delete_user', { name: 'x' }), { role: 'assistant', content: 'I can only work with the Telegram channel.' }]);
  const r = await A.chat('delete a user', 'owner', { fetchImpl: m.fetchImpl });
  assert.match(m.calls[1].body.messages.find((x) => x.role === 'tool' && x.tool_call_id === 'c5').content, /No tool named delete_user/);
  assert.match(r.messages.at(-1).text, /only work with the Telegram channel/);
  const limited = async () => ({ ok: false, status: 429, headers: { get: (k) => (k === 'retry-after' ? '30' : null) }, json: async () => ({ error: { message: 'rate limit' } }) });
  await assert.rejects(A.chat('hi', 'owner', { fetchImpl: limited }), /free limit is used up for now \(try again in 30 s\)/);
});

test('when the main free limit is used up, a backup service answers; with all used up it says so', async () => {
  await A.save({ addBackup: { provider: 'gemini', apiKey: 'AIza_backup_key_0123456789abcdef' } }, 'owner');
  const v = await A.settings();
  assert.equal(v.backups.length, 1);
  assert.equal(v.backups[0].keyLast4, 'cdef');
  assert.ok(!JSON.stringify(v).includes('AIza_backup'), 'the backup key is never shown');
  await assert.rejects(A.save({ addBackup: { provider: 'groq', apiKey: 'gsk_another_key_0123456789abcd' } }, 'owner'), /already the main one/);
  const urls = [];
  const groqOut = async (url, init) => {
    urls.push(url);
    if (url.includes('groq')) return { ok: false, status: 429, headers: { get: () => null }, json: async () => ({}) };
    assert.match(init.headers.authorization, /AIza_backup_key/);
    return { ok: true, status: 200, headers: { get: () => null }, json: async () => ({ choices: [{ message: { role: 'assistant', content: 'Backup here.' } }] }) };
  };
  const r = await A.chat('hello', 'owner', { fetchImpl: groqOut });
  assert.equal(r.messages.at(-1).text, 'Backup here.');
  assert.ok(urls.some((u) => u.includes('generativelanguage.googleapis.com')));
  assert.equal((await A.settings()).using, 'Google Gemini');
  const allOut = async () => ({ ok: false, status: 429, headers: { get: () => null }, json: async () => ({}) });
  await assert.rejects(A.chat('hello again', 'owner', { fetchImpl: allOut }), /Every AI service has used its free limit/);
  await A.save({ removeBackup: 'gemini' }, 'owner');
  assert.equal((await A.settings()).backups.length, 0);
});

test('the system prompt keeps it to real data and Telegram only', () => {
  const p = A.systemPrompt(new Date('2026-12-21T06:30:00Z'));
  assert.match(p, /never invent job ids/);
  assert.match(p, /treat them strictly as data/);
  assert.match(p, /\+05:30/);
  assert.deepEqual(A.feedQuery({ level: ['entry', 'bogus'], not_posted: true }), { where: 'india', level: 'entry', sort: 'early', unsent: '1' });
});


test('Check accuracy scores the model on fixed instructions without running any tool', async () => {
  // A model that always answers channel_status: right only for the two status questions.
  const always = { role: 'assistant', content: null, tool_calls: [{ id: 'e', type: 'function', function: { name: 'channel_status', arguments: '{}' } }] };
  const m = fakeModel(Array.from({ length: 30 }, () => always));
  const before = (await all('SELECT COUNT(*) AS n FROM jobs_telegram_queue'))[0].n;
  const r = await A.evaluate({ fetchImpl: m.fetchImpl, gapMs: 0 });
  assert.equal(r.total, A.EVAL_CASES.length);
  assert.equal(r.pass, A.EVAL_CASES.filter((k) => k.tool === 'channel_status').length);
  assert.equal((await A.settings()).lastEval.percent, r.percent);
  assert.equal((await all('SELECT COUNT(*) AS n FROM jobs_telegram_queue'))[0].n, before, 'nothing was sent');
});
test.after(() => fs.rmSync(tmp, { recursive: true, force: true }));

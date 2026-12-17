// Chat extras (docs/redesign/05 §8): what was shared in a conversation by kind,
// unsend within the sender's window, and archive that is each member's own.
const { freePort } = require('./helpers/free-port');
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-chat-shared-'));
const DB = path.join(tmp, 'test.db');
const stamp = Date.now().toString(36);
const A = `sa${stamp}`;
const B = `sb${stamp}`;
const C = `sc${stamp}`;
let proc, base, a, b, c, conv;
let serverLog = '';

async function waitFor(url) {
  for (let i = 0; i < 160; i++) {
    try { if ((await fetch(url)).ok) return; } catch {}
    if (proc && proc.exitCode !== null) throw new Error(`server exited early (${proc.exitCode}): ${serverLog}`);
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`server not ready within 40s: ${serverLog}`);
}
const call = async (method, p, cookie, body) => {
  const r = await fetch(`${base}${p}`, { method, headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) }, body: body ? JSON.stringify(body) : undefined });
  return { status: r.status, body: await r.json().catch(() => ({})) };
};
async function signup(name) {
  const r = await fetch(`${base}/api/user/register`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: name, email: `${name}@t.io`, password: 'quiet meadow 9753' }) });
  assert.equal(r.status, 200, `register ${name}`);
  return r.headers.get('set-cookie').split(';')[0];
}
function withDb(fn) {
  const { DatabaseSync } = require('node:sqlite');
  const db = new DatabaseSync(DB, { timeout: 10000 });
  try { return fn(db); } finally { db.close(); }
}
async function upload(cookie, bytes, name, type) {
  const fd = new FormData();
  fd.append('file', new Blob([bytes], { type }), name);
  const r = await fetch(`${base}/api/chat/upload`, { method: 'POST', headers: { Cookie: cookie }, body: fd });
  return { status: r.status, body: await r.json() };
}

test.before(async () => {
  const port = await freePort();
  base = `http://127.0.0.1:${port}`;
  proc = spawn(process.execPath, ['src/server.js'], {
    cwd: path.join(__dirname, '..'),
    env: { ...process.env, PORT: String(port), NODE_ENV: 'test', DB_PATH: DB, DISABLE_PUPPETEER: '1', DISABLE_SCRAPER: '1' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  proc.stdout.on('data', (d) => { serverLog += d; });
  proc.stderr.on('data', (d) => { serverLog += d; });
  await waitFor(`${base}/api/health`);
  a = await signup(A);
  b = await signup(B);
  c = await signup(C);
  withDb((db) => db.prepare("INSERT INTO social_follows(follower, followee, status, created_at) VALUES(?,?, 'accepted', 0)").run(B, A));
  const dm = await call('POST', '/api/chat/dm', a, { username: B });
  assert.equal(dm.status, 200);
  conv = dm.body.id;
});
test.after(async () => {
  if (!proc) return;
  const done = new Promise((r) => proc.once('exit', r));
  proc.kill('SIGKILL');
  await done;
  fs.rmSync(tmp, { recursive: true, force: true });
});

const send = async (cookie, body) => {
  const r = await call('POST', `/api/chat/conversations/${conv}/messages`, cookie, body);
  assert.equal(r.status, 200, JSON.stringify(r.body));
  return r.body.message;
};
const shared = (cookie, kind, before) => call('GET', `/api/chat/conversations/${conv}/shared?kind=${kind}${before ? `&before=${before}` : ''}`, cookie);

test('shared: media, files, links, code and problems, newest first', async () => {
  const png = Buffer.from('89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d4944415478da63f8cfc0f01f0005000201a5ad9c5c0000000049454e44ae426082', 'hex');
  const img = await upload(a, png, 'dot.png', 'image/png');
  const pdf = await upload(b, Buffer.from('%PDF-1.4\n% notes\n'), 'notes.pdf', 'application/pdf');
  assert.equal(img.status, 200, JSON.stringify(img.body));
  assert.equal(pdf.status, 200, JSON.stringify(pdf.body));
  const pid = withDb((db) => {
    db.prepare("INSERT INTO problems(platform, problem_id, title, url, rating, tags, category) VALUES('codeforces','SHR1','Shared problem','https://x',1200,'[]','math')").run();
    return Number(db.prepare("SELECT id FROM problems WHERE problem_id='SHR1'").get().id);
  });
  const mImg = await send(a, { attachment: img.body.attachment });
  const mPdf = await send(b, { attachment: pdf.body.attachment, body: 'my notes' });
  const mLinks = await send(a, { body: 'read https://example.org/a and https://example.org/b.' });
  const mCode = await send(b, { body: 'try:\n```cpp\nint x = 1;\nint y = 2;\n```' });
  const mProb = await send(a, { share: { type: 'problem', id: pid } });
  await send(b, { body: 'just words' });
  const gone = await send(a, { body: 'https://example.org/deleted' });
  assert.equal((await call('DELETE', `/api/chat/messages/${gone.id}`, a)).status, 200);

  const media = await shared(b, 'media');
  assert.equal(media.status, 200, JSON.stringify(media.body));
  assert.deepEqual(media.body.items.map((i) => i.messageId), [mImg.id]);
  assert.equal(media.body.items[0].attachment.kind, 'image');
  assert.deepEqual((await shared(a, 'files')).body.items.map((i) => [i.messageId, i.attachment.name]), [[mPdf.id, 'notes.pdf']]);
  const links = await shared(a, 'links');
  assert.deepEqual(links.body.items.map((i) => i.url), ['https://example.org/a', 'https://example.org/b'], 'deleted messages are left out; trailing full stop trimmed');
  assert.ok(links.body.items.every((i) => i.messageId === mLinks.id));
  const code = (await shared(a, 'code')).body.items;
  assert.equal(code.length, 1);
  assert.equal(code[0].messageId, mCode.id);
  assert.equal(code[0].language, 'cpp');
  assert.equal(code[0].lines, 2);
  const problems = (await shared(a, 'problems')).body.items;
  assert.deepEqual(problems.map((i) => [i.messageId, i.share.title]), [[mProb.id, 'Shared problem']]);
  assert.equal((await shared(a, 'links')).body.next, null);
});

test('shared: checks the kind and the member', async () => {
  assert.equal((await shared(a, 'photos')).status, 400);
  assert.equal((await shared(c, 'media')).status, 404, 'an outsider gets not found');
  assert.equal((await call('GET', `/api/chat/conversations/${conv}/shared?kind=media`, null)).status, 401);
});

test('unsend: own message within the window is gone; after it, refused', async () => {
  const m = await send(a, { body: 'oops wrong chat' });
  await call('POST', `/api/chat/messages/${m.id}/react`, b, { emoji: '👍' });
  assert.equal((await call('POST', `/api/chat/messages/${m.id}/unsend`, b)).status, 403, 'not yours');
  const r = await call('POST', `/api/chat/messages/${m.id}/unsend`, a);
  assert.equal(r.status, 200, JSON.stringify(r.body));
  assert.deepEqual(r.body, { ok: true, id: m.id, conversationId: conv });
  assert.equal(withDb((db) => db.prepare('SELECT COUNT(*) AS n FROM chat_messages WHERE id=?').get(m.id).n), 0);
  assert.equal(withDb((db) => db.prepare('SELECT COUNT(*) AS n FROM chat_reactions WHERE message_id=?').get(m.id).n), 0);
  const page = await call('GET', `/api/chat/conversations/${conv}/messages`, b);
  assert.ok(!page.body.messages.some((x) => x.id === m.id));

  const old = await send(a, { body: 'sent a while ago' });
  withDb((db) => db.prepare('UPDATE chat_messages SET created_at=? WHERE id=?').run(new Date(Date.now() - 20000).toISOString(), old.id));
  assert.equal((await call('POST', `/api/chat/messages/${old.id}/unsend`, a)).status, 409, 'past the 10 s default');
  // A longer window, chosen in settings, lets it through.
  const set = await call('PUT', '/api/chat/settings', a, { unsendSeconds: 30 });
  assert.deepEqual(set.body.settings, { who: 'everyone', unsendSeconds: 30 });
  assert.equal((await call('PUT', '/api/chat/settings', a, { unsendSeconds: 12 })).status, 400);
  assert.equal((await call('POST', `/api/chat/messages/${old.id}/unsend`, a)).status, 200);
  // Changing who may message you keeps the window.
  assert.deepEqual((await call('PUT', '/api/chat/settings', a, { who: 'nobody' })).body.settings, { who: 'nobody', unsendSeconds: 30 });
});

test('archive is each member own', async () => {
  const r = await call('PATCH', `/api/chat/conversations/${conv}`, a, { archived: true });
  assert.equal(r.status, 200, JSON.stringify(r.body));
  assert.equal(r.body.archived, true);
  const mine = (await call('GET', '/api/chat/conversations', a)).body.conversations.find((x) => x.id === conv);
  const theirs = (await call('GET', '/api/chat/conversations', b)).body.conversations.find((x) => x.id === conv);
  assert.equal(mine.archived, true);
  assert.equal(theirs.archived, false);
  assert.equal((await call('PATCH', `/api/chat/conversations/${conv}`, c, { archived: true })).status, 404);
  assert.equal((await call('PATCH', `/api/chat/conversations/${conv}`, a, { archived: false })).body.archived, false);
  // Renaming a DM is still refused as before (the archive path didn't swallow it).
  assert.notEqual((await call('PATCH', `/api/chat/conversations/${conv}`, a, { title: 'x' })).status, 200);
});

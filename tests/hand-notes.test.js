// Handwriting from the iPad's Notes app (src/routes/hand.js): a member's own
// key lets a Shortcut send pages, one image per request, to the question their
// computer is waiting on (a "notes" link). Pages close together join one
// solution; the answers are plain sentences the Shortcut can show.
const { freePort } = require('./helpers/free-port');
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-hand-notes-'));
const Q = 'cse-2023-cs-22';
const OWNER = `nowner${Date.now().toString(36)}`;
// A real 1×1 PNG, as the raw bytes a Shortcut sends.
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');

let proc;
let base;
let log = '';

const call = async (method, p, cookie, body) => {
  const r = await fetch(`${base}${p}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: r.status, body: await r.json().catch(() => ({})) };
};
// What the Shortcut does: POST the file itself, with the key as a bearer token.
const sendPage = async (key, bytes = PNG, type = 'image/png') => {
  const r = await fetch(`${base}/api/hand/notes/page`, {
    method: 'POST',
    headers: { 'Content-Type': type, ...(key ? { Authorization: `Bearer ${key}` } : {}) },
    body: bytes,
  });
  return { status: r.status, type: r.headers.get('content-type') || '', text: await r.text() };
};
async function signup(name) {
  const r = await fetch(`${base}/api/user/register`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: name, password: 'secret123' }) });
  assert.equal(r.status, 200);
  await r.text();
  return r.headers.get('set-cookie').split(';')[0];
}

test('pages from the iPad Notes app', async (t) => {
  const port = await freePort();
  base = `http://127.0.0.1:${port}`;
  proc = spawn(process.execPath, ['src/server.js'], {
    cwd: ROOT,
    env: { ...process.env, PORT: String(port), NODE_ENV: 'test', DB_PATH: path.join(tmp, 'test.db'), TURSO_DATABASE_URL: '', TURSO_AUTH_TOKEN: '', DISABLE_PUPPETEER: '1', DISABLE_SCRAPER: '1', NOTES_SHORTCUT_URL: 'https://www.icloud.com/shortcuts/test', OWNER_USERNAME: OWNER },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  proc.stdout.on('data', (d) => (log += d));
  proc.stderr.on('data', (d) => (log += d));
  t.after(async () => {
    const done = new Promise((r) => proc.once('exit', r));
    proc.kill('SIGKILL');
    await done;
  });
  for (let i = 0; i < 160; i++) {
    try {
      if ((await fetch(`${base}/api/health`)).ok) break;
    } catch {}
    if (proc.exitCode !== null) throw new Error(`server exited early: ${log}`);
    await new Promise((r) => setTimeout(r, 250));
  }
  const stamp = Date.now().toString(36);
  const owner = await signup(OWNER);
  const ana = await signup(`nana${stamp}`);
  const ben = await signup(`nben${stamp}`);

  let key;
  await t.test('a member makes a personal key; only they see its status', async () => {
    assert.equal((await call('GET', '/api/hand/notes')).status, 401);
    const before = await call('GET', '/api/hand/notes', ana);
    assert.equal(before.body.connected, false);
    assert.equal(before.body.shortcutUrl, 'https://www.icloud.com/shortcuts/test');
    const made = await call('POST', '/api/hand/notes/key', ana);
    assert.equal(made.status, 200);
    key = made.body.key;
    assert.match(key, /^nk_[A-Za-z0-9_-]{40,60}$/);
    assert.equal(made.body.connected, true);
    assert.equal((await call('GET', '/api/hand/notes', ben)).body.connected, false);
  });

  await t.test('without a waiting question, or a key, nothing is stored', async () => {
    const none = await sendPage(key);
    assert.equal(none.status, 409);
    assert.match(none.type, /text\/plain/);
    assert.match(none.text, /No question is waiting/);
    assert.equal((await sendPage(null)).status, 401);
    assert.equal((await sendPage('nk_' + 'x'.repeat(43))).status, 401);
  });

  let watch;
  await t.test('pages join the question the computer waits on, as one solution', async () => {
    const link = await call('POST', '/api/hand/links', ana, { kind: 'gate', target: Q, modes: ['notes'] });
    assert.equal(link.status, 200);
    assert.equal(link.body.links.notes.path, null, 'nothing to open on the iPad');
    watch = link.body.links.notes.token;
    const status = await call('GET', '/api/hand/notes', ana);
    assert.equal(status.body.waiting.token, watch);
    assert.match(status.body.waiting.title, /GATE CSE 2023/);

    const p1 = await sendPage(key);
    assert.equal(p1.status, 200, p1.text);
    assert.match(p1.text, /^Page 1 added to GATE CSE 2023/);
    const p2 = await sendPage(key, PNG, 'application/octet-stream');
    assert.equal(p2.status, 200, p2.text);
    assert.match(p2.text, /^Page 2 added/);

    const w = await call('GET', `/api/hand/links/${watch}`, ana);
    assert.equal(w.body.state, 'sent');
    assert.equal(w.body.pages, 2);
    const list = await call('GET', `/api/hand/solutions?kind=gate&target=${Q}`, ana);
    assert.equal(list.body.mine.length, 1);
    assert.equal(list.body.mine[0].source, 'notes');
    assert.equal(list.body.mine[0].images.length, 2);
    assert.equal(list.body.mine[0].visibility, 'private');
    // Someone else's key can't reach Ana's question.
    const benKey = (await call('POST', '/api/hand/notes/key', ben)).body.key;
    assert.equal((await sendPage(benKey)).status, 409);
  });

  await t.test('only real images are kept; the answers say what to do', async () => {
    const heic = await sendPage(key, Buffer.from('....ftypheic........'), 'image/heic');
    assert.equal(heic.status, 415);
    assert.match(heic.text, /convert each page to JPEG/);
    const big = await sendPage(key, Buffer.alloc(6 * 1024 * 1024, 1), 'image/jpeg');
    assert.equal(big.status, 413);
    assert.match(big.type, /text\/plain/);
  });

  await t.test('the owner sets the Shortcut link in Admin → Site; only iCloud links', async () => {
    const LINK = 'https://www.icloud.com/shortcuts/0123456789abcdef0123456789abcdef';
    // Members can't set it (the admin API is hidden from them: 404).
    assert.equal((await call('PUT', '/api/admin/site/notes-shortcut', ana, { url: LINK })).status, 404);
    assert.equal((await call('PUT', '/api/admin/site/notes-shortcut', owner, { url: 'https://evil.example/shortcuts/x' })).status, 400);
    assert.equal((await call('PUT', '/api/admin/site/notes-shortcut', owner, { url: LINK })).status, 200);
    assert.equal((await call('GET', '/api/hand/notes', ana)).body.shortcutUrl, LINK);
    // Cleared: the environment's link applies again.
    assert.equal((await call('PUT', '/api/admin/site/notes-shortcut', owner, { url: null })).status, 200);
    assert.equal((await call('GET', '/api/hand/notes', ana)).body.shortcutUrl, 'https://www.icloud.com/shortcuts/test');
  });

  await t.test('a new key replaces the old one; removing it disconnects', async () => {
    const fresh = (await call('POST', '/api/hand/notes/key', ana)).body.key;
    assert.notEqual(fresh, key);
    assert.equal((await sendPage(key)).status, 401, 'the old key stops working');
    assert.equal((await sendPage(fresh)).status, 200);
    assert.equal((await call('DELETE', '/api/hand/notes/key', ana)).status, 200);
    assert.equal((await sendPage(fresh)).status, 401);
    assert.equal((await call('GET', '/api/hand/notes', ana)).body.connected, false);
  });
});

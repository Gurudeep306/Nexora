// The Nexora Ink switch (docs/redesign/07-build-order.md §1): the site setting
// ui_ink (off / staff / on), shown to every visitor in /api/site/status and set
// only by staff with site.settings; and the client rule (lib/ink.ts inkWanted)
// that the first-paint script in client/index.html repeats.
const { freePort } = require('./helpers/free-port');
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-ink-'));
const DB = path.join(tmp, 'test.db');
const stamp = Date.now().toString(36).slice(-5);
const OWNER = `own${stamp}`;
const MEMBER = `mem${stamp}`;
let proc, base;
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
  const r = await fetch(`${base}${p}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  let json = {};
  try { json = await r.json(); } catch {}
  return { status: r.status, body: json, headers: r.headers };
};
const cookieOf = (r) => (r.headers.get('set-cookie') || '').split(';')[0];
async function register(name) {
  const r = await call('POST', '/api/user/register', null, { username: name, password: 'secret123' });
  assert.equal(r.status < 300, true, `register ${name}: ${JSON.stringify(r.body)}`);
  return cookieOf(r);
}

test.before(async () => {
  const port = await freePort();
  base = `http://127.0.0.1:${port}`;
  proc = spawn(process.execPath, ['src/server.js'], {
    cwd: path.join(__dirname, '..'),
    env: { ...process.env, PORT: String(port), NODE_ENV: 'test', DB_PATH: DB, OWNER_USERNAME: OWNER, DISABLE_PUPPETEER: '1', DISABLE_SCRAPER: '1' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  proc.stdout.on('data', (d) => { serverLog += d; });
  proc.stderr.on('data', (d) => { serverLog += d; });
  await waitFor(`${base}/api/health`);
});
test.after(async () => {
  if (!proc) return;
  const done = new Promise((r) => proc.once('exit', r));
  proc.kill('SIGKILL');
  await done;
  fs.rmSync(tmp, { recursive: true, force: true });
});

test('the switch is on by default (the flip, phase 13) and shown to every visitor', async () => {
  const r = await call('GET', '/api/site/status');
  assert.equal(r.status, 200);
  assert.equal(r.body.ink, 'on');
});

test('only staff with site settings can turn it on; bad values are refused; it is audited', async () => {
  const owner = await register(OWNER);
  const member = await register(MEMBER);
  assert.equal((await call('PUT', '/api/admin/site/ui-ink', null, { mode: 'on' })).status >= 400, true, 'signed out refused');
  assert.equal((await call('PUT', '/api/admin/site/ui-ink', member, { mode: 'on' })).status >= 400, true, 'a member is refused');
  assert.equal((await call('PUT', '/api/admin/site/ui-ink', owner, { mode: 'purple' })).status, 400);

  const set = await call('PUT', '/api/admin/site/ui-ink', owner, { mode: 'staff' });
  assert.equal(set.status, 200, JSON.stringify(set.body));
  assert.equal(set.body.ui_ink, 'staff');
  assert.equal((await call('GET', '/api/site/status')).body.ink, 'staff');
  assert.equal((await call('GET', '/api/site/status', member)).body.ink, 'staff', 'members learn the mode too; the client decides');

  const admin = await call('GET', '/api/admin/site', owner);
  assert.equal(admin.body.settings.ui_ink, 'staff');
  const audit = await call('GET', '/api/admin/audit?action=site.ui_ink', owner);
  assert.equal(audit.status, 200);
  assert.ok(JSON.stringify(audit.body).includes('site.ui_ink'), 'the change is in the audit log');

  assert.equal((await call('PUT', '/api/admin/site/ui-ink', owner, { mode: 'off' })).status, 200);
  assert.equal((await call('GET', '/api/site/status')).body.ink, 'off');
});

test('client rule: who sees Nexora Ink', async () => {
  const { inkWanted, isInkMode } = await import(pathToFileURL(path.join(__dirname, '..', 'client', 'src', 'lib', 'ink.ts')).href);
  // off: nobody, unless a staff member forces it for one tab
  assert.equal(inkWanted('off', false, null), false);
  assert.equal(inkWanted('off', true, null), false);
  assert.equal(inkWanted('off', true, '1'), true);
  // a member's stale tab override never counts
  assert.equal(inkWanted('off', false, '1'), false);
  // staff: staff only, and staff can look at the old one with ?ink=0
  assert.equal(inkWanted('staff', true, null), true);
  assert.equal(inkWanted('staff', false, null), false);
  assert.equal(inkWanted('staff', true, '0'), false);
  // on: everyone
  assert.equal(inkWanted('on', false, null), true);
  assert.equal(inkWanted('on', false, '0'), true);
  assert.equal(inkWanted('on', true, '0'), false);
  assert.equal(isInkMode('staff'), true);
  assert.equal(isInkMode('yes'), false);
});

test('the first-paint script follows the same rule and never uses a bare [data-ui] selector', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'client', 'index.html'), 'utf8');
  assert.match(html, /nexora:ink-site/);
  assert.match(html, /nexora:ink-staff/);
  assert.match(html, /setAttribute\('data-ui', 'ink'\)/);
  assert.match(html, /\/\*__INK_BG__\*\/\{\}/);
  const css = ['ink.css', 'ink-bridge.css'].map((f) => fs.readFileSync(path.join(__dirname, '..', 'client', 'src', 'styles', f), 'utf8')).join('\n');
  // keyframe bodies (from / to / 40%) are not selectors
  const bare = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/@keyframes[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, '');
  const rules = bare.match(/[^{}]+\{/g) || [];
  for (const r of rules) {
    if (/^\s*@/.test(r)) continue;
    // split on top-level commas only (not inside :is(…))
    const sels = [];
    let depth = 0, cur = '';
    for (const ch of r.slice(0, -1)) {
      if (ch === '(') depth++;
      if (ch === ')') depth--;
      if (ch === ',' && depth === 0) { sels.push(cur); cur = ''; } else cur += ch;
    }
    sels.push(cur);
    for (const sel of sels) {
      if (!sel.trim()) continue;
      assert.match(sel, /:root\[data-ui='ink'\]/, `every Ink rule is scoped: ${sel.trim()}`);
    }
  }
});

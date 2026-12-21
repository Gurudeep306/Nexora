// Jobs API: public reading, the signed-in tracker and reports, and Admin → Jobs
// closed to members. The database is filled offline by scripts/jobs/dev-seed.cjs
// (made-up companies on .example; no network).
const { freePort } = require('./helpers/free-port');
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn, execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-jobs-api-'));
const DB = path.join(tmp, 'test.db');
const root = path.join(__dirname, '..');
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
  return { status: r.status, body: await r.json().catch(() => ({})), headers: r.headers };
};
const cookieOf = (r) => (r.headers.get('set-cookie') || '').split(';')[0];
const ME = `tj${Date.now().toString(36).slice(-6)}`;
let jar;
let anyId;

test.before(async () => {
  execFileSync(process.execPath, ['scripts/jobs/dev-seed.cjs'], { cwd: root, env: { ...process.env, DB_PATH: DB, NODE_ENV: 'test', JOBS_LOGO_DIR: path.join(tmp, 'logos') }, stdio: 'pipe' });
  const port = await freePort();
  base = `http://127.0.0.1:${port}`;
  proc = spawn(process.execPath, ['src/server.js'], {
    cwd: root,
    env: { ...process.env, PORT: String(port), NODE_ENV: 'test', DB_PATH: DB, DISABLE_PUPPETEER: '1', DISABLE_SCRAPER: '1', DISABLE_JOBS: '1', JOBS_LOGO_DIR: path.join(tmp, 'logos'), PUBLIC_URL: 'https://example.test' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  proc.stdout.on('data', (d) => { serverLog += d; });
  proc.stderr.on('data', (d) => { serverLog += d; });
  await waitFor(`${base}/api/health`);
  const r = await call('POST', '/api/user/register', null, { username: ME, email: `${ME}@t.io`, password: 'quiet meadow 9753' });
  assert.equal(r.status, 200, JSON.stringify(r.body));
  jar = cookieOf(r);
});

test.after(() => {
  proc?.kill();
  fs.rmSync(tmp, { recursive: true, force: true });
});

test('the feed answers with openings, counts and filters', async () => {
  const r = await call('GET', '/api/jobs/openings?where=world&limit=5', jar);
  assert.equal(r.status, 200);
  assert.ok(r.body.total > 50);
  assert.equal(r.body.items.length, 5);
  assert.ok(r.body.facets.type.length >= 3, 'full time, internship and more');
  anyId = r.body.items[0].id;
  const intern = await call('GET', '/api/jobs/openings?where=world&type=internship', jar);
  assert.ok(intern.body.items.every((j) => j.type === 'internship'));
  // Early career only: its count is exactly what the switch then shows, and
  // every row is an internship, apprenticeship, entry role or 0–1 years.
  const all = await call('GET', '/api/jobs/openings?where=world&limit=5', jar);
  const early = await call('GET', '/api/jobs/openings?where=world&early=1&limit=200', jar);
  assert.ok(all.body.facets.early > 0 && all.body.facets.early < all.body.total);
  assert.equal(early.body.total, all.body.facets.early);
  for (const j of early.body.items) {
    const ok = j.type === 'internship' || j.type === 'apprentice' || j.level === 'internship' || j.level === 'entry' || (j.exp && j.exp.min <= 1);
    assert.ok(ok, `${j.title} is early career`);
  }
});

test('an opening has its structured description, sources and no staff fields', async () => {
  const r = await call('GET', `/api/jobs/openings/${anyId}-any-slug`, jar);
  assert.equal(r.status, 200);
  const o = r.body.opening;
  assert.ok(o.sections.length >= 1 && o.html.length > 100);
  assert.match(o.applyUrl, /^https:\/\//);
  assert.equal(o.reviewState, undefined);
  assert.equal(o.cseReason, undefined);
  assert.ok(r.body.sources.length >= 1);
  assert.equal((await call('GET', '/api/jobs/openings/999999', jar)).status, 404);
  assert.equal((await call('GET', '/api/jobs/openings/abc', jar)).status, 404);
});

test('companies, a company page and a logo that is not there yet', async () => {
  const list = await call('GET', '/api/jobs/companies', jar);
  assert.equal(list.status, 200);
  assert.ok(list.body.items.some((c) => c.id === 'kestrel-pay'));
  const c = await call('GET', '/api/jobs/companies/kestrel-pay', jar);
  assert.equal(c.status, 200);
  assert.ok(c.body.openings.length > 0);
  assert.ok(c.body.facts.india <= c.body.facts.open);
  assert.equal((await call('GET', '/api/jobs/companies/Bad..Id', jar)).status, 404);
  const logo = await fetch(`${base}/api/jobs/logo/kestrel-pay`, { headers: { Cookie: jar } });
  assert.equal(logo.status, 204, 'no logo for a made-up company: 204, never a request to .example');
});

test('the tracker needs an account and keeps each change', async () => {
  assert.equal((await call('GET', '/api/jobs/me/tracker')).status, 401);
  assert.equal((await call('PUT', `/api/jobs/me/tracker/${anyId}`, jar, { state: 'nonsense' })).status, 400);
  assert.equal((await call('PUT', `/api/jobs/me/tracker/${anyId}`, jar, { state: 'saved' })).status, 200);
  const r = await call('PUT', `/api/jobs/me/tracker/${anyId}`, jar, { state: 'applied', note: 'Referral from a senior' });
  assert.equal(r.status, 200);
  assert.ok(r.body.item.appliedAt);
  const list = await call('GET', '/api/jobs/me/tracker', jar);
  const item = list.body.items.find((i) => i.id === anyId);
  assert.deepEqual(item.history.map((h) => h.state), ['saved', 'applied']);
  assert.equal((await call('DELETE', `/api/jobs/me/tracker/${anyId}`, jar)).status, 200);
  assert.equal((await call('GET', '/api/jobs/me/tracker', jar)).body.items.some((i) => i.id === anyId), false);
});

test('reports need a reason; Admin → Jobs is closed to members', async () => {
  assert.equal((await call('POST', `/api/jobs/openings/${anyId}/report`, null, { reason: 'closed' })).status, 401);
  assert.equal((await call('POST', `/api/jobs/openings/${anyId}/report`, jar, { reason: 'because' })).status, 400);
  assert.equal((await call('POST', `/api/jobs/openings/${anyId}/report`, jar, { reason: 'closed' })).status, 200);
  for (const p of ['/api/jobs/admin/overview', '/api/jobs/admin/review', '/api/jobs/admin/reports', '/api/jobs/admin/manual', '/api/jobs/admin/manual/companies?q=a', '/api/jobs/admin/logos', '/api/jobs/admin/edits', '/api/jobs/admin/openings/1/edit', '/api/jobs/admin/check', '/api/jobs/admin/fetch', '/api/jobs/admin/telegram', '/api/jobs/admin/telegram/assistant', '/api/jobs/admin/import', '/api/jobs/admin/telegram/jobs', '/api/jobs/admin/telegram/preview/1', '/api/jobs/admin/telegram/card/1', '/api/jobs/admin/boardkeys']) assert.equal((await call('GET', p, jar)).status, 404, p);
  assert.equal((await call('POST', '/api/jobs/admin/sources/greenhouse', jar, { enabled: false })).status, 404);
  assert.equal((await call('POST', '/api/jobs/admin/manual', jar, { companyId: 'x' })).status, 404);
  assert.equal((await call('POST', '/api/jobs/admin/logos/prefetch', jar)).status, 404);
  assert.equal((await call('POST', '/api/jobs/admin/boardkeys', jar, { board: 'adzuna', values: { appId: 'abcdefgh' } })).status, 404);
  assert.equal((await call('POST', '/api/jobs/admin/pending/bulk', jar, { source: 'adzuna' })).status, 404);
  assert.equal((await call('POST', '/api/jobs/admin/openings/1/edit', jar, { note: 'x' })).status, 404);
});

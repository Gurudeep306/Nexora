// Jobs: logos fetched ahead of time and kept in the database (src/jobs/logo.js).
// A fetched logo is saved on disk and in jobs_logos; a lost disk is refilled
// from the database without asking the company's site again; a company with no
// logo is not asked again for three days; companies with open openings come
// first; repository logos are counted without a request; an unsafe SVG in the
// database is never served.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-logos-'));
process.env.DB_PATH = path.join(tmp, 'test.db');
process.env.JOBS_LOGO_DIR = path.join(tmp, 'logos');

const L = require('../src/jobs/logo');
const { run, get, all } = require('../src/db');
const { ensureJobsSchema } = require('../src/jobs/schema');
const { storeOfTable } = require('../src/db-stores');

// A 128 px PNG header followed by padding: enough for sniff() and pixelWidth().
function png(width) {
  const b = Buffer.alloc(200);
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(b, 0);
  b.writeUInt32BE(width, 16);
  return b;
}

let calls = [];
const answers = new Map();
L.setFetcher(async (c) => {
  calls.push(c.id);
  return answers.get(c.id) || null;
});

test.before(async () => {
  await ensureJobsSchema();
  const repoDomain = fs.readdirSync(path.join(__dirname, '../content/jobs/logos')).find((f) => f.endsWith('.svg')).slice(0, -4);
  const rows = [
    ['alpha', 'Alpha', 'alpha.example', 2],
    ['beta', 'Beta', 'beta.example', 9],
    ['gamma', 'Gamma', 'gamma.example', 0],
    ['repo-co', 'Repo Co', repoDomain, 1],
    ['hidden-co', 'Hidden', 'hidden.example', 5],
  ];
  for (const [id, name, domain, open] of rows) {
    await run('INSERT INTO jobs_companies (id, name, domain, state, open_count) VALUES (?, ?, ?, ?, ?)', [id, name, domain, id === 'hidden-co' ? 'hidden' : 'live', open]);
  }
  answers.set('alpha', { body: png(180), type: 'image/png', from: 'https://alpha.example/apple-touch-icon.png' });
  answers.set('beta', { body: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M0 0h24v24H0z"/></svg>'.padEnd(140, ' ')), type: 'image/svg+xml', from: 'simple-icons' });
});

test('the logo table lives in the files store', () => {
  assert.equal(storeOfTable('jobs_logos'), 'files');
});

test('prefetch: open openings first, hidden companies skipped, repository logos need no request', async () => {
  calls = [];
  const r = await L.prefetch({ limit: 10, concurrency: 1 });
  assert.deepEqual(calls, ['beta', 'alpha', 'gamma']);
  assert.deepEqual(r, { checked: 4, got: 2, none: 1, repo: 1 });
  const saved = await all('SELECT company_id, type, source FROM jobs_logos ORDER BY company_id');
  assert.deepEqual(saved.map((x) => x.company_id), ['alpha', 'beta']);
  assert.equal((await get('SELECT logo_source FROM jobs_companies WHERE id = ?', ['alpha'])).logo_source, 'site');
  assert.equal((await get('SELECT logo_source FROM jobs_companies WHERE id = ?', ['beta'])).logo_source, 'simple-icons');
  assert.equal((await get('SELECT logo_source FROM jobs_companies WHERE id = ?', ['gamma'])).logo_source, 'none');
  assert.equal((await get('SELECT logo_source FROM jobs_companies WHERE id = ?', ['repo-co'])).logo_source, 'repo');
  assert.ok(fs.existsSync(path.join(process.env.JOBS_LOGO_DIR, 'alpha.png')));
});

test('prefetch: nothing is asked again while fresh, and a missing logo waits three days', async () => {
  calls = [];
  const again = await L.prefetch({ limit: 10 });
  assert.equal(again.checked, 0);
  const later = await L.prefetch({ limit: 10, now: Date.now() + 4 * 86400e3 });
  assert.deepEqual(calls, ['gamma']);
  assert.equal(later.checked, 1);
});

test('a lost disk is refilled from the database without a request', async () => {
  fs.rmSync(process.env.JOBS_LOGO_DIR, { recursive: true, force: true });
  calls = [];
  const got = await L.logoFor({ id: 'alpha', domain: 'alpha.example' });
  assert.equal(got.type, 'image/png');
  assert.deepEqual(calls, []);
  assert.deepEqual(fs.readFileSync(got.file), png(180));
});

test('an unsafe SVG in the database is never served', async () => {
  await run("UPDATE jobs_logos SET body = ? WHERE company_id = 'beta'", [Buffer.from('<svg onload="alert(1)" xmlns="http://www.w3.org/2000/svg"></svg>'.padEnd(140, ' '))]);
  assert.equal(await L.fromDb('beta'), null);
});

test('coverage counts each company once, by where its logo came from', async () => {
  const c = await L.coverage();
  assert.equal(c.total, 4);
  assert.equal(c.repo, 1);
  assert.equal(c.site, 1);
  assert.equal(c.mark, 1);
  assert.equal(c.wiki, 0);
  assert.equal(c.none, 1);
  assert.deepEqual(c.missing, ['gamma']);
  assert.equal(c.stored, 2);
});

test('a company id that is not a plain name is never written to disk', async () => {
  assert.equal(await L.logoFor({ id: '../evil', domain: 'evil.example' }), null);
});

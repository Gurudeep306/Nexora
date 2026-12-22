// Jobs: staff corrections of an opening (src/jobs/edit.js) and staff logos
// (src/jobs/logo.js). A correction is read again by the feed's reader, shows
// students that staff corrected it, keeps the company's version (Restore puts
// it back), survives the next fetch of an unchanged posting and is marked
// stale when the company changes the posting. A staff logo is saved in the
// database under the company and wins over every automatic source.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-edit-'));
process.env.DB_PATH = path.join(tmp, 'test.db');
process.env.JOBS_LOGO_DIR = path.join(tmp, 'logos');

const E = require('../src/jobs/edit');
const L = require('../src/jobs/logo');
const pipeline = require('../src/jobs/pipeline');
const { run, get } = require('../src/db');
const { ensureJobsSchema } = require('../src/jobs/schema');

const NOW = Date.parse('2026-12-20T10:00:00Z');
const COMPANY = { id: 'acme-pay', name: 'Acme Pay', domain: 'acmepay.example', state: 'live' };
const SOURCE = { id: 'greenhouse', kind: 'greenhouse', tier: 1, label: 'Greenhouse' };
const HTML = `<h3>About the role</h3><p>We are hiring a Backend Engineer to build the payments platform in Go and PostgreSQL for merchants across India.</p>
<h3>What you will do</h3><ul><li>Design and build APIs used by millions of merchants</li><li>Own services in production</li></ul>
<p>Compensation: INR 18,00,000 - 28,00,000 per year.</p>`;
const posting = (over = {}) => ({
  externalId: 'gh-1',
  title: 'Backend Engineer',
  descriptionHtml: HTML,
  locations: ['Bengaluru, India'],
  url: 'https://boards.greenhouse.io/acmepay/jobs/1',
  applyUrl: 'https://boards.greenhouse.io/acmepay/jobs/1',
  postedAt: '2026-12-18T00:00:00Z',
  ...over,
});
let id;

test.before(async () => {
  await ensureJobsSchema();
  await run('INSERT INTO jobs_companies (id, name, domain, state) VALUES (?,?,?,?)', [COMPANY.id, COMPANY.name, COMPANY.domain, 'live']);
  await run("INSERT OR IGNORE INTO jobs_sources (id, kind, tier, label, enabled) VALUES ('greenhouse','greenhouse',1,'Greenhouse',1)");
  await pipeline.storeRun(COMPANY, SOURCE, [{ posting: posting(), result: pipeline.shape(COMPANY, SOURCE, posting(), NOW) }], { at: new Date(NOW).toISOString() });
  id = (await get('SELECT id FROM jobs_openings')).id;
});

test('the editor gets the description as text with headings and lists, no word lost', async () => {
  const d = await E.load(id);
  assert.equal(d.form.title, 'Backend Engineer');
  assert.match(d.form.description, /^About the role\n\nWe are hiring/);
  assert.match(d.form.description, /\n- Design and build APIs used by millions of merchants\n- Own services in production\n/);
  assert.equal(d.form.places, 'Bengaluru, India');
  assert.equal(d.edit, null);
});

test('a correction needs a note, keeps links on the company site, and changes something', async () => {
  const d = await E.load(id);
  let r = await E.save(id, { ...d.form, note: '' }, 'staff1', NOW);
  assert.ok(r.errors.note);
  r = await E.save(id, { ...d.form, applyUrl: 'https://evil.example.net/x', note: 'fix link' }, 'staff1', NOW);
  assert.ok(r.errors.applyUrl);
  r = await E.save(id, { ...d.form, note: 'no change at all' }, 'staff1', NOW);
  assert.match(r.errors.form, /Nothing changed/);
});

test('a correction is read again, shown to students as a correction, and versioned', async () => {
  const d = await E.load(id);
  const description = `${d.form.description}\n\nYou need 3+ years of experience building backend services.`;
  const pv = await E.preview(id, { ...d.form, description, places: 'Pune, India\nRemote, India', note: 'Added the experience line' }, NOW);
  assert.equal(pv.ok, true);
  assert.deepEqual(pv.changed.sort(), ['description_html', 'places']);
  assert.equal(pv.opening.experience.min, 3);
  assert.equal((await get('SELECT version FROM jobs_openings WHERE id = ?', [id])).version, 1, 'preview stores nothing');

  const r = await E.save(id, { ...d.form, description, places: 'Pune, India\nRemote, India', note: 'Added the experience line' }, 'staff1', NOW);
  assert.equal(r.ok, true);
  const o = await get('SELECT * FROM jobs_openings WHERE id = ?', [id]);
  assert.equal(o.version, 2);
  assert.equal(o.exp_min, 3);
  assert.match(o.places, /Pune/);
  assert.ok(JSON.parse(o.trust_reasons).some((x) => x.id === 'staff-edit' && /corrected by Nexora staff/.test(x.text)));
  const v = await get('SELECT fields, description_html FROM jobs_opening_versions WHERE opening_id = ? AND version = 1', [id]);
  assert.equal(JSON.parse(v.fields).staff.by, 'staff1');
  assert.equal(v.description_html, HTML);
  const list = await E.list();
  assert.equal(list[0].id, id);
  assert.equal(list[0].stale, false);
});

test('the next fetch of the unchanged posting keeps the correction', async () => {
  await pipeline.storeRun(COMPANY, SOURCE, [{ posting: posting(), result: pipeline.shape(COMPANY, SOURCE, posting(), NOW) }], { at: new Date(NOW + 3600e3).toISOString() });
  const o = await get('SELECT exp_min, places FROM jobs_openings WHERE id = ?', [id]);
  assert.equal(o.exp_min, 3);
  assert.match(o.places, /Pune/);
});

test('Restore puts the company version back', async () => {
  const r = await E.restore(id, 'staff2', NOW);
  assert.equal(r.ok, true);
  const o = await get('SELECT exp_min, places, trust_reasons, description_html FROM jobs_openings WHERE id = ?', [id]);
  assert.equal(o.description_html, HTML);
  assert.doesNotMatch(o.places, /Pune/);
  assert.ok(!JSON.parse(o.trust_reasons).some((x) => x.id === 'staff-edit'));
  assert.equal((await E.restore(id, 'staff2', NOW)).ok, false);
});

test('when the company changes the posting, its version shows and the correction is marked stale', async () => {
  const d = await E.load(id);
  await E.save(id, { ...d.form, title: 'Backend Engineer II', note: 'Title as on the careers page' }, 'staff1', NOW);
  const p2 = posting({ title: 'Senior Backend Engineer' });
  await pipeline.storeRun(COMPANY, SOURCE, [{ posting: p2, result: pipeline.shape(COMPANY, SOURCE, p2, NOW) }], { at: new Date(NOW + 7200e3).toISOString() });
  const o = await get('SELECT title FROM jobs_openings WHERE id = ?', [id]);
  assert.equal(o.title, 'Senior Backend Engineer');
  const e = (await E.load(id)).edit;
  assert.equal(e.stale, true);
});

function png(width) {
  const b = Buffer.alloc(200);
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(b, 0);
  b.writeUInt32BE(width, 16);
  return b;
}

test('a staff logo is checked, saved in the database and wins over fetched ones', async () => {
  L.setFetcher(async () => ({ body: png(300), type: 'image/png', from: 'https://acmepay.example/icon.png' }));
  assert.match((await L.saveStaffLogo(COMPANY.id, png(40))).error, /96 px/);
  assert.match((await L.saveStaffLogo(COMPANY.id, Buffer.from('<svg onload="x()" xmlns="http://www.w3.org/2000/svg"></svg>'.padEnd(150)))).error, /scripts/);
  assert.match((await L.saveStaffLogo('nobody', png(200))).error, /Unknown/);
  const ok = await L.saveStaffLogo(COMPANY.id, png(200));
  assert.equal(ok.ok, true);
  assert.equal((await get('SELECT source FROM jobs_logos WHERE company_id = ?', [COMPANY.id])).source, 'staff');
  fs.rmSync(process.env.JOBS_LOGO_DIR, { recursive: true, force: true });
  const got = await L.logoFor(COMPANY);
  assert.deepEqual(fs.readFileSync(got.file), png(200), 'served from the database copy');
  const pre = await L.prefetch({ limit: 10, now: Date.now() + 90 * 86400e3 });
  assert.equal(pre.checked, 0, 'a staff logo is never fetched over');
  assert.equal((await L.coverage()).staff, 1);
  await L.removeStaffLogo(COMPANY.id);
  assert.equal(await get("SELECT 1 AS x FROM jobs_logos WHERE company_id = ? AND source = 'staff'", [COMPANY.id]), undefined);
  const after = await L.logoFor(COMPANY);
  assert.deepEqual(fs.readFileSync(after.file), png(300), 'back to the automatic source');
  L.setFetcher(null);
});

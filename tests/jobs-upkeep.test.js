// Jobs: keeping the openings clean (src/jobs/upkeep.js; owner, 2026-12-21).
// Past their last date: never shown, then closed. Closed for 60 days, or not
// a technical role: deleted (hand-added ones kept). Signs of a scam or a
// broken posting are flagged for staff, who keep or remove each; a removed
// posting never comes back on a later read.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-upkeep-'));
process.env.DB_PATH = path.join(tmp, 'test.db');

const U = require('../src/jobs/upkeep');
const pipeline = require('../src/jobs/pipeline');
const feed = require('../src/jobs/feed');
const { run, get, all } = require('../src/db');
const { ensureJobsSchema } = require('../src/jobs/schema');

const NOW = Date.now();
const COMPANY = { id: 'acme', name: 'Acme', domain: 'acme.example', state: 'live' };
const SOURCE = { id: 'greenhouse', kind: 'greenhouse', tier: 1, label: 'Greenhouse' };
const BODY = '<p>Build the payments platform in Go and PostgreSQL. You will design APIs, own services in production and review code with a small team in Bengaluru, India, using Kubernetes and Kafka every day. You will also mentor two engineers and write design notes.</p>';
const posting = (id, over = {}) => ({
  externalId: id, title: 'Backend Engineer', descriptionHtml: BODY, locations: ['Bengaluru, India'],
  url: `https://boards.greenhouse.io/acme/jobs/${id}`, applyUrl: `https://boards.greenhouse.io/acme/jobs/${id}`,
  postedAt: new Date(NOW - 3 * 86400e3).toISOString(), ...over,
});
async function store(list, at = NOW) {
  return pipeline.storeRun(COMPANY, SOURCE, list.map((p) => ({ posting: p, result: pipeline.shape(COMPANY, SOURCE, p, at) })), { at: new Date(at).toISOString() });
}
const idOf = async (ext) => (await get('SELECT opening_id FROM jobs_opening_sources WHERE external_id = ?', [ext])).opening_id;

test.before(async () => {
  await ensureJobsSchema();
  await U.ensureTables();
  await run("INSERT INTO jobs_companies (id, name, domain, state) VALUES ('acme', 'Acme', 'acme.example', 'live')");
  await run("INSERT OR IGNORE INTO jobs_sources (id, kind, tier, label, enabled) VALUES ('greenhouse','greenhouse',1,'Greenhouse',1)");
});

test('scam signs and broken postings are flagged from the posting itself', () => {
  const t = (html) => U.flagsOf({}, html).map((f) => f.id);
  assert.deepEqual(t(`${BODY} A refundable registration fee of Rs 2000 is required.`), ['fee']);
  assert.deepEqual(t(`${BODY} Send your resume on WhatsApp +91 98xxxxxx or to hr.acme@gmail.com`), ['contact']);
  assert.deepEqual(t(`${BODY} Earn up to ₹5,000 per day!`), ['money']);
  assert.deepEqual(t('<p>Apply now.</p>'), ['thin']);
  assert.deepEqual(t(BODY), []);
  assert.deepEqual(U.flagsOf({ pay_inr_max: 9e8, pay_currency: 'INR', pay_period: 'year' }, BODY).map((f) => f.id), ['pay']);
  assert.deepEqual(U.flagsOf({ pay_inr_max: 2.5e7, pay_currency: 'USD', pay_period: 'year' }, BODY), [], 'a US salary in rupees is not a sign');
  // The company's own scam warning is not a scam sign.
  assert.deepEqual(t(`${BODY} We never ask candidates to make any form of payment. If you are contacted through WhatsApp, Telegram or asked to pay a registration fee, it is fake.`), []);
});

test('past its last date: hidden from the feed at once, then closed by the sweep', async () => {
  await store([posting('d1', { closesAt: new Date(NOW + 86400e3).toISOString() })]);
  const id = await idOf('d1');
  await run('UPDATE jobs_openings SET closes_at = ? WHERE id = ?', [new Date(NOW - 3600e3).toISOString(), id]);
  await feed.reload();
  assert.equal((await feed.search({ where: 'world' })).items.some((x) => x.id === id), false);
  assert.equal(await U.closePastDeadline(NOW), 1);
  const r = await get('SELECT status, close_reason FROM jobs_openings WHERE id = ?', [id]);
  assert.deepEqual({ ...r }, { status: 'closed', close_reason: 'deadline' });
});

test('long-closed openings and non-technical rows are deleted; hand-added ones are kept', async () => {
  // Different roles: the same title and place would be joined into one opening.
  await store([posting('p1', { title: 'Platform Engineer' }), posting('p2', { title: 'Data Engineer' })]);
  const p1 = await idOf('p1');
  const p2 = await idOf('p2');
  await run("UPDATE jobs_openings SET status = 'closed', closed_at = ? WHERE id = ?", [new Date(NOW - 61 * 86400e3).toISOString(), p1]);
  await run('UPDATE jobs_openings SET tech = 0 WHERE id = ?', [p2]);
  await run("INSERT INTO jobs_openings (company_id, title, title_key, places, review_state, status, closed_at, first_seen, last_seen, last_checked, source_id, tier, tech) VALUES ('acme', 'Old hand-added', 'old', '[]', 'none', 'closed', ?, ?, ?, ?, 'staff', 2, 1)", [new Date(NOW - 90 * 86400e3).toISOString(), '2026-01-01', '2026-01-01', '2026-01-01']);
  const r = await U.purge(NOW);
  assert.ok(r.deleted >= 2);
  assert.equal(await get('SELECT id FROM jobs_openings WHERE id IN (?, ?)', [p1, p2]), undefined);
  assert.equal((await all('SELECT opening_id FROM jobs_opening_sources WHERE opening_id IN (?, ?)', [p1, p2])).length, 0);
  assert.ok(await get("SELECT id FROM jobs_openings WHERE source_id = 'staff'"), 'hand-added kept');
});

test('a flagged opening waits for staff; removed, it never comes back', async () => {
  await store([posting('s1', { descriptionHtml: `${BODY} Pay a registration fee of Rs 999 to confirm your interview slot.` })]);
  const id = await idOf('s1');
  assert.equal(await U.flaggedCount(), 1);
  const list = await U.listFlagged();
  assert.equal(list[0].id, id);
  assert.equal(list[0].flags[0].id, 'fee');
  assert.equal((await U.decide(id, 'remove', 'staff1', NOW)).ok, true);
  assert.equal(await U.flaggedCount(), 0);
  const r = await get('SELECT status, review_state FROM jobs_openings WHERE id = ?', [id]);
  assert.deepEqual({ ...r }, { status: 'closed', review_state: 'rejected' });
  // Gone from the local file (a rebuild) and read again: staff's removal holds.
  await run('DELETE FROM jobs_opening_sources WHERE opening_id = ?', [id]);
  await run('DELETE FROM jobs_openings WHERE id = ?', [id]);
  await store([posting('s1', { descriptionHtml: `${BODY} Pay a registration fee of Rs 999 to confirm your interview slot.` })]);
  assert.equal(await get("SELECT opening_id FROM jobs_opening_sources WHERE external_id = 's1'"), undefined);
});

test('kept: it stays on the site and leaves the check list', async () => {
  await store([posting('k1', { descriptionHtml: `${BODY} Questions? Message us on Telegram.` })]);
  const id = await idOf('k1');
  assert.equal(await U.flaggedCount(), 1);
  await U.decide(id, 'keep', 'staff1', NOW);
  assert.equal(await U.flaggedCount(), 0);
  assert.equal((await get('SELECT status FROM jobs_openings WHERE id = ?', [id])).status, 'open');
  assert.equal((await U.decide(id, 'maybe', 'x')).ok, false);
});

test('very old postings and one title listed many times are flagged by the scan', async () => {
  const list = [];
  // One title in twelve places (the same title and place would be joined into one opening).
  const cities = ['Pune', 'Chennai', 'Hyderabad', 'Mumbai', 'Delhi', 'Kolkata', 'Jaipur', 'Kochi', 'Indore', 'Nagpur', 'Surat', 'Lucknow'];
  for (let i = 0; i < 12; i++) list.push(posting(`r${i}`, { title: 'Field Software Engineer', locations: [`${cities[i]}, India`] }));
  list.push(posting('o1', { title: 'Platform Engineer', postedAt: new Date(NOW - 160 * 86400e3).toISOString() }));
  await store(list);
  await U.scanFlags(NOW);
  const flagged = await U.listFlagged();
  const ids = (t) => flagged.filter((x) => x.flags.some((f) => f.id === t)).length;
  assert.equal(ids('repeat'), 12);
  assert.equal(ids('old'), 1);
});

test('years of experience are never read as rupee pay (a bug the pay flag found)', () => {
  const N = require('../src/jobs/normalize');
  assert.equal(N.pay('Experience: 3-7 yrs 1–7 years'), null);
  assert.equal(N.pay('We need 2-4 yrs of experience'), null);
  assert.equal(N.pay('Salary ₹65—₹75'), null, 'no unit and too small to be yearly rupees');
  assert.equal(N.pay('Compensation: INR 15,00,000 - 20,00,000 per year').max, 2000000);
  assert.equal(N.pay('CTC 12–18 LPA').min, 1200000);
});

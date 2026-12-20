// Jobs: openings added by hand by staff (src/jobs/manual.js). Only registry
// companies, only links on the company's own site or job system, the
// employer's words kept, nothing guessed, a check-by date always set, and the
// opening leaves the feed at its Apply by or check-by date unless confirmed.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-manual-'));
process.env.DB_PATH = path.join(tmp, 'test.db');

const M = require('../src/jobs/manual');
const feed = require('../src/jobs/feed');
const { run, get } = require('../src/db');
const { ensureJobsSchema } = require('../src/jobs/schema');

const NOW = Date.parse('2026-12-20T10:00:00Z');
const day = (n) => new Date(NOW + n * 86400e3).toISOString().slice(0, 10);
const DESCRIPTION = `About the role
We are hiring a Backend Engineer to build the payments platform in Go and PostgreSQL.

What you will do
- Design and build APIs used by millions of merchants
- Own services in production, on call with the team
- Review code and mentor juniors

What we look for
- 2+ years of experience building backend services
- Strong grasp of data structures, algorithms and distributed systems

Compensation: INR 18,00,000 - 28,00,000 per year.`;

const form = (over = {}) => ({
  companyId: 'acme-pay',
  title: 'Backend Engineer, Payments',
  pageUrl: 'https://careers.acmepay.example/jobs/backend-payments',
  applyUrl: '',
  description: DESCRIPTION,
  places: ['Bengaluru, Karnataka, India'],
  type: 'Full time',
  workplace: 'hybrid',
  payText: 'INR 18,00,000 - 28,00,000 per year',
  closesAt: day(20),
  checkBy: day(7),
  ...over,
});

test.before(async () => {
  await ensureJobsSchema();
  await run("INSERT INTO jobs_companies (id, name, domain, state, created_at, updated_at) VALUES ('acme-pay', 'Acme Pay', 'acmepay.example', 'live', ?, ?)", [new Date(NOW).toISOString(), new Date(NOW).toISOString()]);
  await run("INSERT INTO jobs_companies (id, name, domain, state, created_at, updated_at) VALUES ('ghost-co', 'Ghost Co', 'ghost.example', 'hidden', ?, ?)", [new Date(NOW).toISOString(), new Date(NOW).toISOString()]);
});

test('company search finds registry companies by name or domain, never hidden ones', async () => {
  assert.deepEqual((await M.searchCompanies('acme')).map((c) => c.id), ['acme-pay']);
  assert.deepEqual((await M.searchCompanies('acmepay.ex')).map((c) => c.id), ['acme-pay']);
  assert.equal((await M.searchCompanies('ghost')).length, 0);
  assert.equal((await M.searchCompanies('')).length, 0);
});

test('only links on the company’s own site or its job system are accepted', async () => {
  const bad = await M.preview(form({ pageUrl: 'https://www.linkedin.com/jobs/view/123', applyUrl: 'https://jobs.example.org/apply' }), NOW);
  assert.equal(bad.ok, false);
  assert.ok(bad.errors.pageUrl && bad.errors.applyUrl, JSON.stringify(bad.errors));
  const http = await M.preview(form({ pageUrl: 'http://careers.acmepay.example/jobs/x' }), NOW);
  assert.ok(http.errors.pageUrl, 'plain http is refused');
  const ats = await M.preview(form({ applyUrl: 'https://boards.greenhouse.io/acmepay/jobs/123' }), NOW);
  assert.equal(ats.ok, true, JSON.stringify(ats.errors));
});

test('nothing is guessed: unknown company, missing check-by, pay not in the text, past dates', async () => {
  const r = await M.preview(form({ companyId: 'nobody', checkBy: '', payText: 'INR 50 LPA', closesAt: day(-1) }), NOW);
  assert.equal(r.ok, false);
  for (const k of ['companyId', 'checkBy']) assert.ok(r.errors[k], k);
  const pay = await M.preview(form({ payText: 'INR 50 LPA' }), NOW);
  assert.ok(pay.errors.payText, 'pay must be quoted from the description');
  const past = await M.preview(form({ closesAt: day(-1) }), NOW);
  assert.ok(past.errors.closesAt);
  const far = await M.preview(form({ checkBy: day(45) }), NOW);
  assert.ok(far.errors.checkBy, 'check-by at most 30 days ahead');
  const hidden = await M.preview(form({ companyId: 'ghost-co', pageUrl: 'https://ghost.example/jobs/1' }), NOW);
  assert.ok(hidden.errors.companyId, 'hidden companies are not offered');
});

test('the preview reads the employer’s own words and stores nothing', async () => {
  const r = await M.preview(form(), NOW);
  assert.equal(r.ok, true, JSON.stringify(r.errors));
  assert.equal(r.opening.title, 'Backend Engineer, Payments');
  assert.equal(r.opening.places[0].country, 'IN', JSON.stringify(r.opening.places));
  assert.ok(r.opening.pay && r.opening.pay.quote.includes('18,00,000'), JSON.stringify(r.opening.pay));
  assert.ok(r.opening.experience && r.opening.experience.min === 2, JSON.stringify(r.opening.experience));
  assert.ok(r.opening.trustReasons.some((x) => x.id === 'own-site'));
  assert.equal((await get('SELECT COUNT(*) AS n FROM jobs_openings')).n, 0);
});

test('pasted text keeps every word; lists and headings come from its shape', () => {
  const html = M.textToHtml(DESCRIPTION);
  assert.match(html, /<h3>About the role<\/h3>/);
  assert.match(html, /<ul><li>Design and build APIs used by millions of merchants<\/li>/);
  const words = (s) => s.replace(/<[^>]+>/g, ' ').replace(/^- /gm, '').split(/\s+/).filter(Boolean);
  const plain = words(DESCRIPTION.replace(/^- /gm, ''));
  const kept = words(html);
  for (const w of plain) assert.ok(kept.includes(w.replace(/&/g, '&amp;')), w);
  assert.doesNotMatch(M.textToHtml('<script>alert(1)</script> long enough text'), /<script>/);
});

test('adding stores an open opening in the feed; the same Apply link updates it', async () => {
  const a = await M.add(form(), 'Gurudeep306', NOW);
  assert.equal(a.ok, true, JSON.stringify(a.errors));
  const o = await get('SELECT * FROM jobs_openings WHERE id = ?', [a.id]);
  assert.equal(o.status, 'open');
  assert.equal(o.source_id, 'staff');
  assert.equal(o.tier, 2);
  assert.equal(o.apply_url, form().pageUrl, 'Apply falls back to the page itself');
  assert.equal(o.posted_at, null, 'the posting date is never guessed');
  const m = await get('SELECT * FROM jobs_manual WHERE opening_id = ?', [a.id]);
  assert.equal(m.added_by, 'Gurudeep306');
  feed.invalidate();
  const { rows } = await feed.index();
  assert.ok(rows.some((x) => x.id === a.id), 'it is in the feed');

  const b = await M.add(form({ title: 'Backend Engineer, Payments (Go)' }), 'Gurudeep306', NOW + 3600e3);
  assert.equal(b.ok, true);
  assert.equal(b.id, a.id);
  assert.equal(b.updated, true);
  assert.equal((await get('SELECT COUNT(*) AS n FROM jobs_manual')).n, 1);
});

test('a second opening of the same company never closes the first', async () => {
  const c = await M.add(form({ title: 'Frontend Engineer', pageUrl: 'https://careers.acmepay.example/jobs/frontend' }), 'Gurudeep306', NOW);
  assert.equal(c.ok, true, JSON.stringify(c.errors));
  assert.equal((await get("SELECT COUNT(*) AS n FROM jobs_openings WHERE status = 'open'")).n, 2);
});

test('openings leave the feed at their check-by date unless confirmed; staff can close them', async () => {
  const list = await M.list();
  const first = list.find((x) => x.title.startsWith('Backend'));
  const second = list.find((x) => x.title === 'Frontend Engineer');
  // Confirm the first until day 30; the second passes its check-by date (day 7).
  assert.equal((await M.confirm(first.id, day(30), 'Gurudeep306', NOW + 6 * 86400e3)).ok, true);
  const closed = await M.closeExpired(NOW + 8 * 86400e3);
  assert.equal(closed, 1);
  assert.equal((await get('SELECT status FROM jobs_openings WHERE id = ?', [second.id])).status, 'closed');
  assert.equal((await get('SELECT status FROM jobs_openings WHERE id = ?', [first.id])).status, 'open');
  // Past its Apply by date it closes even though it was confirmed.
  assert.equal(await M.closeExpired(NOW + 21 * 86400e3), 1);
  assert.equal((await get('SELECT status FROM jobs_openings WHERE id = ?', [first.id])).status, 'closed');
  assert.equal((await M.close(999999, 'Gurudeep306')).ok, false);
});

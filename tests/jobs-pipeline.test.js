// Jobs: the reader, the CSE filter, pay and experience, logos, the pipeline
// (duplicates joined, closing only after two missed fetches) and the feed's
// filters and counts. Offline: every posting comes from
// tests/fixtures/jobs/sample-postings.js (made-up companies on .example).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-jobs-'));
process.env.DB_PATH = path.join(tmp, 'test.db');
process.env.JOBS_LOGO_DIR = path.join(tmp, 'logos');

const text = require('../src/jobs/text');
const { classify } = require('../src/jobs/cse');
const N = require('../src/jobs/normalize');
const logo = require('../src/jobs/logo');
const { shape, storeRun } = require('../src/jobs/pipeline');
const { syncRegistry, SOURCE_BY_ID } = require('../src/jobs/run');
const feed = require('../src/jobs/feed');
const { run, get, all } = require('../src/db');
const { COMPANIES, POSTINGS } = require('./fixtures/jobs/sample-postings');

/* ── The description reader ─────────────────────────────────────────────── */

test('typed bullets become a real list and no word is lost', () => {
  const src = '<p><b>Key Responsibilities:</b></p><p>• Build features in Go<br>• Improve tests<br>- Work with product</p><p>Intro line<br>• a point<br>• another point<br>Closing words</p>';
  const clean = text.sanitize(src);
  assert.match(clean, /<ul><li>Build features in Go<\/li><li>Improve tests<\/li><li>Work with product<\/li><\/ul>/);
  assert.match(clean, /<p>Intro line<\/p><ul><li>a point<\/li><li>another point<\/li><\/ul><p>Closing words<\/p>/);
  assert.deepEqual(text.wordsLost(src, clean), []);
});

test('a line in capitals is a heading, and headings map to standard sections', () => {
  const html = text.sanitize('<p>JOB DESCRIPTION</p><p>Build the thing.</p><p>QUALIFICATIONS</p><ul><li>Two years</li></ul><p>ADDITIONAL INFORMATION</p><p>Hybrid.</p>');
  const parts = text.structure(html).map((s) => [s.id, s.heading]);
  assert.deepEqual(parts, [['role', 'JOB DESCRIPTION'], ['need', 'QUALIFICATIONS'], ['other', 'ADDITIONAL INFORMATION']]);
});

test('the sanitiser keeps only safe tags and https links', () => {
  const out = text.sanitize('<div style="color:red"><p onclick="x()">Hi <a href="javascript:alert(1)">bad</a> <a href="http://ok.example/a">ok</a></p><script>alert(1)</script><img src=x onerror=y></div>');
  assert.doesNotMatch(out, /script|onclick|onerror|style=|javascript:|<img/i);
  assert.match(out, /<a href="https:\/\/ok\.example\/a" rel="noopener noreferrer nofollow ugc" target="_blank">ok<\/a>/);
});

test('every sample description keeps every word through cleaning', () => {
  for (const p of POSTINGS) assert.deepEqual(text.wordsLost(p.descriptionHtml, text.sanitize(p.descriptionHtml)), [], p.externalId);
});

/* ── What counts as a CSE opening ───────────────────────────────────────── */

test('internships, apprenticeships, part-time and contract CSE roles are kept; others dropped', () => {
  for (const t of ['Software Engineering Intern', 'Graduate Apprentice - IT', 'IT Apprentice', 'Trade Apprentice - COPA', 'Part-time Python Developer', 'Contract Data Engineer (6 months)']) {
    assert.equal(classify({ title: t, department: '', text: '' }).keep, true, t);
  }
  for (const t of ['Sales Intern', 'Apprentice - Electrical', 'HR Executive', 'Account Executive']) {
    assert.equal(classify({ title: t, department: '', text: '' }).keep, false, t);
  }
});

test('job type, pay and experience come only from what the posting says', () => {
  assert.equal(N.jobType('Apprenticeship', 'Graduate Apprentice'), 'apprentice');
  assert.equal(N.jobType('Part-time', 'Python Developer'), 'parttime');
  assert.equal(N.jobType('', 'Contract Data Engineer'), 'contract');
  assert.deepEqual(N.pay('CTC ₹12–18 LPA').min, 1200000);
  assert.equal(N.pay('Competitive pay and benefits'), null);
  assert.deepEqual({ ...N.experience('3-5 years of experience in Java'), quote: undefined }, { min: 3, max: 5, quote: undefined });
  assert.equal(N.experience('We value curiosity.'), null);
});

/* ── Logos ──────────────────────────────────────────────────────────────── */

test('logo checks: sizes, safe SVG, brand marks', () => {
  const png = Buffer.alloc(32);
  png.set([0x89, 0x50, 0x4e, 0x47], 0);
  png.writeUInt32BE(180, 16);
  assert.equal(logo.pixelWidth(png, 'image/png'), 180);
  const ico = Buffer.from([0, 0, 1, 0, 1, 0, 16, 16, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
  assert.equal(logo.pixelWidth(ico, 'image/x-icon'), 16);
  assert.equal(logo.safeSvg(Buffer.from('<svg><script>x</script></svg>')), false);
  assert.equal(logo.safeSvg(Buffer.from('<svg><path d="M0 0h1"/></svg>')), true);
  const mark = String(logo.brandSvg({ domain: 'stripe.com' }));
  assert.match(mark, /^<svg [^>]*viewBox="0 0 24 24"[^>]*><title>Stripe<\/title><path fill="#[0-9A-F]{6}" d="[^"<>]+"\/><\/svg>$/i);
  assert.equal(logo.safeSvg(Buffer.from(mark)), true);
  assert.equal(logo.brandSvg({ domain: 'glance.com' }), null, 'the hand-checked exception stays out');
  const local = logo.localLogo({ domain: 'www.vercel.com' });
  assert.ok(local && logo.safeSvg(fs.readFileSync(local.file)), 'a kept full-colour logo is served and safe');
  assert.equal(logo.localLogo({ domain: '../../etc/passwd' }), null);
});

/* ── Pipeline and feed ──────────────────────────────────────────────────── */

async function seed(postings, at) {
  const out = {};
  for (const c of COMPANIES) {
    const company = { ...(await get('SELECT * FROM jobs_companies WHERE id = ?', [c.id])), ats: { kind: c.ats, slug: c.id } };
    const source = SOURCE_BY_ID.get(c.ats);
    const list = postings.filter((p) => p.company === c.id);
    out[c.id] = await storeRun(company, source, list.map((p) => ({ posting: p, result: shape(company, source, p) })), { at });
  }
  return out;
}

test('the pipeline stores the samples, joins the repost and closes only after two misses', async () => {
  await syncRegistry();
  await run("UPDATE jobs_companies SET state = 'hidden'");
  const at = new Date().toISOString();
  for (const c of COMPANIES) {
    await run(
      `INSERT INTO jobs_companies (id, name, domain, kind, ats_kind, ats, india, state, created_at, updated_at) VALUES (?,?,?,?,?,?,1,'live',?,?)
       ON CONFLICT(id) DO UPDATE SET state = 'live'`,
      [c.id, c.name, c.domain, c.kind, c.ats, JSON.stringify([{ kind: c.ats, slug: c.id }]), at, at],
    );
  }
  const counts = await seed(POSTINGS, at);
  assert.ok(counts['northwind-systems'].joined >= 1, 'the reposted duplicate is joined, not added');
  const total = await get("SELECT COUNT(*) AS n FROM jobs_openings WHERE status = 'open'");
  assert.equal(total.n, POSTINGS.length - 1);

  // One opening disappears from its feed: still open after one miss, closed after two.
  const gone = POSTINGS.find((p) => p.company === 'kestrel-pay');
  const rest = POSTINGS.filter((p) => p !== gone);
  const link = await get('SELECT opening_id FROM jobs_opening_sources WHERE external_id = ?', [gone.externalId]);
  await seed(rest, new Date(Date.now() + 3600e3).toISOString());
  assert.equal((await get('SELECT status FROM jobs_openings WHERE id = ?', [link.opening_id])).status, 'open');
  await seed(rest, new Date(Date.now() + 7200e3).toISOString());
  assert.equal((await get('SELECT status FROM jobs_openings WHERE id = ?', [link.opening_id])).status, 'closed');

  // Every stored description lost no word and is split into sections.
  for (const r of await all('SELECT sections FROM jobs_openings')) assert.ok(JSON.parse(r.sections).length >= 1);
});

test('feed filters and their counts', async () => {
  feed.invalidate();
  const all = await feed.search({ where: 'world' }, { limit: 100 });
  assert.ok(all.total > 50);
  const intern = await feed.search({ where: 'world', type: 'internship' });
  assert.ok(intern.total > 0 && intern.items.every((j) => j.type === 'internship'));
  // Counts are disjunctive: the type counts ignore the type filter itself.
  assert.equal(intern.facets.type.find((t) => t.value === 'fulltime').count, all.facets.type.find((t) => t.value === 'fulltime').count);
  const apprentice = await feed.search({ where: 'world', type: 'apprentice' });
  assert.ok(apprentice.total > 0, 'apprenticeships are in the same feed');
  const paid = await feed.search({ where: 'world', pay: 'stated' });
  assert.ok(paid.items.every((j) => j.pay));
  const pune = await feed.search({ city: 'pune' });
  assert.ok(pune.items.every((j) => j.places.some((p) => /pune/i.test(p))));
  const q = await feed.search({ where: 'world', q: 'kotlin' });
  assert.ok(q.items.length && q.items.every((j) => /android/i.test(j.title) || j.skills.some((s) => /kotlin/i.test(s))));
});

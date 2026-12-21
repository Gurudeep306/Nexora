// Jobs: the readings behind each listing's place, type, pay, level and years,
// and the job-system readers that bring in the big employers (2026-12-22).
// Offline: every answer is a small sample in the system's published format,
// for made-up companies.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-supply-'));
process.env.DB_PATH = path.join(tmp, 'test.db');
process.env.JOBS_LOGO_PREFETCH = '0';

// Stub the network before the readers take their references to it.
const net = require('../src/jobs/net');
const calls = [];
let answer = async () => { throw new Error('no sample'); };
net.getJson = async (url) => { calls.push(url); return { data: await answer(url) }; };
net.postJson = async (url, body) => { calls.push(url); return { data: await answer(url, body) }; };
net.getText = async (url) => { calls.push(url); return { text: await answer(url) }; };

const N = require('../src/jobs/normalize');
const ats = require('../src/jobs/sources/ats');
const careers = require('../src/jobs/sources/careers');
const importer = require('../src/jobs/importer');
const pipeline = require('../src/jobs/pipeline');
const E = require('../src/jobs/edit');
const U = require('../src/jobs/upkeep');
const { run, get, all } = require('../src/db');
const { ensureJobsSchema } = require('../src/jobs/schema');

const places = (x) => N.parsePlaces([x]).map((p) => p.city || p.country);

/* ── Places ─────────────────────────────────────────────────────────────── */

test('every city of a list is kept, however the employer joins them', () => {
  assert.deepEqual(places('Bangalore, Hyderabad, Pune'), ['Bengaluru', 'Hyderabad', 'Pune']);
  assert.deepEqual(places('Bangalore/Chennai/Hyderabad'), ['Bengaluru', 'Chennai', 'Hyderabad']);
  assert.deepEqual(places('London, UK & Bengaluru, India'), ['London', 'Bengaluru']);
  assert.deepEqual(places('Bengaluru, Karnataka, India'), ['Bengaluru'], 'one place stays one place');
  assert.deepEqual(places('IN-TN-CHENNAI-Home-Office'), ['Chennai']);
  assert.deepEqual(places('INDPune'), ['Pune']);
});

test('a place abroad with an Indian name is never shown as India', () => {
  for (const [x, country] of [['Hyderabad, Sindh, Pakistan', 'PK'], ['NCR, Philippines', 'PH'], ['Surat Thani, Thailand', 'TH'], ['Delhi, CA', 'US'], ['Madras, Oregon, United States', 'US'], ['Indianapolis, IN', 'US']]) {
    const list = N.parsePlaces([x]);
    assert.deepEqual(list.map((p) => [p.city, p.country]), [[null, country]], x);
  }
  assert.deepEqual(places('Delhi NCR'), ['Delhi']);
  assert.deepEqual(places('Salem, Tamil Nadu'), ['Salem']);
});

/* ── Type, level, pay, years ────────────────────────────────────────────── */

test('the kind of job is not read out of a product name', () => {
  assert.equal(N.jobType('Full-time', 'Smart Contract Engineer'), 'fulltime');
  assert.equal(N.jobType('', 'Contract Lifecycle Engineer'), null);
  assert.equal(N.jobType('FULL_TIME', 'Software Engineer, Internship Platform'), 'fulltime');
  assert.equal(N.jobType('', 'Java Developer (Contract)'), 'contract');
  assert.equal(N.jobType('', 'Internal Tools Engineer'), null);
});

test('levels follow the title words employers use', () => {
  const want = {
    'Software Engineer I': 'entry', 'Software Engineer II': 'mid', 'Software Engineer III': 'senior', SDE1: 'entry',
    'Graduate Engineer Trainee': 'entry', 'Product Manager Intern': 'internship', 'Software Engineer, Package Manager': null,
    'Software Engineer - Lead Generation': null, 'Vice President, Software Engineering': 'director', 'AVP - Java Developer': null,
  };
  for (const [t, l] of Object.entries(want)) assert.equal(N.level(t, null, null), l, t);
});

test("a company's own money and user counts are never shown as pay", () => {
  for (const t of ['We serve 10-20 lakh customers', '2-3 crore users a day', 'manage budgets of $100k - $500k', 'grown from $10M - $50M in revenue', 'learning stipend $500 - $1,000', '500 LPA']) assert.equal(N.pay(t), null, t);
  const p = (t) => { const x = N.pay(t); return [x.min, x.max, x.currency, x.period]; };
  assert.deepEqual(p('CTC: 6 LPA - 8 LPA'), [600000, 800000, 'INR', 'year']);
  assert.deepEqual(p('upto 10 LPA'), [null, 1000000, 'INR', 'year'], '"up to" is a top, not a start');
  assert.deepEqual(p('₹8L - ₹12L'), [800000, 1200000, 'INR', 'year']);
  assert.deepEqual(p('₹25,000 - ₹40,000 per month'), [25000, 40000, 'INR', 'month']);
  assert.deepEqual(p('We raised $20M-$30M. Pay range $100k - $150k'), [100000, 150000, 'USD', 'year']);
});

test('one exact figure has both ends; a floor or a top has only its own', () => {
  const p = (t) => { const x = N.pay(t); return [x.min, x.max, x.period]; };
  assert.deepEqual(p('Stipend: ₹50,000 per month'), [50000, 50000, 'month']);
  assert.deepEqual(p('CTC: 12 LPA'), [1200000, 1200000, 'year']);
  assert.deepEqual(p('Salary from 8 LPA'), [800000, null, 'year']);
  assert.deepEqual(p('CTC: 12+ LPA'), [1200000, null, 'year']);
  assert.deepEqual(p('CTC 8 LPA onwards'), [800000, null, 'year']);
  assert.deepEqual(p('Stipend: from ₹20,000 per month'), [20000, null, 'month']);
  assert.deepEqual(p('Stipend: up to ₹50,000 per month'), [null, 50000, 'month']);
  assert.deepEqual(p('CTC: 6 LPA - 8 LPA'), [600000, 800000, 'year']);
});

test('ages, contract lengths and "no freshers" are not experience', () => {
  for (const t of ['You must be at least 18 years old and working', '1-year contract', 'over the next 5 years working', 'freshers need not apply']) assert.equal(N.experience(t), null, t);
  const y = (t) => { const x = N.experience(t); return [x.min, x.max]; };
  assert.deepEqual(y('5 (five) years of experience'), [5, null]);
  assert.deepEqual(y('3–5 years’ experience'), [3, 5]);
  assert.deepEqual(y('Experience Level: Fresher'), [0, 1]);
  assert.deepEqual(y('No freshers please, 3 yrs exp'), [3, null]);
});

/* ── Workday ────────────────────────────────────────────────────────────── */

test('Workday: the requisition number tells jobs apart, one job once, on either address', async () => {
  answer = async (url, body) => {
    if (body.limit === 1) return { total: 2, facets: [{ facetParameter: 'locationHierarchy1', values: [{ descriptor: 'India', id: 'in9' }] }] };
    assert.deepEqual(body.appliedFacets, { locationHierarchy1: ['in9'] });
    return {
      total: 3,
      jobPostings: [
        // This site lists the place first: two jobs share it.
        { title: 'Software Engineer', externalPath: '/job/Pune/Software-Engineer_R-100', locationsText: 'Pune', bulletFields: ['Pune', 'R-100'], remoteType: 'Hybrid' },
        { title: 'Data Engineer', externalPath: '/job/Pune/Data-Engineer_R-101-1', locationsText: 'Pune', bulletFields: ['Pune', 'R-101'] },
        { title: 'Software Engineer', externalPath: '/job/Chennai/Software-Engineer_R-100', locationsText: 'Chennai', bulletFields: ['Chennai', 'R-100'] },
      ],
    };
  };
  const { postings } = await ats.workday.list({ ats: { kind: 'workday', host: 'wd5.myworkdaysite.com', tenant: 'kestrel', site: 'Careers' } });
  assert.deepEqual(postings.map((p) => p.externalId), ['R-100', 'R-101']);
  assert.equal(postings[0].url, 'https://wd5.myworkdaysite.com/recruiting/kestrel/Careers/job/Pune/Software-Engineer_R-100');
  assert.equal(postings[0].workplace, 'hybrid');
  assert.deepEqual(postings[0].countryCodes, ['IN']);
  assert.ok(calls.some((u) => u === 'https://wd5.myworkdaysite.com/wday/cxs/kestrel/Careers/jobs'));
});

/* ── Oracle ─────────────────────────────────────────────────────────────── */

test('Oracle careers site: India by its own places, then the full description', async () => {
  calls.length = 0;
  answer = async (url) => {
    if (/robots\.txt/.test(url)) return 'User-agent: *\nDisallow: /private';
    if (/\/sites\/jobsearch\/jobs$/.test(url)) return '<script>var CX_CONFIG = { app: { siteNumber: "CX_45001" } }</script>';
    if (/limit=1,/.test(url)) return { items: [{ TotalJobsCount: 900, requisitionList: [], locationsFacet: [{ Id: 300000000106947, Name: 'United States' }, { Id: 300000000106764, Name: 'India' }] }] };
    if (/recruitingCEJobRequisitions\?/.test(url)) {
      assert.match(url, /siteNumber=CX_45001/);
      assert.match(url, /selectedLocationsFacet=300000000106764/);
      return { items: [{ TotalJobsCount: 1, requisitionList: [{ Id: '210001', Title: 'Software Engineer II', PostedDate: '2026-12-10', PrimaryLocation: 'Bengaluru, Karnataka, India', PrimaryLocationCountry: 'IN', WorkplaceTypeCode: 'ORA_HYBRID', secondaryLocations: [{ Name: 'Hyderabad, Telangana, India', CountryCode: 'IN' }] }] }] };
    }
    if (/recruitingCEJobRequisitionDetails/.test(url)) {
      assert.match(url, /Id=%22210001%22,siteNumber=CX_45001/);
      return { items: [{ Id: '210001', Title: 'Software Engineer II', JobSchedule: 'Full time', ExternalDescriptionStr: '<p>Build payment systems in Java.</p>', ExternalQualificationsStr: '<ul><li>3+ years of experience</li></ul>', ExternalPostedEndDate: '2027-01-31T00:00:00+00:00' }] };
    }
    throw new Error(`no sample for ${url}`);
  };
  const c = { name: 'Kestrel Bank', ats: { kind: 'oracle', host: 'kestrel.fa.oraclecloud.com', site: 'jobsearch' } };
  const { postings } = await careers.oracle.list(c);
  assert.equal(postings.length, 1);
  const p = await careers.oracle.detail(c, postings[0]);
  assert.equal(p.url, 'https://kestrel.fa.oraclecloud.com/hcmUI/CandidateExperience/en/sites/jobsearch/job/210001');
  assert.deepEqual(p.locations, ['Bengaluru, Karnataka, India', 'Hyderabad, Telangana, India']);
  assert.equal(p.workplace, 'hybrid');
  assert.equal(p.typeText, 'Full time');
  assert.equal(p.closesAt, '2027-01-31T00:00:00.000Z');
  assert.match(p.descriptionHtml, /Build payment systems in Java[\s\S]*<h3>Qualifications<\/h3><ul><li>3\+ years/);
});

test('Oracle careers site: a site whose robots.txt says no is not read', async () => {
  answer = async (url) => {
    if (/robots\.txt/.test(url)) return 'User-agent: *\nDisallow: /';
    throw new Error('read against robots.txt');
  };
  await assert.rejects(careers.oracle.list({ name: 'X', ats: { kind: 'oracle', host: 'closed.fa.oraclecloud.com', site: 'CX_1' } }), /robots\.txt/);
});

test('Import links knows Oracle and myworkdaysite addresses', () => {
  assert.deepEqual(importer.classify('https://kestrel.fa.us2.oraclecloud.com/hcmUI/CandidateExperience/en/sites/CX_1/job/7001'), { kind: 'oracle', host: 'kestrel.fa.us2.oraclecloud.com', site: 'CX_1', job: '7001' });
  assert.deepEqual(importer.classify('https://wd5.myworkdaysite.com/en-US/recruiting/kestrel/Careers/job/Pune/SE_R1'), { kind: 'workday', host: 'wd5.myworkdaysite.com', tenant: 'kestrel', site: 'Careers', job: 'SE_R1' });
});

/* ── The registry ───────────────────────────────────────────────────────── */

test('every company has a feed the fetcher can read, and no board is listed twice', () => {
  const { SOURCE_BY_ID } = require('../src/jobs/run');
  const list = JSON.parse(fs.readFileSync(path.join(__dirname, '../content/jobs/companies.json'), 'utf8')).companies;
  const seen = new Map();
  for (const c of list) {
    const kinds = new Set();
    for (const a of c.ats || []) {
      assert.ok(SOURCE_BY_ID.get(a.kind)?.reader, `${c.name}: ${a.kind}`);
      if (a.kind === 'workday') assert.ok(a.host && a.tenant && a.site, c.name);
      if (a.kind === 'oracle') assert.ok(a.host && a.site, c.name);
      if (!['workday', 'oracle'].includes(a.kind) && !a.slug) continue;
      const key = [a.kind, a.host, a.slug || a.tenant, a.site, a.search].join('|').toLowerCase();
      assert.ok(!seen.has(key), `${c.name} and ${seen.get(key)} share ${key}`);
      seen.set(key, c.name);
      // storeRun closes what one feed of a source no longer lists: two feeds of one kind would close each other's.
      if (c.verify) assert.ok(!kinds.has(a.kind), `${c.name} has two ${a.kind} feeds`);
      kinds.add(a.kind);
    }
  }
});

/* ── Better readers never look like a change by the company ─────────────── */

const COMPANY = { id: 'kestrel', name: 'Kestrel', domain: 'kestrel.example', state: 'live' };
const SOURCE = { id: 'workday', kind: 'workday', tier: 2, label: 'Workday careers site' };
const BODY = '<p>Build the payments platform in Go and PostgreSQL. You will design APIs, own services in production and review code with a small team, using Kubernetes and Kafka every day, and write design notes for the wider group.</p>';
const posting = (id, over = {}) => ({
  externalId: id, reqId: id, title: 'Backend Engineer', descriptionHtml: BODY, locations: ['Bengaluru, India'],
  url: `https://kestrel.wd1.myworkdayjobs.com/Careers/job/${id}`, applyUrl: `https://kestrel.wd1.myworkdayjobs.com/Careers/job/${id}/apply`,
  postedAt: new Date(Date.now() - 2 * 86400e3).toISOString(), ...over,
});
const store = (list) => pipeline.storeRun(COMPANY, SOURCE, list.map((p) => ({ posting: p, result: pipeline.shape(COMPANY, SOURCE, p) })), {});
const row = (ext) => get('SELECT o.* FROM jobs_openings o JOIN jobs_opening_sources s ON s.opening_id = o.id WHERE s.external_id = ?', [ext]);
const versions = async (id) => (await all('SELECT opening_id FROM jobs_opening_versions WHERE opening_id = ?', [id])).length;

test.before(async () => {
  await ensureJobsSchema();
  await U.ensureTables();
  await E.ensureTable();
  await run("INSERT INTO jobs_companies (id, name, domain, state) VALUES ('kestrel', 'Kestrel', 'kestrel.example', 'live')");
  await run("INSERT OR IGNORE INTO jobs_sources (id, kind, tier, label, enabled) VALUES ('workday','workday',2,'Workday careers site',1)");
});

test('a posting read again by a better reader is corrected quietly; a real change is marked', async () => {
  await store([posting('Q1')]);
  const first = await row('Q1');
  const before = await versions(first.id);
  // As an older reader left it: a wrong level and place, and no src_hash yet.
  await run("UPDATE jobs_openings SET level = 'lead', city_keys = ',pune,', content_hash = 'old', src_hash = NULL, reader_v = NULL WHERE id = ?", [first.id]);
  await store([posting('Q1')]);
  const fixed = await row('Q1');
  assert.equal(fixed.level, first.level);
  assert.equal(fixed.city_keys, first.city_keys);
  assert.equal(fixed.reader_v, pipeline.READER_VERSION);
  assert.equal(await versions(first.id), before, 'students are not told the company updated it');
  await store([posting('Q1', { locations: ['Pune, India'] })]);
  assert.equal(await versions(first.id), before + 1, 'the company moved it: marked');
});

test('one title opened many times under its own requisition numbers is not flagged', async () => {
  const cities = ['Pune', 'Chennai', 'Hyderabad', 'Mumbai', 'Delhi', 'Kolkata', 'Jaipur', 'Kochi', 'Indore', 'Nagpur', 'Surat', 'Lucknow', 'Mysuru'];
  await store(cities.map((c, i) => posting(`M${i}`, { title: 'Application Developer', locations: [`${c}, India`] })));
  await U.scanFlags();
  assert.equal((await U.listFlagged()).filter((x) => x.flags.some((f) => f.id === 'repeat')).length, 0);
});

test('pay stored by an older reader is corrected from the opening\'s own words', async () => {
  await store([posting('F1', { title: 'Android Engineer', descriptionHtml: `${BODY}<p>Stipend: ₹50,000 per month</p>` })]);
  const { id } = await row('F1');
  await run('UPDATE jobs_openings SET pay_max = NULL, pay_inr_max = NULL, reader_v = NULL WHERE id = ?', [id]);
  const { rereadFacts } = require('../src/jobs/repair');
  assert.equal((await rereadFacts()).done, true);
  const r = await row('F1');
  assert.deepEqual([r.pay_min, r.pay_max, r.pay_inr_max], [50000, 50000, 600000]);
});

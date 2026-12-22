// Jobs: every opening is named by its job family, and only technical roles
// are kept (owner, 2026-12-21; src/jobs/families.js,
// docs/jobs/research/fetching.md §2 and §5). The titles below
// are real ones from companies' own job boards (2026-12-21); the rules were
// checked against 6,763 such titles, 4.9% of which no rule placed ("Other").
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-families-'));
process.env.DB_PATH = path.join(tmp, 'test.db');

const { familyOf, FAMILIES, FAMILY_LABELS, TECH_FAMILIES, backfillFamilies } = require('../src/jobs/families');
const { shape } = require('../src/jobs/pipeline');
const { run, get } = require('../src/db');
const { ensureJobsSchema } = require('../src/jobs/schema');

const CASES = [
  ['Software Engineer, Finance Platform', 'software'], ['Software Sales Executive', 'sales'], ['Marketing Data Analyst', 'data'],
  ['Senior Data Analyst - Finance', 'data'], ['Sales Engineer', 'sales'], ['Customer Success Engineer', 'support'],
  ['Product Designer', 'design'], ['Product Marketing Manager', 'marketing'], ['Engineering Manager, Product', 'software'],
  ['Technical Program Manager', 'program'], ['HR Business Partner', 'hr'], ['Finance Business Partner', 'finance'],
  ['Senior Accountant', 'finance'], ['Machine Operator', 'field'], ['Delivery Associate', 'field'], ['Growth Manager II', 'marketing'],
  ['Strategic Account Manager', 'sales'], ['Lead - Warehouse', 'operations'], ['Partner Success Manager', 'support'],
  ['Site Reliability Engineer', 'it'], ['Data Scientist', 'data'], ['Mechanical Design Engineer', 'core'], ['VLSI Design Engineer', 'hardware'],
  ['Android Developer', 'software'], ['Talent Acquisition Specialist', 'hr'], ['Legal Counsel', 'legal'], ['Executive Assistant to CEO', 'admin'],
  ['Staff Nurse', 'health'], ['Mathematics Teacher', 'education'], ['Content Writer', 'content'], ['Business Analyst', 'consulting'],
  ['Supply Chain Manager', 'operations'], ['Security Engineer', 'it'], ['Research Scientist, LLMs', 'data'], ['Chemist', 'research'],
  ['Forward Deployed Engineer', 'software'], ['Member of Technical Staff', 'software'], ['Solutions Architect', 'it'],
  ['IT Support Specialist', 'it'], ['UX Researcher', 'design'], ['Store Manager', 'field'], ['Graduate Trainee', 'other'],
  ['Firmware Engineer', 'software'], ['QA Automation Engineer', 'software'], ['Account Executive, Mid-Market', 'sales'],
  ['Developer Advocate', 'marketing'], ['Payroll Specialist', 'hr'], ['Tax Manager', 'finance'], ['Cloud Engineer', 'it'],
  ['Senior Product Manager', 'product'], ['Civil Site Engineer', 'core'], ['Chief of Staff', 'consulting'], ['Office Manager', 'admin'],
  ['Senior Database Reliability Engineer (DBRE)', 'it'], ['Senior Software Engineer Tooling & Observability (R5717)', 'software'],
  ['Senior Machine Learning Operations Engineer', 'data'], ['Principal Engineer, AI Platform', 'data'], ['Market Researcher', 'marketing'],
  ['Security Administrator', 'it'], ['Talent Coordinator', 'hr'], ['Customer Support Engineer', 'support'], ['Sr. Pre-Sales Engineer', 'sales'],
  ['Renewals Analyst', 'sales'], ['ETF Trader', 'finance'], ['Global Head of Sanctions', 'legal'], ['Senior Electrical Engineer', 'core'],
];

test('real titles land in the right family', () => {
  for (const [title, want] of CASES) assert.equal(familyOf({ title, department: '', text: '' }).family, want, title);
});

test('the department decides when the title says nothing clear', () => {
  assert.equal(familyOf({ title: 'Associate', department: 'Marketing' }).family, 'marketing');
  assert.equal(familyOf({ title: 'Associate', department: '' }).family, 'other');
});

test('every family has a label, the tech families are the four engineering-of-computers ones, and each answer says why', () => {
  assert.equal(new Set(FAMILIES.map((f) => f[0])).size, FAMILIES.length);
  for (const [id] of FAMILIES) assert.ok(FAMILY_LABELS[id], id);
  assert.deepEqual([...TECH_FAMILIES].sort(), ['data', 'hardware', 'it', 'software']);
  const r = familyOf({ title: 'Backend Engineer', department: '' });
  assert.equal(r.tech, true);
  assert.equal(r.field, 'backend');
  assert.match(r.reason, /software/);
  assert.equal(familyOf({ title: 'HR Executive', department: '' }).field, null, 'no CSE field outside tech');
});

const COMPANY = { id: 'acme', name: 'Acme', domain: 'acme.example', state: 'live' };
const SOURCE = { id: 'greenhouse', kind: 'greenhouse', tier: 1, label: 'Greenhouse' };
const posting = (title, over = {}) => ({
  externalId: title,
  title,
  descriptionHtml: '<p>Join our team in Bengaluru. You will work with partners across India and grow the business with us every day.</p>',
  locations: ['Bengaluru, India'],
  url: 'https://boards.greenhouse.io/acme/jobs/1',
  applyUrl: 'https://boards.greenhouse.io/acme/jobs/1',
  postedAt: '2026-12-18T00:00:00Z',
  ...over,
});

test('the pipeline keeps technical roles with their family and drops the rest', () => {
  const at = Date.parse('2026-12-20T00:00:00Z');
  for (const [title, family] of [['Backend Engineer', 'software'], ['Data Scientist', 'data'], ['Site Reliability Engineer', 'it'], ['VLSI Design Engineer', 'hardware']]) {
    const r = shape(COMPANY, SOURCE, posting(title), at);
    assert.ok(!r.drop, title);
    assert.equal(r.opening.family, family, title);
    assert.equal(r.opening.tech, 1, title);
    assert.match(r.opening.search_text, new RegExp(FAMILY_LABELS[family].toLowerCase().split(' ')[0]));
  }
  for (const title of ['Key Account Manager', 'Senior Accountant', 'Delivery Associate', 'HR Executive']) {
    const r = shape(COMPANY, SOURCE, posting(title), at);
    assert.equal(r.drop, true, title);
    assert.match(r.reason, /not a technical role/, title);
  }
});

test('a title that is surely not technical gets no detail request', () => {
  const { quickCheck } = require('../src/jobs/pipeline');
  assert.deepEqual(quickCheck({ title: 'Key Account Manager' }), { keep: false, sure: true, family: 'sales' });
  assert.equal(quickCheck({ title: 'Backend Engineer' }).keep, true);
  assert.equal(quickCheck({ title: 'Associate' }).sure, false, 'unclear titles are read in full');
});

test('openings stored before families existed get one', async () => {
  await ensureJobsSchema();
  await run("INSERT INTO jobs_openings (company_id, title, title_key, places, review_state, status, first_seen, last_seen, last_checked, source_id, tier) VALUES ('acme', 'Payroll Specialist', 'payroll specialist', '[]', 'none', 'open', '2026-12-20', '2026-12-20', '2026-12-20', 'greenhouse', 1)");
  assert.equal(await backfillFamilies(), 1);
  const row = await get("SELECT family, tech FROM jobs_openings WHERE title = 'Payroll Specialist'");
  assert.equal(row.family, 'hr');
  assert.equal(row.tech, 0);
  assert.equal(await backfillFamilies(), 0);
});

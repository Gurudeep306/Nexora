// The GATE study plan (PUT/GET /api/gate/me/plan, 04 §3.0.2, §3.0.3, §3.10):
// the paper (CSE, DA or both), the sitting (CS1…DA2 or other), a past exam
// date refused, per-block done and movedTo, and fields the old planner does
// not send kept as saved. Also the official dates in
// client/src/gate/examSchedule.ts.
const { freePort } = require('./helpers/free-port');
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { parsePlan } = require('../src/routes/gate-me');

const schedule = () => import(pathToFileURL(path.join(__dirname, '..', 'client', 'src', 'gate', 'examSchedule.ts')).href);

const NOW = Date.parse('2026-12-17T06:00:00Z');
const base0 = { hoursPerDay: 3, priorities: { os: 3 }, days: [1, 2, 3] };

test('parsePlan: exam and sitting', () => {
  const { plan } = parsePlan({ ...base0, examDate: '2027-02-06', exam: 'CSE', examSession: 'CS1' }, null, NOW);
  assert.deepEqual(plan, { ...base0, examDate: '2027-02-06', exam: 'CSE', examSession: 'CS1' });
  assert.equal(parsePlan({ ...base0, exam: 'BOTH', examSession: 'DA2' }, null, NOW).plan.examSession, 'DA2');
  assert.equal(parsePlan({ ...base0, exam: 'CSE', examSession: 'CS3' }, null, NOW).plan.examSession, 'CS3');
  assert.equal(parsePlan({ ...base0, examSession: 'other', examDate: '2027-03-01' }, null, NOW).plan.examSession, 'other');
  assert.match(parsePlan({ ...base0, exam: 'IT' }, null, NOW).error, /exam must be/);
  assert.match(parsePlan({ ...base0, examSession: 'CS9' }, null, NOW).error, /examSession/);
  assert.match(parsePlan({ ...base0, exam: 'DA', examSession: 'CS1' }, null, NOW).error, /not a DA sitting/);
});

test('parsePlan: a past exam date is refused, another future date accepted', () => {
  assert.match(parsePlan({ ...base0, examDate: '2026-12-16' }, null, NOW).error, /past/);
  // Today in India is still allowed.
  assert.equal(parsePlan({ ...base0, examDate: '2026-12-17' }, null, NOW).plan.examDate, '2026-12-17');
  // 23:00 UTC on the 16th is already the 17th in India.
  assert.match(parsePlan({ ...base0, examDate: '2026-12-16' }, null, Date.parse('2026-12-16T23:00:00Z')).error, /past/);
  assert.equal(parsePlan({ ...base0, examDate: '2027-05-01' }, null, NOW).plan.examDate, '2027-05-01');
  assert.match(parsePlan({ ...base0, examDate: '2027-02-30' }, null, NOW).error, /YYYY-MM-DD/);
  // After the exam the saved date can be saved again (ticks still save).
  const saved = { examDate: '2026-12-01' };
  assert.equal(parsePlan({ ...base0, examDate: '2026-12-01' }, saved, NOW).plan.examDate, '2026-12-01');
});

test('parsePlan: blocks keep done and movedTo', () => {
  const { plan } = parsePlan(
    {
      ...base0,
      blocks: {
        '2026-12-15:os:learn': { done: true },
        '2026-12-16:coa:learn': { movedTo: '2026-12-18' },
        '2026-12-17:dm:revise': { done: false, movedTo: '2026-12-17' }, // nothing left: dropped
      },
    },
    null,
    NOW,
  );
  assert.deepEqual(plan.blocks, { '2026-12-15:os:learn': { done: true }, '2026-12-16:coa:learn': { movedTo: '2026-12-18' } });
  assert.match(parsePlan({ ...base0, blocks: { 'os:learn': { done: true } } }, null, NOW).error, /Block ids/);
  assert.match(parsePlan({ ...base0, blocks: { '2026-12-15:os': { done: 'yes' } } }, null, NOW).error, /done/);
  assert.match(parsePlan({ ...base0, blocks: { '2026-12-15:os': { movedTo: 'soon' } } }, null, NOW).error, /movedTo/);
  const many = Object.fromEntries(Array.from({ length: 2001 }, (_, i) => [`2027-01-01:b${i}`, { done: true }]));
  assert.match(parsePlan({ ...base0, blocks: many }, null, NOW).error, /At most/);
});

test('parsePlan: fields left out keep their saved values; null clears them', () => {
  const saved = { exam: 'DA', examSession: 'DA1', blocks: { '2026-12-15:ml': { done: true } } };
  const kept = parsePlan({ ...base0 }, saved, NOW).plan;
  assert.equal(kept.exam, 'DA');
  assert.equal(kept.examSession, 'DA1');
  assert.deepEqual(kept.blocks, saved.blocks);
  const cleared = parsePlan({ ...base0, exam: null, examSession: null, blocks: null }, saved, NOW).plan;
  assert.equal(cleared.exam, undefined);
  assert.equal(cleared.examSession, undefined);
  assert.equal(cleared.blocks, undefined);
});

test('examSchedule: the official GATE 2027 sittings', async () => {
  const s = await schedule();
  assert.equal(s.EXAM_SCHEDULE_SOURCE, 'https://gate2027.iitm.ac.in/examination_schedule');
  assert.match(s.EXAM_SCHEDULE_CHECKED, /^\d{4}-\d{2}-\d{2}$/);
  const byId = Object.fromEntries(s.SESSIONS.map((x) => [x.id, x]));
  assert.deepEqual(Object.keys(byId).sort(), ['CS1', 'CS2', 'CS3', 'DA1', 'DA2']);
  assert.equal(byId.CS1.date, '2027-02-06');
  assert.equal(byId.CS1.shift, 'forenoon');
  assert.equal(byId.CS2.date, '2027-02-06');
  assert.equal(byId.CS2.shift, 'afternoon');
  assert.equal(byId.CS3.date, '2027-02-07');
  assert.equal(byId.DA1.date, '2027-02-14');
  assert.equal(byId.DA2.date, '2027-02-14');
  assert.equal(s.RESULTS_DATE, '2027-03-19');
  assert.equal(s.formatIndianDate('2027-02-06'), 'Sat 6 Feb 2027');
  assert.equal(s.formatIndianDate('2027-02-14', false), 'Sun 14 Feb');
  assert.equal(s.formatTime('09:30'), '9:30 am');
  assert.equal(s.formatTime('14:30'), '2:30 pm');
  assert.equal(s.sessionStartMs(byId.CS1), Date.parse('2027-02-06T04:00:00Z'));
  assert.equal(s.daysUntil('2027-02-06', NOW), 51);
  assert.equal(s.daysUntil('2026-12-17', Date.parse('2026-12-16T20:00:00Z')), 0, 'India is already on the 17th');
  assert.deepEqual(s.sessionsFor('DA').map((x) => x.id), ['DA1', 'DA2']);
  assert.equal(s.sessionsFor('BOTH').length, 5);
  // Every sitting falls in one of the official exam weekends.
  for (const x of s.SESSIONS) assert.ok(s.EXAM_WEEKS.some((w) => x.date >= w.start && x.date <= w.end), x.id);
});

/* ── The API ── */
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-plan-'));
let proc, base;
let serverLog = '';
const call = async (method, p, cookie, body) => {
  const r = await fetch(`${base}${p}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: r.status, body: await r.json().catch(() => ({})) };
};

test('PUT/GET /api/gate/me/plan saves the sitting and keeps it when the old planner saves', async (t) => {
  const port = await freePort();
  base = `http://127.0.0.1:${port}`;
  proc = spawn(process.execPath, ['src/server.js'], {
    cwd: path.join(__dirname, '..'),
    env: { ...process.env, PORT: String(port), NODE_ENV: 'test', DB_PATH: path.join(tmp, 'test.db'), DISABLE_PUPPETEER: '1', DISABLE_SCRAPER: '1' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  proc.stdout.on('data', (d) => { serverLog += d; });
  proc.stderr.on('data', (d) => { serverLog += d; });
  t.after(async () => {
    const done = new Promise((r) => proc.once('exit', r));
    proc.kill('SIGKILL');
    await done;
  });
  for (let i = 0; i < 160; i++) {
    try { if ((await fetch(`${base}/api/health`)).ok) break; } catch {}
    if (proc.exitCode !== null) throw new Error(serverLog);
    await new Promise((r) => setTimeout(r, 250));
  }
  const name = `pl${Date.now().toString(36)}`;
  const reg = await fetch(`${base}/api/user/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: name, email: `${name}@t.io`, password: 'secret123' }),
  });
  assert.equal(reg.status, 200);
  const cookie = reg.headers.get('set-cookie').split(';')[0];

  const ahead = new Date(Date.now() + 365 * 86400000).toISOString().slice(0, 10);
  const plan = { ...base0, examDate: ahead, exam: 'CSE', examSession: 'other', blocks: { [`${ahead}:os:learn`]: { done: true } } };
  const put = await call('PUT', '/api/gate/me/plan', cookie, plan);
  assert.equal(put.status, 200, JSON.stringify(put.body));
  assert.deepEqual(put.body.plan, plan);

  // The old planner saves without the new fields: they stay.
  const old = await call('PUT', '/api/gate/me/plan', cookie, { ...base0, examDate: ahead, hoursPerDay: 4 });
  assert.equal(old.status, 200);
  const got = await call('GET', '/api/gate/me/plan', cookie);
  assert.equal(got.body.plan.hoursPerDay, 4);
  assert.equal(got.body.plan.exam, 'CSE');
  assert.equal(got.body.plan.examSession, 'other');
  assert.deepEqual(got.body.plan.blocks, plan.blocks);

  const past = new Date(Date.now() - 3 * 86400000).toISOString().slice(0, 10);
  const refused = await call('PUT', '/api/gate/me/plan', cookie, { ...base0, examDate: past });
  assert.equal(refused.status, 400);
  assert.match(refused.body.error, /past/);
  assert.equal((await call('PUT', '/api/gate/me/plan', cookie, { ...base0, exam: 'DA', examSession: 'CS2' })).status, 400);
});

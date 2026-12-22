// Mocks by subject and topic (GATE → Tests → Build a mock): the marks add up,
// every filter keeps only what it says, our own mock questions stay out of the
// past papers, and every mock file in the repo has valid subject and topic tags.
const { freePort } = require('./helpers/free-port');
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-mocks-'));
const REPO_MOCKS = path.join(__dirname, '..', 'src', 'gate', 'mocks');
process.env.GATE_MOCKS_DIR = path.join(tmp, 'mocks');
fs.mkdirSync(process.env.GATE_MOCKS_DIR);

// A small mock: six OS scheduling questions, one with a figure.
const MOCK = 'pred-2027-101';
fs.writeFileSync(
  path.join(process.env.GATE_MOCKS_DIR, `${MOCK}.json`),
  JSON.stringify({
    paper: { id: MOCK, exam: 'CSE', year: 2027, title: 'Test mock', minutes: 180 },
    questions: Array.from({ length: 6 }, (_, i) => ({
      id: `${MOCK}-cs-${i + 1}`, paper: MOCK, exam: 'CSE', year: 2027, section: 'cs', number: String(i + 1), marks: i < 3 ? 1 : 2, type: 'MCQ',
      text: `Mock question ${i + 1}`, options: ['A', 'B', 'C', 'D'].map((l) => ({ l, t: l })), figures: i ? [] : [{ f: 'x.svg', alt: 'x' }],
      subject: 'os', topic: 'scheduling', tags: ['cpu-scheduling'], answer: 'B', level: i < 2 ? 1 : 4, basis: { why: 'x' },
    })),
    solutions: { [`${MOCK}-cs-1`]: { approach: 'Mock solution' } },
  }),
);
fs.writeFileSync(path.join(process.env.GATE_MOCKS_DIR, 'broken.json'), '{ not json');

const { loadGateBank, getGateSolution } = require('../src/routes/gate');
const { parseTestConfig, pickQuestions, matchingPool, filterCounts } = require('../src/routes/gate-me');
const { questionMarks } = require('../src/gate/grade');
const rules = () => import(pathToFileURL(path.join(__dirname, '..', 'client/src/gate/ink/builderRules.ts')).href);

const bank = loadGateBank();
const none = new Map();
const cfg = (c) => {
  const { config, error } = parseTestConfig({ exam: 'CSE', durationMin: 45, ...c });
  assert.equal(error, undefined);
  return config;
};
const picked = (c, qstate = none, shares = none) => pickQuestions(cfg(c), qstate, none, shares);
const pool = (c, qstate = none, shares = none) => matchingPool(cfg({ count: 10, ...c }), qstate, none, shares);
const total = (qs) => qs.reduce((a, q) => a + questionMarks(q), 0);

test('a mock is worth exactly the marks asked for', () => {
  for (const marks of [5, 10, 17, 25, 50, 99, 100]) {
    for (const scope of [{ subjects: ['os'] }, { subjects: ['db', 'cn'] }, {}]) {
      const qs = picked({ ...scope, marks });
      assert.equal(total(qs), marks, `${marks} marks of ${JSON.stringify(scope)}`);
      assert.equal(new Set(qs.map((q) => q.id)).size, qs.length, 'no question twice');
      assert.ok(qs.some((q) => questionMarks(q) === 1) && qs.some((q) => questionMarks(q) === 2), 'both kinds, as in a paper');
    }
  }
  // Two-mark questions only: an even total is met, an odd one is one short.
  assert.equal(total(picked({ subjects: ['os'], marksEach: 2, marks: 20 })), 20);
  assert.equal(total(picked({ subjects: ['os'], marksEach: 2, marks: 21 })), 20);
  // Never more than there is.
  const all = pool({ topics: ['os/scheduling'], bank: 'mock', marks: 50 });
  assert.equal(total(picked({ topics: ['os/scheduling'], bank: 'mock', marks: 50 })), total(all));
});

test('a whole paper has 10 aptitude and 55 subject questions, and nothing retired', () => {
  for (const size of [{ marks: 100 }, { count: 65 }]) {
    const qs = picked(size);
    assert.equal(qs.length, 65);
    assert.equal(total(qs), 100);
    assert.equal(qs.filter((q) => q.section === 'ga').length, 10);
    assert.ok(qs.every((q) => q.subject !== 'legacy'));
    assert.ok(qs.slice(0, 10).every((q) => q.section === 'ga'), 'aptitude first');
  }
});

test('subjects are whole, or narrowed to their chosen topics', () => {
  const keys = (qs) => [...new Set(qs.map((q) => `${q.subject}/${q.topic}`))];
  assert.deepEqual([...new Set(pool({ subjects: ['os'] }).map((q) => q.subject))], ['os']);
  assert.deepEqual(keys(pool({ topics: ['db/sql'] })), ['db/sql']);
  // All of OS and only SQL from DBMS.
  const mixed = pool({ subjects: ['os'], topics: ['db/sql'] });
  assert.equal(mixed.length, pool({ subjects: ['os'] }).length + pool({ topics: ['db/sql'] }).length);
  // DBMS chosen whole, then narrowed.
  assert.deepEqual(keys(pool({ subjects: ['db'], topics: ['db/sql'] })), ['db/sql']);
  // An older address with a bare topic id.
  assert.deepEqual(keys(pool({ subjects: ['db'], topics: ['sql'] })), ['db/sql']);
});

test('every filter keeps only what it says', () => {
  const os = pool({ subjects: ['os'] });
  assert.ok(pool({ subjects: ['os'], marksEach: 1 }).every((q) => questionMarks(q) === 1));
  const withFig = pool({ subjects: ['os'], figures: 'with' });
  const without = pool({ subjects: ['os'], figures: 'without' });
  assert.ok(withFig.length && withFig.every((q) => q.figures.length) && without.every((q) => !q.figures.length));
  assert.equal(withFig.length + without.length, os.length);
  const shares = new Map([[os[0].id, 0.1], [os[1].id, 0.5], [os[2].id, 0.9]]);
  for (const [band, i] of [['low', 0], ['mid', 1], ['high', 2]]) {
    assert.deepEqual(pool({ subjects: ['os'], right: band }, none, shares).map((q) => q.id), [os[i].id], 'unrated questions are left out');
  }
  const state = new Map([[os[3].id, { attempts: 0, correct: 0, saved: true }]]);
  assert.deepEqual(pool({ subjects: ['os'], source: 'saved' }, state).map((q) => q.id), [os[3].id]);
  for (const bad of [{ bank: 'x' }, { marksEach: 3 }, { figures: 'yes' }, { right: 'toString' }, { level: 'hard' }, { spread: 1 }, { marks: 'ten' }, { source: 'friends' }]) {
    assert.ok(parseTestConfig({ count: 10, durationMin: 20, ...bad }).error, JSON.stringify(bad));
  }
});

test('spread gives every chosen topic a similar share', () => {
  // Three topics with different numbers of questions.
  const qs = picked({ topics: ['db/sql', 'db/normalization', 'db/indexing'], marks: 30, spread: true });
  const by = {};
  for (const q of qs) by[q.topic] = (by[q.topic] || 0) + 1;
  assert.equal(Object.keys(by).length, 3);
  assert.ok(Math.max(...Object.values(by)) - Math.min(...Object.values(by)) <= 2, JSON.stringify(by));
});

test('mock questions are found by a mock, and never pass for past questions', () => {
  assert.equal(bank.mockQuestions.length, 6, 'a broken file is skipped');
  assert.ok(bank.questions.every((q) => !q.mock) && !bank.papers.some((p) => p.id === MOCK));
  assert.ok(pool({ subjects: ['os'] }).every((q) => !q.mock), 'past papers unless asked');
  assert.equal(pool({ subjects: ['os'], bank: 'mock' }).length, 6);
  assert.equal(pool({ subjects: ['os'], bank: 'both' }).length, pool({ subjects: ['os'] }).length + 6);
  assert.equal(pool({ subjects: ['os'], bank: 'both', level: 'harder' }).length, 4, 'a level is only on our own questions');
  // The years are about past papers.
  assert.equal(pool({ subjects: ['os'], bank: 'both', years: [2024] }).filter((q) => q.mock).length, 6);
  assert.deepEqual(getGateSolution(`${MOCK}-cs-1`), { format: 'v2', solution: { approach: 'Mock solution' } });
});

test('every mock file in the repo is tagged with a real subject and topic', () => {
  const known = bank.subjects.CSE;
  const ids = new Set(bank.questions.map((q) => q.id));
  for (const f of fs.readdirSync(REPO_MOCKS).filter((x) => x.endsWith('.json'))) {
    const { paper, questions, solutions } = JSON.parse(fs.readFileSync(path.join(REPO_MOCKS, f), 'utf8'));
    assert.equal(`${paper.id}.json`, f);
    for (const q of questions) {
      const at = `${f} ${q.id}`;
      assert.ok(q.id.startsWith(`${paper.id}-`) && !ids.has(q.id), `${at}: unique id`);
      ids.add(q.id);
      assert.ok(q.subject !== 'legacy' && known[q.subject]?.topics[q.topic], `${at}: ${q.subject}/${q.topic} is not a subject and topic`);
      assert.ok([1, 2].includes(q.marks) && ['MCQ', 'MSQ', 'NAT'].includes(q.type), `${at}: marks and type`);
      assert.ok(q.answer != null && q.answer !== '' && solutions[q.id], `${at}: answer and solution`);
    }
  }
});

test('builder rules: choosing, naming and timing', async () => {
  const r = await rules();
  const all = ['sql', 'er'];
  let s = { subjects: [], topics: [] };
  s = r.toggleTopic(s, 'db', 'sql', all);
  assert.deepEqual(s, { subjects: [], topics: ['db/sql'] });
  assert.equal(r.subjectTick(s, 'db'), 'some');
  s = r.toggleTopic(s, 'db', 'er', all);
  assert.deepEqual(s, { subjects: ['db'], topics: [] }, 'all topics are the whole subject');
  s = r.toggleTopic(s, 'db', 'sql', all);
  assert.deepEqual(s, { subjects: [], topics: ['db/sql'] }, 'from the whole subject, a tap takes only that topic');
  assert.deepEqual(r.toggleTopic(s, 'db', 'sql', all), { subjects: [], topics: [] }, 'the last one off leaves the subject out');
  s = r.toggleSubject(s, 'db');
  assert.deepEqual(s, { subjects: ['db'], topics: [] });
  assert.deepEqual(r.toggleSubject(s, 'db'), { subjects: [], topics: [] });

  const subjects = [
    { id: 'os', name: 'Operating Systems', topics: [{ id: 'sync', name: 'Synchronization (semaphores)' }] },
    { id: 'db', name: 'Databases', topics: [{ id: 'sql', name: 'SQL' }, { id: 'er', name: 'ER' }] },
  ];
  assert.equal(r.testTitle({ subjects: ['os'], topics: [] }, subjects), 'Operating Systems mock');
  assert.equal(r.testTitle({ subjects: [], topics: ['os/sync'] }, subjects), 'Synchronization mock');
  assert.equal(r.testTitle({ subjects: ['os'], topics: ['db/er'] }, subjects), 'Operating Systems and Databases mock');
  assert.equal(r.testTitle({ subjects: [], topics: [] }, subjects), 'Custom mock');
  assert.equal(r.marksPace(100), 180);
  assert.equal(r.marksPace(25), 45);
  assert.ok(r.matchesSearch('oper sync', 'Operating Systems', 'Synchronization'));

  assert.deepEqual(r.mixParts({ 'os/sync': 3, 'db/sql': 4, 'db/er': 2 }, subjects, 1), { parts: [{ id: 'db', name: 'Databases', marks: 6 }], more: 1 });
  assert.deepEqual(r.mixParts({ 'db/sql': 1, 'db/er': 2 }, subjects).parts.map((x) => x.name), ['ER', 'SQL'], 'one subject is shown by its topics');
  assert.deepEqual(r.subjectGroups([{ id: 'ga' }, { id: 'dm' }, { id: 'os' }]).map((g) => g.subjects), [['os'], ['dm'], ['ga']]);
});

test('the address keeps every filter, and names the ones that are on', async () => {
  const o = await import(pathToFileURL(path.join(__dirname, '..', 'client/src/gate/ink/builderOptions.ts')).href);
  const all = [1991, 2026];
  const read = (q) => o.readFilters(new URLSearchParams(q), all);
  assert.deepEqual(o.filtersOn(read(''), all), []);
  assert.deepEqual(o.filtersOn(read('from=x&types=ESSAY&years=2020,2010'), all), [], 'what it does not know is left out');
  const f = read('from=mistakes&bank=past&types=NAT&each=2&years=1980,2020&figures=with&right=low&level=harder');
  assert.deepEqual(f.years, [1991, 2020]);
  assert.deepEqual(o.filtersOn(f, all).map((x) => x.key).sort(), [...o.FILTER_KEYS].sort());
});

test('the number beside a choice is what choosing it leaves', () => {
  const state = new Map([['x', { attempts: 1, correct: 0 }], ...pool({ subjects: ['os'] }).slice(0, 5).map((q, i) => [q.id, { attempts: 1, correct: 0, outcome: 'wrong', saved: i < 2 }])]);
  const base = { subjects: ['os'], topics: ['db/sql'], bank: 'both', marksEach: 2, years: [2020, 2021, 2022, 2023, 2024], marks: 25 };
  const n = filterCounts(cfg(base), state, none);
  const leaves = (c) => pool({ ...base, ...c }, state).length;
  assert.equal(n.bank.past, leaves({ bank: 'past' }));
  assert.equal(n.bank.mock, leaves({ bank: 'mock' }));
  assert.equal(n.marksEach[1], leaves({ marksEach: 1 }));
  assert.equal(n.marksEach.any, leaves({ marksEach: undefined }));
  assert.equal(n.types.NAT, leaves({ types: ['NAT'] }));
  assert.equal(n.figures.with, leaves({ figures: 'with' }));
  assert.equal(n.level.harder, leaves({ level: 'harder' }));
  for (const s of ['unseen', 'mistakes', 'weak', 'saved']) assert.equal(n.source[s], leaves({ source: s }), s);
  assert.equal(n.topic['db/er'] || 0, leaves({ subjects: undefined, topics: ['db/er'] }));
  assert.equal(n.years[2010], leaves({ years: [2010], bank: 'past' }));
  // With nothing chosen, your own mistakes keep the ones no longer in the syllabus.
  const old = bank.questions.find((q) => q.subject === 'legacy' && q.answer != null && q.type !== 'DESC');
  const mine = new Map([[old.id, { attempts: 1, correct: 0, outcome: 'wrong' }]]);
  assert.equal(filterCounts(cfg({ count: 10 }), mine, none).source.mistakes, pool({ source: 'mistakes' }, mine).length);
});

test('over the API: live counts, a mock from chosen topics, and its result', async (t) => {
  const port = await freePort();
  const base = `http://127.0.0.1:${port}`;
  const proc = spawn(process.execPath, ['src/server.js'], {
    cwd: path.join(__dirname, '..'),
    env: { ...process.env, PORT: String(port), NODE_ENV: 'test', DB_PATH: path.join(tmp, 'test.db'), DISABLE_PUPPETEER: '1', DISABLE_SCRAPER: '1' },
    stdio: 'ignore',
  });
  t.after(async () => {
    const done = new Promise((r) => proc.once('exit', r));
    proc.kill('SIGKILL');
    await done;
  });
  for (let i = 0; i < 160; i++) {
    try { if ((await fetch(`${base}/api/health`)).ok) break; } catch {}
    assert.equal(proc.exitCode, null);
    await new Promise((r) => setTimeout(r, 250));
  }
  let cookie = '';
  const call = async (method, p, body) => {
    const r = await fetch(`${base}${p}`, { method, headers: { 'Content-Type': 'application/json', Cookie: cookie }, body: body && JSON.stringify(body) });
    if (!cookie) cookie = (r.headers.get('set-cookie') || '').split(';')[0];
    return { status: r.status, body: await r.json() };
  };
  await call('POST', '/api/user/register', { username: 'mockbuilder', email: 'mockbuilder@t.io', password: 'secret123' });

  const meta = (await call('GET', '/api/gate/meta')).body;
  assert.equal(meta.total, bank.questions.length, 'mocks are not counted as past questions');
  assert.equal(meta.counts.forTests.CSE['os/scheduling'], pool({ topics: ['os/scheduling'], bank: 'both' }).length);

  const ask = { exam: 'CSE', topics: ['os/scheduling'], bank: 'both', marksEach: 2, marks: 10 };
  const p = (await call('POST', '/api/gate/tests/preview', ask)).body;
  assert.equal(p.matching, pool({ topics: ['os/scheduling'], bank: 'both', marksEach: 2, marks: 10 }).length);
  assert.equal(p.byTopic['os/scheduling'], p.matching);
  assert.ok(p.bySubject.db > 0, 'other subjects are counted too');
  assert.deepEqual(p.picked, { questions: 5, marks: 10 });
  assert.equal(p.mockQuestions, 6);
  assert.equal(p.byFilter.marksEach[2], p.matching);
  assert.deepEqual(p.mix, { 'os/scheduling': 10 });

  const made = await call('POST', '/api/gate/tests', { ...ask, bank: 'mock', marksEach: undefined, marks: 9, durationMin: 15 });
  assert.equal(made.status, 200);
  const ids = made.body.test.questionIds;
  assert.equal(ids.length, 6);
  // The test page loads its questions by id, mock questions included.
  const qs = (await call('GET', `/api/gate/questions?ids=${ids.join(',')}`)).body.questions;
  assert.equal(qs.length, 6);
  assert.ok(qs.every((q) => q.mock === true));
  assert.equal((await call('GET', '/api/gate/questions?subject=os&topic=os/scheduling&q="Mock question"')).body.total, 0);
  const res = await call('POST', `/api/gate/tests/${made.body.test.id}/submit`, { responses: { [ids[0]]: 'B', [ids[1]]: 'A' }, timeMs: {} });
  assert.equal(res.body.result.maxScore, 9);
  assert.equal(res.body.result.correct, 1);
  const summary = (await call('GET', '/api/gate/me/summary')).body.summary;
  assert.equal(summary.totals.attempted, 2);
  assert.deepEqual(summary.byYear, [], 'a mock belongs to no exam year');
});

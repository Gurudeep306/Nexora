'use strict';
/*
  The Module 0 lab (content/engineering/00-whole-path/lab, hidden tests in
  src/engineering/labs/00-whole-path.js): a correct hops() scores 1, the
  starter scores 0, and each common mistake fails the test meant to catch it.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createJudge } = require('../src/engineering/judge');

const ROOT = path.join(__dirname, '..');
const CONTENT = path.join(ROOT, 'content', 'engineering');
const LABS = path.join(ROOT, 'src', 'engineering', 'labs');

const CORRECT = `export function hops(t) {
  const ms = (a, b) => Math.max(0, Math.round(b - a))
  const secure = t.secureConnectionStart > 0
  return {
    dns: ms(t.domainLookupStart, t.domainLookupEnd),
    tcp: ms(t.connectStart, secure ? t.secureConnectionStart : t.connectEnd),
    tls: secure ? ms(t.secureConnectionStart, t.connectEnd) : 0,
    wait: ms(t.requestStart, t.responseStart),
    download: ms(t.responseStart, t.responseEnd),
  }
}
`;
const MISTAKES = {
  'whole-milliseconds': CORRECT.replace('Math.max(0, Math.round(b - a))', 'Math.max(0, b - a)'),
  'fresh-https': CORRECT.replace('secure ? t.secureConnectionStart : t.connectEnd', 't.connectEnd'),
  'plain-http': CORRECT.replace('secure ? ms(t.secureConnectionStart, t.connectEnd) : 0', 'ms(t.secureConnectionStart, t.connectEnd)'),
};

function memoryStore() {
  const rows = [];
  return {
    async insert(r) {
      rows.push({ ...r });
      return rows.length;
    },
    async update(id, f) {
      Object.assign(rows[id - 1], f);
    },
    async latest(u, m) {
      const r = [...rows].reverse().find((x) => x.user === u && x.module === m);
      return r ? { state: r.state, score: r.score, report: r.report } : null;
    },
  };
}

async function judgeOf(src) {
  const judge = createJudge({ contentDir: CONTENT, labsDir: LABS, store: memoryStore(), log: () => {} });
  const s = await judge.submit('u', '00-whole-path', { 'timing.js': src });
  assert.equal(s.status, 202, JSON.stringify(s.body));
  await judge.idle();
  return (await judge.result('u', '00-whole-path')).body;
}

test('a correct hops() passes every hidden test in every variant', async () => {
  const r = await judgeOf(CORRECT);
  assert.equal(r.score, 1, JSON.stringify(r.report));
});

test('the starter passes nothing', async () => {
  const r = await judgeOf(fs.readFileSync(path.join(CONTENT, '00-whole-path', 'lab', 'starter', 'timing.js'), 'utf8'));
  assert.equal(r.score, 0);
});

for (const [testId, src] of Object.entries(MISTAKES)) {
  test(`a common mistake fails "${testId}"`, async () => {
    const r = await judgeOf(src);
    assert.equal(r.score, 0);
    assert.ok(r.report.failures.some((f) => f.test === testId), JSON.stringify(r.report.failures.map((f) => f.test)));
  });
}

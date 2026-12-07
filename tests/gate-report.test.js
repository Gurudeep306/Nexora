'use strict';
/*
  The GATE performance report's judgements (client/src/gate/insights/report.ts):
  strong / weak needs enough attempts, papers are found from question ids,
  and "where the next marks are" ranks by how often GATE asks a topic and how
  much of it is still being lost.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const load = () => import(pathToFileURL(path.join(__dirname, '..', 'client', 'src', 'gate', 'insights', 'report.ts')).href);

test('standing needs enough attempts before strong or weak', async () => {
  const r = await load();
  assert.equal(r.standingOf(undefined, 5), 'unstarted');
  assert.equal(r.standingOf({ attempted: 0, accuracy: 0 }, 5), 'unstarted');
  // The API's accuracy is a percentage; an exact count wins when given.
  assert.equal(r.standingOf({ attempted: 4, accuracy: 100 }, 5), 'early');
  assert.equal(r.standingOf({ attempted: 5, accuracy: 80 }, 5), 'strong');
  assert.equal(r.standingOf({ attempted: 4, correct: 3, accuracy: 75 }, 4), 'strong');
  assert.equal(r.standingOf({ attempted: 9, accuracy: 60 }, 5), 'steady');
  assert.equal(r.standingOf({ attempted: 9, accuracy: 50 }, 5), 'weak');
  // 33% right is weak, never "strong" (the 0..1 mix-up this guards against).
  assert.equal(r.standingOf({ attempted: 18, correct: 6, accuracy: 33.3 }, 5), 'weak');
  assert.equal(r.rightShare({ attempted: 18, correct: 6, accuracy: 33.3 }), 1 / 3);
  assert.equal(r.rightShare({ attempted: 10, accuracy: 70 }), 0.7);
});

test('reasons are plain sentences', async () => {
  const r = await load();
  const t = (ms) => `${Math.round(ms / 1000)} s`;
  assert.equal(r.reasonOf(undefined, 5, t), 'Not tried yet');
  assert.equal(r.reasonOf({ attempted: 2, correct: 2 }, 5, t), '2 tried: 3 more to tell');
  assert.equal(r.reasonOf({ attempted: 10, correct: 8 }, 5, t, 100000), '8 of 10 right, 100 s a question');
});

test('pace against GATE time (180 min for 65 questions)', async () => {
  const r = await load();
  assert.equal(r.GATE_PACE_MS, Math.round(10_800_000 / 65));
  assert.equal(r.paceOf(null), null);
  assert.equal(r.paceOf(60_000), 'fast');
  assert.equal(r.paceOf(r.GATE_PACE_MS), 'on-pace');
  assert.equal(r.paceOf(r.GATE_PACE_MS * 2), 'slow');
});

test('a question belongs to the longest paper id it starts with', async () => {
  const r = await load();
  const papers = ['cse-2023', 'cse-2026-1', 'cse-2026-2', 'it-2008'];
  assert.equal(r.paperOf('cse-2023-cs-17', papers), 'cse-2023');
  assert.equal(r.paperOf('cse-2026-1-ga-8', papers), 'cse-2026-1');
  assert.equal(r.paperOf('it-2008-54', papers), 'it-2008');
  assert.equal(r.paperOf('cse-1999-b-1', papers), null);
  const by = r.progressByPaper(
    {
      'cse-2023-cs-17': { attempts: 1, correct: 1, outcome: 'correct' },
      'cse-2023-cs-18': { attempts: 2, correct: 0, outcome: 'wrong' },
      'cse-2026-1-ga-8': { attempts: 0, correct: 0 },
    },
    papers,
  );
  assert.deepEqual(by.get('cse-2023'), { attempted: 2, correct: 1 });
  assert.equal(by.has('cse-2026-1'), false);
});

test('next marks: weight × what is still lost, and the most-asked untried topics', async () => {
  const r = await load();
  const counts = { 'os/scheduling': 40, 'os/memory': 60, 'dm/graphs': 80, 'ga/verbal': 20, os: 100, scheduling: 40 };
  const stats = [
    { subject: 'os', topic: 'scheduling', attempted: 5, accuracy: 40 },
    { subject: 'os', topic: 'memory', attempted: 6, accuracy: 50 },
    { subject: 'ga', topic: 'verbal', attempted: 4, accuracy: 90 },
  ];
  const { weak, unstarted } = r.nextMarks(counts, stats);
  // memory: 0.3 × 0.5 = 0.15 beats scheduling: 0.2 × 0.6 = 0.12; verbal is strong, so it is not listed.
  assert.deepEqual(weak.map((t) => t.topic), ['memory', 'scheduling']);
  assert.ok(Math.abs(weak[0].score - 0.15) < 1e-9);
  assert.deepEqual(unstarted.map((t) => `${t.subject}/${t.topic}`), ['dm/graphs']);
  assert.equal(unstarted[0].accuracy, null);
});

test('net marks per attempt and subject weight', async () => {
  const r = await load();
  assert.equal(r.netPerAttempt({ attempted: 0, marksGained: 0, marksLost: 0 }), null);
  assert.equal(r.netPerAttempt({ attempted: 4, marksGained: 6, marksLost: 2 }), 1);
  assert.equal(r.subjectWeight({ os: 30, dm: 70 }, 'os'), 0.3);
  assert.equal(r.subjectWeight({}, 'os'), 0);
});

// Analytics (docs/redesign/04-practice-gate.md §4.2): a sentence, four
// numbers, by topic, by difficulty band and 12 weekly bars — no XP, streak,
// consistency or "next level", and nothing invented.
const test = require('node:test');
const assert = require('node:assert/strict');
const { summarize, bandOf, weekOf, activeInLast } = require('../src/analytics/summary');

const TODAY = Date.parse('2026-12-17T10:00:00Z'); // a Thursday
const solve = (day, tags, rating, attempts = 1) => ({ solvedAt: `${day}T09:00:00Z`, tags: JSON.stringify(tags), rating, attempts });
const sub = (day, verdict, tags) => ({ at: `${day}T09:00:00Z`, verdict, tags: JSON.stringify(tags) });

test('an empty account says one sentence and draws nothing', () => {
  const s = summarize({}, { today: TODAY });
  assert.equal(s.empty, true);
  assert.equal(s.sentence, 'Analytics start after your first judged solve.');
  assert.deepEqual(s.byTopic, []);
  assert.deepEqual(s.byBand, []);
  assert.equal(s.numbers.accuracy, null, 'no 0% accuracy for nothing judged');
  assert.equal(s.weekly.length, 12);
  for (const k of ['totalXp', 'xp', 'streak', 'consistency', 'nextLevel', 'rating']) {
    assert.ok(!(k in s) && !(k in s.numbers), `no ${k}`);
  }
});

test('four numbers for the period, with the change against the period before', () => {
  const data = {
    solves: [
      solve('2026-12-16', ['arrays'], 900, 2),
      solve('2026-12-10', ['arrays', 'greedy'], 1300),
      solve('2026-12-01', ['arrays'], 1250, 3),
      solve('2026-11-10', ['graphs'], 1700), // previous 4 weeks
      solve('2025-06-01', ['dp'], 2500), // long ago
    ],
    submissions: [
      sub('2026-12-16', 'WA', ['arrays']),
      sub('2026-12-16', 'AC', ['arrays']),
      sub('2026-12-12', 'WA', ['graphs']),
      sub('2026-12-12', 'TLE', ['graphs']),
      sub('2026-12-13', 'WA', ['graphs']),
      sub('2026-12-10', 'AC', ['arrays', 'greedy']),
      sub('2026-10-01', 'WA', ['dp']), // outside 4 weeks
    ],
    activeDays: ['2026-12-16', '2026-12-13', '2026-12-12', '2026-12-10', '2026-12-01', '2026-11-10'],
  };
  const s = summarize(data, { period: '4w', today: TODAY });
  assert.equal(s.from, '2026-11-20');
  assert.equal(s.to, '2026-12-17');
  assert.deepEqual(s.numbers, { solved: 3, solvedChange: 2, accuracy: 33, judged: 6, activeDays: 5, periodDays: 28 });
  assert.equal(s.sentence, 'These 4 weeks: 3 solves, mostly arrays. Graphs problems are where you lose the most attempts.');
  const arrays = s.byTopic.find((t) => t.topic === 'arrays');
  assert.deepEqual(arrays, { topic: 'arrays', solved: 3, attemptsPerSolve: 2, accuracy: 67, lost: 1 });
  const graphs = s.byTopic.find((t) => t.topic === 'graphs');
  assert.deepEqual(graphs, { topic: 'graphs', solved: 0, attemptsPerSolve: null, accuracy: 0, lost: 3 });
  assert.deepEqual(s.byBand, [
    { band: '800–1199', solved: 1, attemptsPerSolve: 2 },
    { band: '1200–1599', solved: 2, attemptsPerSolve: 2 },
  ]);
  const all = summarize(data, { period: 'all', today: TODAY });
  assert.equal(all.numbers.solved, 5);
  assert.equal(all.numbers.solvedChange, null, 'no change for all time');
  assert.equal(all.from, '2025-06-01');
});

test('weekly solves: always the last 12 weeks, Mondays, oldest first', () => {
  const s = summarize({ solves: [solve('2026-12-14', ['x'], 0), solve('2026-12-17', ['x'], 0), solve('2026-09-01', ['x'], 0)] }, { today: TODAY });
  assert.equal(s.weekly.length, 12);
  assert.equal(s.weekly[11].week, '2026-12-14');
  assert.equal(s.weekly[11].solved, 2);
  assert.equal(s.weekly[0].week, '2026-09-28');
  assert.equal(s.weekly.reduce((n, w) => n + w.solved, 0), 2);
});

test('bands, weeks and the last-7-days line', () => {
  assert.equal(bandOf(0), 'Unrated');
  assert.equal(bandOf(null), 'Unrated');
  assert.equal(bandOf(500), 'Below 800');
  assert.equal(bandOf(800), '800–1199');
  assert.equal(bandOf(1199), '800–1199');
  assert.equal(bandOf(1200), '1200–1599');
  assert.equal(bandOf(3500), '2400+');
  assert.equal(weekOf('2026-12-13'), '2026-12-07'); // a Sunday belongs to the week before
  assert.equal(weekOf('2026-12-14'), '2026-12-14');
  assert.deepEqual(activeInLast(['2026-12-17', '2026-12-11', '2026-12-10', '2026-12-17'], 7, TODAY), { active: 2, of: 7 });
});

test('a quiet period with old work is not "empty", and says so plainly', () => {
  const s = summarize({ solves: [solve('2025-01-01', ['dp'], 1500)] }, { period: '4w', today: TODAY });
  assert.equal(s.empty, false);
  assert.equal(s.sentence, 'These 4 weeks: no solves yet.');
  const one = summarize({ solves: [solve('2026-12-16', ['dp'], 1500)] }, { period: 'year', today: TODAY });
  assert.equal(one.sentence, 'This year: 1 solve.', 'no "mostly" from a single solve');
  assert.equal(summarize({}, { period: 'nonsense', today: TODAY }).period, '4w');
});

test('where attempts go, languages and the hour of accepted runs (India time), from the period only', () => {
  const run = (at, verdict, language) => ({ at, verdict, language, tags: '[]' })
  const s = summarize(
    {
      submissions: [
        run('2026-12-16T03:40:00Z', 'AC', 'cpp'), // 09:10 IST
        run('2026-12-16 15:00:00', 'AC', 'Python'), // 20:30 IST (no zone: UTC)
        run('2026-12-15T15:10:00Z', 'WA', 'cpp'),
        run('2026-12-14T15:10:00Z', 'TLE', 'cpp'),
        run('2026-12-14T15:10:00Z', 'PENDING', 'java'),
        run('2026-10-01T10:00:00Z', 'AC', 'go'), // outside 4 weeks
      ],
    },
    { period: '4w', today: TODAY },
  )
  assert.deepEqual(s.byVerdict, [
    { verdict: 'AC', count: 2 },
    { verdict: 'WA', count: 1 },
    { verdict: 'TLE', count: 1 },
    { verdict: 'other', count: 1 },
  ])
  assert.deepEqual(s.byLanguage, [
    { language: 'cpp', runs: 3, accepted: 1 },
    { language: 'java', runs: 1, accepted: 0 },
    { language: 'python', runs: 1, accepted: 1 },
  ])
  assert.equal(s.byHour.length, 24)
  assert.equal(s.byHour[9].accepted, 1)
  assert.equal(s.byHour[20].accepted, 1)
  assert.equal(s.byHour.reduce((n, h) => n + h.accepted, 0), 2)
})

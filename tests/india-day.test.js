// The site's day is India's (src/day.js): midnight to midnight IST, so work
// done after midnight there counts for the new day, not the one before.
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { DatabaseSync } = require('node:sqlite')
const { IST_SQL, dayOf, addDays, dayStart, mondayOf, hourOf } = require('../src/day')

const HALF_PAST_MIDNIGHT = '2026-12-21T19:00:00.000Z' // 00:30 on Tuesday 22 December in India
const at = Date.parse(HALF_PAST_MIDNIGHT)

test('half past midnight in India is the new day', () => {
  assert.equal(dayOf(at), '2026-12-22')
  assert.equal(dayOf(HALF_PAST_MIDNIGHT), '2026-12-22')
  assert.equal(dayOf('2026-12-21 19:00:00'), '2026-12-22', "SQLite's own time format is UTC")
  assert.equal(dayOf(new Date(at)), '2026-12-22')
  assert.equal(dayOf('2026-12-21'), '2026-12-21', 'a day stays itself')
  assert.equal(dayOf(''), '')
  assert.equal(dayOf('soon'), '')
  assert.equal(hourOf(at), 0)
})

test('the day turns exactly at midnight', () => {
  const start = dayStart('2026-12-22')
  assert.equal(new Date(start).toISOString(), '2026-12-21T18:30:00.000Z')
  assert.equal(dayOf(start), '2026-12-22')
  assert.equal(dayOf(start - 1), '2026-12-21')
})

test('day arithmetic crosses months and years', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01')
  assert.equal(addDays('2028-03-01', -1), '2028-02-29')
  assert.equal(mondayOf('2026-12-27'), '2026-12-21')
  assert.equal(mondayOf('2026-12-21'), '2026-12-21')
})

test('SQL reads the same day as the code', () => {
  const db = new DatabaseSync(':memory:')
  for (const iso of [HALF_PAST_MIDNIGHT, '2026-12-21T18:29:59.999Z', '2026-12-31T20:00:00.000Z']) {
    const r = db.prepare(`SELECT date(?, ${IST_SQL}) AS a, date(? / 1000, 'unixepoch', ${IST_SQL}) AS b`).get(iso, Date.parse(iso))
    assert.equal(r.a, dayOf(iso))
    assert.equal(r.b, dayOf(iso))
  }
  db.close()
})

test('reviews, boards, ranks, the profile and analytics all use it', () => {
  const { nextReview } = require('../src/gate/attempts')
  const { periodStart } = require('../src/leaderboard')
  const { calendar } = require('../src/profile/view')
  const { summarize } = require('../src/analytics/summary')
  assert.equal(nextReview(null, 'wrong', undefined, dayOf(at)).due, '2026-12-23')
  // 00:30 on Monday 21 December in India is still Sunday in UTC.
  assert.equal(periodStart('week', at - 86400000), '2026-12-21')
  // 00:30 on 1 January in India is still December in UTC.
  assert.equal(periodStart('month', Date.parse('2026-12-31T19:00:00Z')), '2027-01-01')
  assert.equal(JSON.stringify(calendar([{ date: '2026-12-22', problems_solved: 1, problems_attempted: 1 }], at)).includes('2026-12-22'), true)
  const s = summarize({ solves: [{ solvedAt: HALF_PAST_MIDNIGHT, tags: '[]', rating: 900, attempts: 1 }], submissions: [], activeDays: ['2026-12-22'] }, { today: at })
  assert.equal(s.numbers.activeDays, 1)
  assert.equal(s.numbers.solved, 1)
  assert.equal(s.to, '2026-12-22')
})

test('the browser agrees with the server', async () => {
  const { indiaToday } = await import('../client/src/gate/examSchedule.ts')
  for (const t of [at, dayStart('2026-12-22'), dayStart('2026-12-22') - 1]) assert.equal(indiaToday(t), dayOf(t))
})

test("no member-facing route takes the day from the UTC date", () => {
  const files = ['server.js', 'leaderboard.js', 'milestones.js', 'gate/attempts.js', 'nexus/ranks.js', 'routes/gate-me.js', 'routes/today.js', 'routes/social.js', 'routes/profile.js', 'routes/submissions.js']
  for (const f of files) {
    const src = fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8')
    assert.doesNotMatch(src, /new Date\((?:Date\.now\(\)[^)]*|now)?\)\.toISOString\(\)\.slice\(0, 10\)/, `${f}: use dayOf() from src/day.js`)
    assert.doesNotMatch(src, /\.getHours\(\)/, `${f}: use hourOf() from src/day.js`)
  }
})

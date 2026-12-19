// The Ink planner's pure parts (04 §3.10): blocks placed after the member's
// moves, what carries over, the saved `blocks`, weeks and the .ics file.
const test = require('node:test')
const assert = require('node:assert/strict')

const load = () => import('../client/src/gate/ink/planner.ts')

const days = [
  { date: '2026-12-14', tasks: [{ kind: 'learn', subject: 'os', subjectName: 'OS', topic: 'deadlock', topicName: 'Deadlock', hours: 2, questions: 12 }] },
  { date: '2026-12-15', tasks: [{ kind: 'learn', subject: 'coa', subjectName: 'COA', hours: 3, questions: 18 }, { kind: 'revise', subject: 'os', subjectName: 'OS', hours: 1, questions: 6 }] },
  { date: '2026-12-20', tasks: [{ kind: 'mock', hours: 3, questions: 65 }] },
]

test('blocks sit on their planned day, or where the member moved them', async () => {
  const { placeBlocks } = await load()
  const plain = placeBlocks(days, undefined)
  assert.deepEqual([...plain.keys()], ['2026-12-14', '2026-12-15', '2026-12-20'])
  const id = plain.get('2026-12-15')[0].id
  assert.match(id, /^2026-12-15:learn\.coa\.all$/)
  const moved = placeBlocks(days, { [id]: { movedTo: '2026-12-17' } })
  assert.equal(moved.get('2026-12-15').length, 1, 'the moved one left')
  assert.equal(moved.get('2026-12-17')[0].planned, '2026-12-15', 'it remembers where it was planned')
})

test('missed blocks carry over to today, oldest first; done ones do not', async () => {
  const { placeBlocks, carriedOver } = await load()
  const all = placeBlocks(days, undefined)
  const done = all.get('2026-12-15')[1].id
  const by = placeBlocks(days, { [done]: { done: true } })
  const c = carriedOver(by, '2026-12-16')
  assert.deepEqual(c.map((b) => b.date), ['2026-12-14', '2026-12-15'])
  assert.equal(c.length, 2, 'the done revise block is not carried')
  assert.equal(carriedOver(by, '2026-12-14').length, 0, 'nothing before the first day')
})

test('saving a change: done on and off, a move, and moving back home clears it', async () => {
  const { placeBlocks, withBlock } = await load()
  const b = placeBlocks(days, undefined).get('2026-12-14')[0]
  let s = withBlock(undefined, b, { done: true })
  assert.deepEqual(s, { [b.id]: { done: true } })
  s = withBlock(s, b, { movedTo: '2026-12-16' })
  assert.deepEqual(s, { [b.id]: { done: true, movedTo: '2026-12-16' } })
  s = withBlock(s, b, { done: false, movedTo: '2026-12-14' })
  assert.deepEqual(s, {}, 'back to as planned: nothing stored')
})

test('weeks start on Monday; ?week= is checked and normalised', async () => {
  const { weekStart, weekDates, parseWeek, dayLabel } = await load()
  assert.equal(weekStart('2026-12-17'), '2026-12-14')
  assert.equal(weekStart('2026-12-20'), '2026-12-14', 'Sunday belongs to the week before')
  assert.equal(weekStart('2026-12-14'), '2026-12-14')
  assert.deepEqual(weekDates('2026-12-28').slice(-3), ['2027-01-01', '2027-01-02', '2027-01-03'], 'across the new year')
  assert.equal(parseWeek('2026-12-18'), '2026-12-14')
  for (const bad of [null, '', '2026-13-01', '2026-02-30', 'x']) assert.equal(parseWeek(bad), null, String(bad))
  assert.equal(dayLabel('2027-02-06', true), 'Sat 6 Feb 2027')
})

test('the .ics file: one all-day event per block not done, from a day on, escaped, CRLF', async () => {
  const { placeBlocks, toIcs } = await load()
  const by = placeBlocks(days, undefined)
  const ics = toIcs(by, '2026-12-15', '20261217T000000Z')
  assert.ok(ics.startsWith('BEGIN:VCALENDAR\r\n') && ics.endsWith('END:VCALENDAR\r\n'))
  assert.equal((ics.match(/BEGIN:VEVENT/g) || []).length, 3, 'from the 15th: two blocks then the mock')
  assert.match(ics, /DTSTART;VALUE=DATE:20261220\r\nDTEND;VALUE=DATE:20261221/)
  assert.match(ics, /SUMMARY:GATE: Revise OS\r\n/)
  assert.match(ics, /DESCRIPTION:3 h · 18 past questions/)
  assert.ok(!ics.replace(/\r\n/g, '').includes('\n'), 'every line ends in CRLF')
})

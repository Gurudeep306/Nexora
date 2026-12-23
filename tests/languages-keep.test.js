/*
  Keep it and lesson health (docs/languages/PARTS.md part 26): when a missed
  thing comes back, what is picked for today, and that staff see counts only,
  never a page fewer than ten people used.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const { DatabaseSync } = require('node:sqlite');
const K = require('../src/learn/keep');
const H = require('../src/learn/health');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { hook } = require('./helpers/dsa-algorithms');

const DAY = 86400000;
// Midday in India on 1 March 2027.
const T0 = Date.parse('2027-03-01T06:30:00Z');

function memory() {
  const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE users (username TEXT PRIMARY KEY, role TEXT)');
  return {
    raw: db,
    get: async (q, p = []) => db.prepare(q).get(...p),
    all: async (q, p = []) => db.prepare(q).all(...p),
    run: async (q, p = []) => db.prepare(q).run(...p),
  };
}
async function setup() {
  const db = memory();
  await K.createTable(db.run);
  return { db, keep: K.createKeepStore(db), health: H.createHealthStore(db, 'boss') };
}
const ans = (over = {}) => ({ lang: 'go', topic: 'pl-loops', page: 'while', item: 'digits', kind: 'lab', ok: true, pick: null, keep: false, ...over });

test('a miss comes back after 1, 3, 10 and 30 days, then it is kept', () => {
  let at = K.moved(null, false, '2027-03-01');
  assert.deepEqual(at, { step: 0, due: '2027-03-02' });
  const seen = [];
  while (at.due) {
    const day = at.due;
    at = K.moved(at, true, day);
    if (at.due) seen.push((Date.parse(at.due) - Date.parse(day)) / DAY);
  }
  assert.deepEqual(seen, [3, 10, 30]);
});

test('trying again until it is right does not count as remembering it', () => {
  const missed = K.moved(null, false, '2027-03-01');
  assert.deepEqual(K.moved(missed, true, '2027-03-01'), missed);
});

test('a miss starts it over, even one that was kept', () => {
  assert.deepEqual(K.moved({ step: 3, due: null }, false, '2027-03-01'), { step: 0, due: '2027-03-02' });
});

test('right the first time comes back once, after a month', () => {
  const at = K.moved(null, true, '2027-03-01');
  assert.equal(at.due, '2027-03-31');
  assert.equal(K.moved(at, true, '2027-04-02').due, null);
});

test('today: missed first, longest waiting first, at most two from a stop while others wait', () => {
  const row = (topic, item, missed, due) => ({ topic, item, missed, due, last_at: 0 });
  const rows = [
    row('pl-a', '1', 0, '2027-01-01'),
    row('pl-b', '1', 1, '2027-02-03'),
    row('pl-b', '2', 1, '2027-02-01'),
    row('pl-b', '3', 1, '2027-02-02'),
    row('pl-c', '1', 1, '2027-02-20'),
  ];
  assert.deepEqual(K.choose(rows, 4).map((r) => r.topic + r.item), ['pl-b2', 'pl-b3', 'pl-c1', 'pl-a1']);
  assert.equal(K.choose(rows, 5).length, 5, 'one stop may fill the rest when nothing else waits');
  assert.equal(K.choose(rows, 0).length, 0);
});

test('five a day, by the day in India, and each language on its own', async () => {
  const { keep } = await setup();
  for (let i = 0; i < 8; i++) await keep.record('asha', ans({ item: `i${i}`, ok: false, pick: '1' }), T0);
  assert.equal((await keep.due('asha', 'go', T0)).length, 0, 'nothing on the same day');
  // 23:59 in India is still the first day; one minute later it is the next.
  assert.equal((await keep.due('asha', 'go', Date.parse('2027-03-01T18:29:00Z'))).length, 0);
  const next = Date.parse('2027-03-01T18:31:00Z');
  const today = await keep.due('asha', 'go', next);
  assert.equal(today.length, 5);
  assert.equal((await keep.due('asha', 'rust', next)).length, 0);
  assert.equal((await keep.due('ravi', 'go', next)).length, 0);
  await keep.record('asha', { ...ans(today[0]), ok: true, pick: null, keep: true }, next);
  await keep.record('asha', { ...ans(today[1]), ok: false, pick: null, keep: true }, next);
  assert.equal((await keep.due('asha', 'go', next)).length, 3, 'the rest of today’s five');
});

test('an answer in Keep it leaves the lesson’s own numbers alone', async () => {
  const { db, keep } = await setup();
  await keep.record('asha', ans({ ok: false, pick: '2' }), T0);
  await keep.record('asha', ans({ ok: false, pick: '0' }), T0);
  await keep.record('asha', ans({ ok: true }), T0);
  const before = await db.get('SELECT first_ok, pick, tries, solved FROM learn_answers');
  assert.deepEqual({ ...before }, { first_ok: 0, pick: '2', tries: 3, solved: 1 });
  await keep.record('asha', ans({ ok: false, pick: '0', keep: true }), T0 + DAY);
  await keep.record('asha', ans({ ok: true }), T0 + 9 * DAY);
  assert.deepEqual({ ...(await db.get('SELECT first_ok, pick, tries, solved FROM learn_answers')) }, { ...before });
});

test('two things with one id on a page are two things; a dropped one stays away', async () => {
  const { keep } = await setup();
  await keep.record('asha', ans({ ok: false }), T0);
  await keep.record('asha', ans({ ok: false, kind: 'arrange' }), T0);
  await keep.record('asha', ans({ ok: false, kind: 'make' }), T0);
  const due = await keep.due('asha', 'go', T0 + DAY);
  assert.deepEqual(due.map((d) => d.kind).sort(), ['arrange', 'lab'], 'a program takes too long to come back');
  await keep.drop('asha', ans(due[0]));
  assert.equal((await keep.due('asha', 'go', T0 + DAY)).length, 1);
});

test('only an answer from a lesson is taken, and never typed text', () => {
  assert.ok(K.readAnswer(ans()));
  assert.equal(K.readAnswer(ans({ ok: true, pick: '1' })).pick, null);
  for (const bad of [null, {}, ans({ topic: 'arrays' }), ans({ kind: 'code' }), ans({ ok: 1 }), ans({ item: 'a b' }), ans({ pick: 'My name is Asha' }), ans({ kind: 'make', keep: true }), ans({ lang: "go'" })])
    assert.equal(K.readAnswer(bad), null, JSON.stringify(bad));
});

/** `n` students open the page; the first `wrong` of them miss the prediction, the first `left` never reach the end. */
async function classroom({ keep }, n, { wrong = 0, left = 0, page = 'while' } = {}) {
  for (let i = 0; i < n; i++) {
    const u = `student${i}`;
    await keep.record(u, ans({ kind: 'page', item: page, page, ok: false }), T0);
    await keep.record(u, ans({ page, item: `${page}-lab`, ok: i >= wrong, pick: i < wrong ? '2' : null }), T0 + 1000);
    if (i >= left) await keep.record(u, ans({ kind: 'page', item: page, page, ok: true }), T0 + 2000);
  }
}

test('lesson health counts wrong first answers, tries and where people stopped', async () => {
  const s = await setup();
  await classroom(s, 12, { wrong: 3, left: 4 });
  for (let i = 0; i < 10; i++) {
    if (i < 5) await s.keep.record(`student${i}`, ans({ kind: 'make', item: 'doubling', ok: false, pick: 'one-more' }), T0 + 3000);
    await s.keep.record(`student${i}`, ans({ kind: 'make', item: 'doubling', ok: true }), T0 + 4000);
  }
  const now = T0 + 4 * DAY;
  const [p] = await s.health.pages(30, now);
  assert.deepEqual(p, { topic: 'pl-loops', page: 'while', lang: 'go', people: 12, finished: 8, stopped: 4, asked: 12, wrong: 3, tasks: 10, tries: 15 });
  const one = await s.health.page(p, 30, now);
  const lab = one.items.find((i) => i.kind === 'lab');
  assert.deepEqual(lab, { kind: 'lab', item: 'while-lab', people: 12, wrong: 3, tries: 12, solved: 9, picks: [{ pick: '2', people: 3 }] });
  assert.deepEqual(one.stops, [{ kind: 'make', item: 'doubling', people: 4 }]);
  assert.equal((await s.health.pages(30, T0 + DAY))[0].stopped, 0, 'a day away is not stopping');
  assert.equal((await s.health.pages(30, T0 + 60 * DAY)).length, 0, 'outside the time asked about');
});

test('nothing is said about a page, or one thing on it, before ten students used it', async () => {
  const s = await setup();
  await classroom(s, 9, { wrong: 2 });
  assert.deepEqual(await s.health.pages(30, T0 + DAY), []);
  assert.equal(await s.health.page(ans(), 30, T0 + DAY), null);
  // Staff and the owner check lessons: they are not students.
  s.db.raw.exec("INSERT INTO users VALUES ('mod', 'moderator')");
  for (const u of ['mod', 'boss']) await s.keep.record(u, ans({ kind: 'page', item: 'while', ok: false }), T0);
  assert.deepEqual(await s.health.pages(30, T0 + DAY), []);
  await s.keep.record('student9', ans({ item: 'other', ok: false, pick: '0' }), T0);
  const one = await s.health.page(ans(), 30, T0 + DAY);
  assert.equal(one.people, 10);
  assert.deepEqual(one.items.find((i) => i.item === 'other'), { kind: 'lab', item: 'other', few: true });
  assert.ok(!JSON.stringify([await s.health.pages(30, T0 + DAY), one]).includes('student'), 'no names');
});

/* ── The lessons as they are today ── */

const CLIENT = path.join(__dirname, '..', 'client/src');
const COURSE = path.join(CLIENT, 'learn/content/languages');
// The lessons import the way Vite allows.
hook();
const load = (f) => import(pathToFileURL(f).href);

test('everything a lesson asks can be saved, found again and named for staff, in every language', async () => {
  const { findKept, allBlocks } = await load(path.join(COURSE, 'keep/keep.ts'));
  const { titleOf, placeOf } = await load(path.join(CLIENT, 'components/admin/console/ink/lessons.ts'));
  const KIND = { lab: 'lab', breakit: 'break', arrange: 'arrange', make: 'make', move: 'move' };
  let seen = 0;
  for (const id of fs.readdirSync(COURSE).filter((d) => d.startsWith('pl-') && fs.existsSync(path.join(COURSE, d, 'in')))) {
    const topic = (await load(path.join(COURSE, id, 'index.ts'))).default;
    const asked = topic.pages.flatMap((p) =>
      allBlocks(p.blocks).flatMap((b) =>
        b.t === 'check' ? b.ids.map((item) => ({ page: p.id, kind: 'q', item })) : b.t === 'viz' ? [{ page: p.id, kind: 'ask', item: b.algo }] : KIND[b.t] && b.id ? [{ page: p.id, kind: KIND[b.t], item: b.id }] : [],
      ),
    );
    for (const a of asked) {
      assert.ok(K.readAnswer({ lang: 'go', topic: id, ok: false, ...a }), `${id} ${a.kind} ${a.item} can be saved`);
      if (a.kind !== 'ask') assert.notEqual(titleOf(topic, a.page, a.kind, a.item), a.item, `${id} ${a.item} has a title`);
      assert.notEqual(placeOf(topic, a.page, a.kind, a.item), 999, `${id} ${a.item} has a place`);
    }
    for (const f of fs.readdirSync(path.join(COURSE, id, 'in'))) {
      const pack = (await load(path.join(COURSE, id, 'in', f))).default;
      // A block for some languages only (`only`) is asked of their readers alone.
      const here = new Set(topic.pages.flatMap((p) => allBlocks(p.blocks, f.replace('.ts', '')).flatMap((b) => ('ids' in b ? b.ids.map((x) => `q ${x}`) : b.id ? [`${KIND[b.t]} ${b.id}`] : []))));
      for (const a of asked.filter((x) => K.COMES_BACK.includes(x.kind) && here.has(`${x.kind} ${x.item}`))) {
        const own = { lab: pack.labs, break: pack.breaks, arrange: pack.arrange }[a.kind]?.[a.item];
        if (own && ('none' in own || (a.kind === 'break' && own.line === undefined))) continue;
        assert.ok(findKept(a, topic, pack), `${id} ${f} ${a.kind} ${a.item} is found again`);
        seen++;
      }
    }
  }
  assert.ok(seen > 1000, `${seen} looked at`);
});

test('what the lesson dropped, or this language does not have, is not found', async () => {
  const { findKept } = await load(path.join(COURSE, 'keep/keep.ts'));
  const topic = (await load(path.join(COURSE, 'pl-loops/index.ts'))).default;
  const pack = (await load(path.join(COURSE, 'pl-loops/in/go.ts'))).default;
  assert.equal(findKept({ kind: 'lab', item: 'gone' }, topic, pack), undefined);
  assert.equal(findKept({ kind: 'q', item: 'gone' }, topic, pack), undefined);
  assert.equal(findKept({ kind: 'lab', item: 'digits' }, topic, { ...pack, labs: { digits: { none: true, instead: '' } } }), undefined);
});

test('the words on the card', async () => {
  const { headline, backIn, minutesFor } = await load(path.join(COURSE, 'keep/keep.ts'));
  const m = (missed) => ({ missed });
  assert.equal(headline([m(true), m(true)]), 'Two you missed');
  assert.equal(headline([m(false)]), 'One from a while ago');
  assert.equal(headline([m(true), m(false), m(true)]), 'Three to bring back');
  assert.equal(backIn('2027-02-28', '2027-03-01'), 'Back tomorrow');
  assert.equal(backIn('2027-03-01', '2027-03-11'), 'Back in 10 days');
  assert.equal(backIn('2027-03-01', null), 'You have this one');
  assert.equal(minutesFor([{ kind: 'q' }]), 1);
});

test('a wrong answer is told to staff in the lesson’s words', async () => {
  const { pickWords } = await load(path.join(CLIENT, 'components/admin/console/ink/lessons.ts'));
  const topic = (await load(path.join(COURSE, 'pl-loops/index.ts'))).default;
  const pack = (await load(path.join(COURSE, 'pl-loops/in/go.ts'))).default;
  const say = (kind, item, pick) => pickWords(topic, pack, 'while', kind, item, pick);
  assert.equal(say('lab', 'digits', '2'), '5');
  assert.equal(say('break', 'no-update', 'unsure'), 'Ran it without tapping a line');
  assert.equal(say('make', 'doubling', 'compile'), 'Did not compile');
  assert.match(say('make', 'doubling', 'prints-money'), /^That is the money/);
  assert.equal(say('q', 'lp-while-forever', '0'), 'It runs 5 times');
});

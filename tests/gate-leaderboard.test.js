// The GATE leaderboard (GET /api/gate/leaderboard, 04 §3.13): 20 graded
// answers to appear (enforced here), the marks and "most consistent"
// boards, the friends scope, the college scope until profiles carry one,
// your own row always, and no interface copy in the answer.
const test = require('node:test');
const assert = require('node:assert/strict');
const { startGateServer } = require('./lane-c3/gate-server');
const { rankBoard, LEADERBOARD_MIN_ANSWERS } = require('../src/gate/leaderboard');
const { loadGateBank } = require('../src/routes/gate');

const DAY = 86400000;
const bank = loadGateBank();
const q = bank.questions.find((x) => x.type === 'MCQ');

test('rankBoard: eligibility, order, scope and your row', () => {
  assert.equal(LEADERBOARD_MIN_ANSWERS, 20);
  const rows = [
    { username: 'a', attempted: 20, correct: 10, score: 12, activeDays: 2 },
    { username: 'b', attempted: 30, correct: 12, score: 12, activeDays: 5 },
    { username: 'c', attempted: 25, correct: 12, score: 12, activeDays: 5 },
    { username: 'd', attempted: 19, correct: 19, score: 40, activeDays: 9 },
  ];
  const marks = rankBoard(rows, { you: 'd' });
  // Ties on marks: more right first, then fewer answers.
  assert.deepEqual(marks.rows.map((r) => [r.username, r.rank]), [['c', 1], ['b', 2], ['a', 3]]);
  assert.deepEqual({ eligible: marks.you.eligible, needed: marks.you.needed, rank: marks.you.rank }, { eligible: false, needed: 1, rank: null });
  assert.equal(marks.eligible, 3);
  const consistent = rankBoard(rows, { board: 'consistent', you: 'a' });
  assert.deepEqual(consistent.rows.map((r) => r.username), ['b', 'c', 'a']);
  assert.equal(consistent.you.rank, 3);
  // A scope ranks within itself.
  const friends = rankBoard(rows, { members: new Set(['a', 'b']), you: 'a' });
  assert.deepEqual(friends.rows.map((r) => [r.username, r.rank]), [['b', 1], ['a', 2]]);
  // Someone with no answers still gets a row.
  assert.deepEqual(rankBoard(rows, { you: 'zed' }).you, { username: 'zed', attempted: 0, correct: 0, score: 0, activeDays: 0, rank: null, eligible: false, needed: 20 });
});

let srv;
let cookie, friendCookie;
let me, friendly;
const signup = async (name) => {
  const r = await fetch(`${srv.base}/api/user/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: name, email: `${name}@t.io`, password: 'secret123' }),
  });
  assert.equal(r.status, 200);
  return r.headers.get('set-cookie').split(';')[0];
};
const post = async (p, c, body) => {
  const r = await fetch(`${srv.base}${p}`, { method: 'POST', headers: { 'Content-Type': 'application/json', Cookie: c }, body: JSON.stringify(body) });
  return r.json();
};
test.before(async () => {
  srv = await startGateServer('board');
  const stamp = Date.now().toString(36);
  me = `lb${stamp}`;
  friendly = `fr${stamp}`;
  cookie = await signup(me);
  friendCookie = await signup(friendly);
});
test.after(async () => { if (srv) await srv.stop(); });

const board = async (qs, withCookie = true) => {
  const r = await fetch(`${srv.base}/api/gate/leaderboard${qs}`, { headers: withCookie ? { Cookie: cookie } : {} });
  return { status: r.status, body: await r.json() };
};

test('leaderboard API: boards, scopes and the rule', async () => {
  const now = Date.now();
  const rows = [];
  const answers = (username, n, right, days = 1, startDaysAgo = 0) => {
    for (let i = 0; i < n; i++) {
      const day = startDaysAgo + (i % days);
      rows.push({ username, q, outcome: i < right ? 'correct' : 'wrong', at: now - day * DAY - i * 1000 });
    }
  };
  answers('steady', 22, 5, 10);      // 10 active days, few marks
  answers('crammer', 40, 30, 1);     // one day, many marks
  answers(friendly, 21, 15, 3);
  answers('almost', 19, 19, 1);      // one short
  answers('old', 30, 30, 1, 40);     // 40 days ago: not this week or month
  answers(me, 20, 10, 2);
  srv.seed(rows);
  // You and the friend are friends (asked and accepted).
  assert.equal((await post('/api/friends/request', cookie, { from: me, to: friendly })).ok, true);
  const reqs = await (await fetch(`${srv.base}/api/friends/${friendly}/requests`, { headers: { Cookie: friendCookie } })).json();
  assert.equal((await post('/api/friends/accept', friendCookie, { id: reqs.incoming[0].id })).ok, true);

  const week = await board('?period=week');
  assert.equal(week.status, 200);
  // "steady" spreads 22 answers over 10 days: under 20 inside this week.
  assert.deepEqual(week.body.rows.map((r) => r.username), ['crammer', friendly, me]);
  assert.equal(week.body.eligible, 3);
  assert.deepEqual(week.body.rule, { minAnswers: 20 });
  assert.equal(week.body.you.rank, 3);
  assert.equal(week.body.you.eligible, true);
  assert.equal(week.body.me.username, me, 'the older page still reads me');
  const crammer = week.body.rows[0];
  assert.deepEqual(
    { attempted: crammer.attempted, correct: crammer.correct, accuracy: crammer.accuracy, score: crammer.score, activeDays: crammer.activeDays },
    { attempted: 40, correct: 30, accuracy: 75, score: 30, activeDays: 1 },
  );

  const all = await board('?period=all');
  // Same marks and right answers as "crammer", with fewer answers.
  assert.deepEqual(all.body.rows.slice(0, 2).map((r) => r.username), ['old', 'crammer']);

  const consistent = await board('?board=consistent');
  assert.equal(consistent.body.period, '90d');
  assert.deepEqual(consistent.body.rule, { minAnswers: 20, days: 90 });
  assert.deepEqual(consistent.body.rows.map((r) => r.username), ['steady', friendly, me, 'crammer', 'old']);

  const friends = await board('?scope=friends');
  assert.deepEqual(friends.body.rows.map((r) => [r.username, r.rank]), [[friendly, 1], [me, 2]]);

  const college = await board('?scope=college');
  assert.equal(college.body.collegeSet, false);
  assert.deepEqual(college.body.rows, []);
  assert.equal(college.body.you.username, me);

  // Signed out: everyone only; no `you`.
  const anon = await board('?period=week', false);
  assert.equal(anon.body.you, undefined);
  assert.equal((await board('?scope=friends', false)).status, 401);
  for (const bad of ['?board=fastest', '?period=year', '?scope=city']) assert.equal((await board(bad)).status, 400);

  // No interface copy: only data (strings are names, ids and enum values).
  const strings = [];
  const walk = (v) => {
    if (typeof v === 'string') strings.push(v);
    else if (v && typeof v === 'object') Object.values(v).forEach(walk);
  };
  walk(week.body);
  for (const s of strings) assert.ok(!/\s/.test(s), `no sentences in the answer: "${s}"`);
  // Settings → Privacy "Show me on leaderboards: off" (06 E5): gone from the
  // boards at once, for everyone; you still see your own row, with no rank.
  assert.equal((await post('/api/settings', cookie, { show_on_boards: '0' })).ok, true);
  const hidden = await board('?period=week');
  assert.deepEqual(hidden.body.rows.map((r) => r.username), ['crammer', friendly]);
  assert.equal(hidden.body.eligible, 2);
  assert.equal(hidden.body.you.rank, null);
  assert.equal(hidden.body.you.offBoards, true);
  assert.ok(!(await board('?scope=friends')).body.rows.some((r) => r.username === me));
  assert.ok(!(await board('?period=week', false)).body.rows.some((r) => r.username === me));
});

test('rankBoard: the deleted-member account is never ranked, in any board or scope', () => {
  const row = (username, score) => ({ username, attempted: LEADERBOARD_MIN_ANSWERS + 5, correct: 10, score, activeDays: 30 });
  const rows = [row('deleted-member', 999), row('a', 50), row('b', 40)];
  for (const board of ['marks', 'consistent']) {
    const out = rankBoard(rows, { board });
    assert.deepEqual(out.rows.map((r) => r.username).sort(), ['a', 'b']);
    assert.equal(out.eligible, 2);
  }
  const scoped = rankBoard(rows, { members: new Set(['deleted-member', 'a']), you: 'a' });
  assert.deepEqual(scoped.rows.map((r) => r.username), ['a']);
  assert.equal(scoped.you.rank, 1);
});

test('rankBoard: members who left the boards (Settings → Privacy) are never ranked; they see their own row as off the boards', () => {
  const row = (username, score) => ({ username, attempted: LEADERBOARD_MIN_ANSWERS + 5, correct: 10, score, activeDays: 30 });
  const rows = [row('quiet', 999), row('a', 50), row('b', 40)];
  const off = new Set(['quiet']);
  for (const board of ['marks', 'consistent']) {
    const out = rankBoard(rows, { board, off, you: 'a' });
    assert.deepEqual(out.rows.map((r) => r.username), ['a', 'b']);
    assert.equal(out.eligible, 2);
    assert.equal(out.you.rank, 1);
  }
  const own = rankBoard(rows, { off, you: 'quiet' });
  assert.equal(own.you.rank, null);
  assert.equal(own.you.offBoards, true);
  assert.equal(own.you.score, 999);
  const friends = rankBoard(rows, { off, members: new Set(['quiet', 'b']), you: 'b' });
  assert.deepEqual(friends.rows.map((r) => r.username), ['b']);
});

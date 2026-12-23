// Courses under Nexora Ink (docs/redesign/03-learn.md §C1, §C3–§C5): the pure
// rules behind the index — the view and filter from the address, one progress
// number per subject, numbering, Continue rows and the ranks list.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const load = () => import(pathToFileURL(path.join(__dirname, '..', 'client', 'src', 'pages', 'courses', 'coursesData.ts')).href);
const tree = require('../content/courses/_tree.json');

test('the address picks the view; Index is the default and old list links mean Index', async () => {
  const { viewFrom, statusFrom, boardFrom } = await load();
  assert.equal(viewFrom(null), 'index');
  assert.equal(viewFrom('list'), 'index');
  assert.equal(viewFrom('map'), 'map');
  assert.equal(viewFrom('nope'), 'index');
  assert.equal(statusFrom('going', 'done'), 'going');
  assert.equal(statusFrom(null, 'done'), 'done');
  assert.equal(statusFrom('bad', 'bad'), 'all');
  assert.equal(boardFrom('week'), 'week');
  assert.equal(boardFrom('x'), 'all');
});

test('one progress number per subject: written lessons finished, else chapters mastered', async () => {
  const { subjectCounts, stateOf, matchesStatus } = await load();
  const s = { id: 'dl', name: 'DL', stream: 'x', lessons: 5, written: 2, chapters: [
    { id: 'a', title: 'A', written: true, lessons: [{ href: '1', title: '1' }, { href: '2', title: '2' }] },
    { id: 'b', title: 'B', written: true, lessons: [{ href: '3', title: '3' }, { href: '4', title: '4' }, { href: '5', title: '5' }] },
  ] };
  const c = subjectCounts(s, { chapters: { a: 1, b: 1 / 3 } });
  assert.deepEqual(c, { done: 3, total: 5, unit: 'lessons' });
  assert.equal(stateOf(c), 'part');
  assert.equal(stateOf(subjectCounts(s, undefined)), 'none');
  assert.equal(stateOf(subjectCounts(s, { chapters: { a: 1, b: 1 } })), 'done');
  const skills = { ...s, written: 0 };
  assert.deepEqual(subjectCounts(skills, { chapters: { a: 1, b: 0.5 } }), { done: 1, total: 2, unit: 'chapters' });
  assert.ok(matchesStatus('part', 'going') && !matchesStatus('part', 'done') && matchesStatus('none', 'new') && matchesStatus('done', 'all'));
});

test('the header fact and row facts come from the real tree', async () => {
  const { summaryFact, subjectFacts, subjectLine, groupByStream, percent } = await load();
  // As the server sends it: a subject with nothing written is coming soon (owner, 2026-12-18); only what is written is counted.
  const served = require('../src/routes/courses.js').onlyWritten(JSON.parse(JSON.stringify(tree)));
  const ready = served.subjects.filter((s) => !s.soon);
  const lessons = ready.reduce((n, s) => n + s.lessons, 0);
  const soon = served.subjects.length - ready.length;
  assert.equal(summaryFact(served.subjects), `${ready.length} subjects ready · ${lessons.toLocaleString('en-IN')} lessons${soon ? ` · ${soon} more coming soon` : ''}.`);
  for (const s of tree.subjects) {
    assert.ok(subjectFacts(s).length > 0, s.id);
    if (s.chapters.length) assert.ok(subjectLine(s).startsWith(s.chapters[0].title), s.id);
  }
  // Every subject sits in exactly one stream group, in the tree's stream order.
  const groups = groupByStream(tree.subjects, tree.streams, () => true);
  assert.equal(groups.reduce((n, g) => n + g.subjects.length, 0), tree.subjects.length);
  assert.deepEqual(groups.map((g) => g.stream.id), tree.streams.filter((st) => tree.subjects.some((s) => s.stream === st.id)).map((st) => st.id));
  assert.equal(percent(0, 10), '0%');
  assert.equal(percent(999, 1000), '99%');
  assert.equal(percent(10, 10), '100%');
});

test('Continue rows name real lessons and drop unknown places', async () => {
  const { continueRows } = await load();
  const notes = tree.subjects.find((s) => s.id !== 'dsa' && s.written > 0);
  const lesson = notes.chapters.find((c) => c.lessons.length).lessons[0];
  const dsa = tree.subjects.find((s) => s.id === 'dsa');
  const topic = dsa.chapters[0].lessons[0];
  const slug = lesson.href.split('/').pop();
  const rows = continueRows(
    [
      { key: `notes:${notes.id}/${slug}`, frac: 0.4 },
      { key: 'notes:nope/nothing', frac: 0.2 },
      { key: `dsa:${topic.href.split('/').pop()}/page-one`, frac: 0 },
      { key: `notes:${notes.id}/${slug}`, frac: 0.9 },
    ],
    tree.subjects,
  );
  assert.equal(rows.length, 2);
  assert.deepEqual([rows[0].crumb, rows[0].title, rows[0].to, rows[0].fact], [notes.name, lesson.title, lesson.href, '40% read']);
  assert.equal(rows[1].title, topic.title);
  assert.equal(rows[1].fact, 'Just opened');
  // The card's bar and chapter line: the share read and the chapter that holds the lesson.
  assert.equal(rows[0].share, 0.4);
  assert.equal(rows[0].place, notes.chapters.find((c) => c.lessons.includes(lesson)).title);
  assert.equal(rows[1].share, 0);
  assert.equal(rows[1].place, dsa.chapters[0].title);
  assert.equal(continueRows([], tree.subjects).length, 0);
});

test('ranks show the top rows and pin the member below them when further down', async () => {
  const { rankRows } = await load();
  const rows = Array.from({ length: 60 }, (_, i) => ({ rank: i + 1, username: `u${i + 1}`, displayName: '' }));
  assert.equal(rankRows(rows, rows[3]).pinned, null);
  const far = { rank: 57, username: 'u57', displayName: '' };
  const r = rankRows(rows, far);
  assert.equal(r.rows.length, 50);
  assert.equal(r.pinned, far);
});

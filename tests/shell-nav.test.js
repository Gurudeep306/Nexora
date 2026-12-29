/*
  Nexora Ink 3.3 (docs/redesign/02-shell.md §1.4): the nav model every part of
  the shell reads. Every route in App.tsx lights at most one item, the `g` keys
  are unique, Staff items are staff only, and every route has a breadcrumb.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const SRC = path.join(__dirname, '..', 'client', 'src');
const nav = () => import(pathToFileURL(path.join(SRC, 'components', 'shell', 'nav.ts')).href);

/** Every `path="…"` in App.tsx, with sample values for its parameters. */
function routes() {
  const app = fs.readFileSync(path.join(SRC, 'App.tsx'), 'utf8');
  const out = [];
  for (const m of app.matchAll(/path="([^"]+)"/g)) {
    const p = m[1];
    out.push({
      route: p,
      sample: p === '*' ? '/no-such-page' : p.replace(/\/\*$/, '/deep/page').replace(/:(\w+)\?/g, 'opt-$1').replace(/:(\w+)/g, 'sample-$1'),
    });
  }
  return out;
}

test('the nine areas, in order, with the plan’s addresses and keys', async () => {
  const { AREAS } = await nav();
  assert.deepEqual(
    AREAS.map((a) => [a.id, a.to, a.go, a.group]),
    [
      ['home', '/hub', 'h', 'none'],
      ['courses', '/courses', 'c', 'Learn'],
      ['gate', '/gate', 'g', 'Learn'],
      ['practice', '/problems', 'p', 'Learn'],
      ['community', '/social', 'm', 'People'],
      ['live', '/live', 'l', 'People'],
      ['career', '/jobs', 'j', 'You'],
      ['progress', '/analytics', 'y', 'You'],
      ['saved', '/saved', 'b', 'You'],
    ],
  );
  for (const a of AREAS) {
    assert.ok(a.label && a.label[0] === a.label[0].toUpperCase(), a.id);
    assert.ok(a.say.en.length > 0, `${a.id} has voice phrases`);
  }
});

test('every route in App.tsx lights at most one area', async () => {
  const { AREAS } = await nav();
  const list = routes();
  assert.ok(list.length > 80, 'App.tsx routes were read');
  for (const viewer of [undefined, { username: 'sample-username' }, { username: 'someone-else' }]) {
    for (const { route, sample } of list) {
      for (const search of ['', '?view=ranks', '?tab=messages']) {
        const q = new URLSearchParams(search);
        const lit = AREAS.filter((a) => a.owns(sample, q, viewer)).map((a) => a.id);
        assert.ok(lit.length <= 1, `${route}${search} lights ${lit.join(', ')}`);
      }
    }
  }
});

test('the places light the right area', async () => {
  const { litItem } = await nav();
  const me = { username: 'asha' };
  const cases = [
    ['/hub', '', 'home'],
    ['/welcome', '', 'home'],
    ['/courses', '', 'courses'],
    ['/courses', '?view=ranks', 'progress'],
    ['/courses/os/process-states', '', 'courses'],
    ['/learn/languages', '', 'courses'],
    ['/engineering/02-01-refresh-warning', '', 'courses'],
    ['/gate/pyqs', '', 'gate'],
    ['/solve/123', '', 'practice'],
    ['/contests/c/abc', '', 'practice'],
    ['/workshop', '', 'practice'],
    ['/submissions', '', 'practice'],
    ['/social', '?tab=messages', 'community'],
    ['/messages', '', 'community'],
    ['/profile/ravi', '', 'community'],
    ['/u/ravi', '', 'community'],
    ['/profile/asha', '', 'progress'],
    ['/profile', '', 'progress'],
    ['/achievements', '', 'progress'],
    ['/milestones', '', 'progress'],
    ['/analytics', '', 'progress'],
    ['/live', '', 'live'],
    ['/live/abc-def', '', null],
    ['/bookmarks', '', 'saved'],
    ['/saved', '?tab=posts', 'saved'],
    ['/explore', '', 'explore'],
    ['/admin', '', 'staff:admin'],
    ['/kit', '', 'staff:kit'],
    ['/engineering-studio/course/x', '', 'staff:engineering-studio'],
    ['/settings', '', null],
  ];
  for (const [p, q, want] of cases) assert.equal(litItem(p, q, me), want, `${p}${q}`);
});

test('g keys are unique, and match the owner’s letters', async () => {
  const { goShortcuts } = await nav();
  const keys = goShortcuts(true);
  const seen = new Map();
  for (const k of keys) {
    assert.ok(!seen.has(k.key), `g ${k.key} is both ${seen.get(k.key)} and ${k.label}`);
    seen.set(k.key, k.label);
  }
  const to = Object.fromEntries(keys.map((k) => [k.key, k.to]));
  // OWNER-REVIEW 13: c Courses, l Live, m Messages, y Progress, i Inbox.
  assert.equal(to.c, '/courses');
  assert.equal(to.l, '/live');
  assert.equal(to.m, '/social?tab=messages');
  assert.equal(to.y, '/analytics');
  assert.equal(to.i, '/inbox');
  assert.equal(to.e, '/explore');
  assert.equal(to.r, '/gate/review');
  assert.ok(!goShortcuts(false).some((k) => k.key === 'a'), 'g a (Admin) is staff only');
});

test('every Staff item is staff only; dev-only labs stay out of production', async () => {
  const { STAFF_ITEMS, staffItems } = await nav();
  for (const i of STAFF_ITEMS) assert.equal(i.staffOnly, true, i.id);
  assert.deepEqual(staffItems(false), []);
  assert.deepEqual(staffItems(true, true), [], 'View as member hides them');
  const prod = staffItems(true).map((i) => i.id);
  assert.deepEqual(prod, ['admin'], 'the labs are off the live site (config/labs.ts)');
  const dev = staffItems(true, false, true).map((i) => i.id);
  for (const id of ['engineering-studio', 'engineering-design', 'ai-lab', 'kit', 'motion-lab']) assert.ok(dev.includes(id), id);
});

test('crumbs: every route has a non-empty trail whose last crumb has no link', async () => {
  const { crumbs, pageTitle } = await nav();
  for (const { route, sample } of routes()) {
    const trail = crumbs(sample, '', { username: 'me' });
    assert.ok(trail.length >= 1, route);
    for (const c of trail) assert.ok(typeof c.label === 'string' && c.label.trim(), `${route}: ${JSON.stringify(trail)}`);
    assert.equal(trail[trail.length - 1].to, undefined, `${route}: the page itself is not a link`);
    assert.match(pageTitle(trail), / — NexoraGuru$|^NexoraGuru$/);
  }
});

test('crumbs: examples, page crumbs, and titles', async () => {
  const { crumbs, mergeCrumbs, pageTitle, humanize } = await nav();
  const labels = (t) => t.map((c) => c.label);
  assert.deepEqual(labels(crumbs('/hub')), ['Home']);
  assert.deepEqual(crumbs('/gate/tests/abc'), [{ label: 'GATE', to: '/gate' }, { label: 'Tests', to: '/gate/tests' }, { label: 'ABC' }]);
  assert.deepEqual(labels(crumbs('/courses/os/process-states')), ['Courses', 'OS', 'Process states']);
  assert.deepEqual(labels(crumbs('/courses/dsa/graphs/bfs')), ['Courses', 'DSA', 'Graphs', 'BFS']);
  assert.deepEqual(labels(crumbs('/admin/sitemap')), ['Admin', 'Site map'], 'an Admin section has its name, not "Page not found"');
  assert.deepEqual(crumbs('/admin/users/ada'), [{ label: 'Admin', to: '/admin' }, { label: 'Users', to: '/admin/users' }, { label: 'ada' }]);
  assert.deepEqual(labels(crumbs('/courses', '?view=ranks')), ['Progress', 'Ranks']);
  assert.deepEqual(labels(crumbs('/social', '?tab=messages')), ['Community', 'Messages']);
  assert.deepEqual(labels(crumbs('/social', '?tab=feed')), ['Community', 'Feed']);
  assert.deepEqual(labels(crumbs('/social', '?tab=rooms')), ['Community', 'Rooms']);
  assert.deepEqual(labels(crumbs('/theme')), ['Settings', 'Appearance']);
  assert.deepEqual(labels(crumbs('/milestones')), ['Progress', 'Milestones']);
  assert.deepEqual(labels(crumbs('/nowhere')), ['Page not found']);
  assert.deepEqual(labels(crumbs('/engineering/labs')), ['Courses', 'How Software Works', 'Labs']);
  assert.deepEqual(labels(crumbs('/achievements')), ['Progress', 'Milestones']);
  // A page names itself.
  assert.deepEqual(labels(mergeCrumbs(crumbs('/courses/os'), [{ label: 'Operating systems' }])), ['Courses', 'Operating systems']);
  assert.deepEqual(labels(mergeCrumbs(crumbs('/hub'), [{ label: 'Ignored area swap' }])), ['Home', 'Ignored area swap']);
  assert.equal(pageTitle(crumbs('/problems')), 'Practice — NexoraGuru');
  assert.equal(pageTitle(crumbs('/gate/pyqs')), 'Past questions — NexoraGuru');
  assert.equal(humanize('dsa'), 'DSA');
  assert.equal(humanize('process-states'), 'Process states');
  assert.equal(humanize('123'), '123');
});

test('3.4: focus modes — readers, Solve and Engineering lessons peek; the exam console has no shell', async () => {
  const { focusMode, isReaderPath } = await nav();
  for (const p of ['/solve/two-sum', '/courses/os/process-states', '/courses/dsa/arrays/intro', '/learn/languages/pl-loops', '/learn/languages/pl-loops/for-loops', '/learn/ai-courses/ml/linear-regression', '/engineering/02-01-refresh-warning', '/engineering-preview']) {
    assert.equal(focusMode(p), 'focus', p);
  }
  for (const p of ['/gate/cbt', '/gate/cbt/gate-2024-set-1']) assert.equal(focusMode(p), 'exam', p);
  for (const p of ['/hub', '/courses', '/courses/os', '/courses/os/skill/scheduling', '/courses/dsa/arrays/practice', '/learn/languages', '/learn/languages/python', '/learn/languages/c', '/learn/languages/checkpoint/values', '/learn/languages/pl-loops/practice', '/learn/ai-courses/ml', '/gate', '/gate/pyqs', '/problems', '/social', '/live']) {
    assert.equal(focusMode(p), 'none', p);
  }
  // isReaderPath mirrors the reader's own rule, so "[" never fights the reader's panels.
  const panels = fs.readFileSync(path.join(SRC, 'components', 'reader', 'panels.ts'), 'utf8');
  const body = /export function isReaderRoute\(pathname: string\): boolean \{([\s\S]*?)\n\}/.exec(panels)[1];
  const isReaderRoute = new Function('pathname', body);
  for (const p of ['/courses/os/process-states', '/courses/dsa/arrays/intro', '/courses/os/skill/x', '/courses/dsa/arrays/practice', '/learn/languages/pl-loops', '/learn/languages/pl-loops/for-loops', '/learn/ai-courses/ml/linear-regression', '/learn/languages/pl-loops/practice', '/learn/languages/python', '/learn/languages/checkpoint/values', '/learn/ai-courses/ml', '/engineering/02-01-refresh-warning', '/engineering-preview', '/hub', '/courses/os', '/solve/x']) {
    assert.equal(isReaderPath(p), isReaderRoute(p), p);
  }
});

test('the left-edge hover strip never covers a reader\'s own lesson list', async () => {
  const { edgePeek } = await nav();
  // Readers and Engineering lessons keep a lesson list on the left: the sidebar opens from the top bar or ⌘\ there.
  for (const p of ['/courses/os/process-states', '/courses/dsa/arrays/intro', '/learn/languages/pl-loops', '/learn/languages/pl-loops/for-loops', '/learn/ai-courses/ml/linear-regression', '/engineering/02-01-refresh-warning', '/engineering-preview']) {
    assert.equal(edgePeek(p), false, p);
  }
  assert.equal(edgePeek('/solve/two-sum'), true);
  for (const p of ['/hub', '/gate/cbt/x', '/courses/os']) assert.equal(edgePeek(p), false, p);
  const shell = fs.readFileSync(path.join(SRC, 'components', 'shell', 'InkShell.tsx'), 'utf8');
  assert.match(shell, /edgeStrip && !peek && <div className="sb-peek-strip"/);
});

test('settings pages have their own breadcrumb, named as the settings registry names them', async () => {
  const { crumbs, SETTINGS_TITLES } = await nav();
  const { SETTINGS_PAGES } = await import(pathToFileURL(path.join(SRC, 'pages', 'settings', 'registry.ts')).href);
  assert.deepEqual(Object.fromEntries(SETTINGS_PAGES.map((p) => [p.id, p.title])), SETTINGS_TITLES);
  for (const p of SETTINGS_PAGES) {
    assert.deepEqual(crumbs(`/settings/${p.id}`).map((c) => c.label), ['Settings', p.title]);
  }
});

/* ── Sidebar round 3: an area's own pages (nav.ts AREA_PAGES) ───────────── */

test('every area page is a real route, lights only inside its own area, and never repeats the area row', async () => {
  const { AREAS, AREA_PAGES, areaOf } = await nav();
  const patterns = routes().filter(({ route }) => route !== '*').map(({ route }) =>
    new RegExp(`^${route.replace(/\/\*$/, '(?:/.*)?').replace(/\/:\w+\?/g, '(?:/[^/]+)?').replace(/:\w+/g, '[^/]+')}/?$`),
  );
  const isRoute = (p) => patterns.some((re) => re.test(p));
  for (const [id, pages] of Object.entries(AREA_PAGES)) {
    const area = AREAS.find((a) => a.id === id);
    assert.ok(area, id);
    const ids = new Set();
    for (const p of pages) {
      assert.ok(!ids.has(p.id), `${id}: ${p.id} once`);
      ids.add(p.id);
      assert.notEqual(p.to, area.to, `${id}: ${p.label} repeats the area row`);
      const [pathname, query] = p.to.split('?');
      assert.ok(isRoute(pathname), `${p.to} is a route in App.tsx`);
      assert.equal(areaOf(pathname, query ? `?${query}` : '')?.id, id, `${p.to} belongs to ${id}`);
      assert.ok(p.label && p.label[0] === p.label[0].toUpperCase(), `${p.label} is sentence case`);
    }
  }
});

test('the page under an area lit for an address', async () => {
  const { subPageOf } = await nav();
  // How Software Works is in the Courses menu only while the course is open (pages/engineering/release.ts).
  const { HUB_OPEN } = await import(pathToFileURL(path.join(SRC, 'pages', 'engineering', 'release.ts')).href);
  const cases = [
    ['gate', '/gate/pyqs', '', 'pyqs'],
    ['gate', '/gate/practice', '?subject=os', 'pyqs'],
    ['gate', '/gate/cbt/abc', '', 'tests'],
    ['gate', '/gate/analytics', '', 'report'],
    ['gate', '/gate', '', null],
    ['gate', '/gate/daily', '', null],
    ['courses', '/courses/dsa/arrays/2', '', 'dsa'],
    ['courses', '/courses/os/process-states', '', 'os'],
    ['courses', '/courses/cn', '', 'cn'],
    ['courses', '/courses/coa', '', 'coa'],
    ['courses', '/courses/statistics', '', null],
    ['courses', '/engineering/02-01-refresh-warning', '', HUB_OPEN ? 'engineering' : null],
    ['practice', '/problems/sets/abc', '', 'sets'],
    ['practice', '/solve/123', '', null],
    ['community', '/social', '?tab=messages', 'messages'],
    ['community', '/messages', '', null],
    ['community', '/social', '', null],
    ['progress', '/courses', '?view=ranks', 'ranks'],
    ['progress', '/milestones', '', 'achievements'],
    ['home', '/hub', '', null],
  ];
  for (const [area, p, q, want] of cases) assert.equal(subPageOf(area, p, q)?.id ?? null, want, `${p}${q}`);
});

test('GATE’s pages in the sidebar are the GATE bar’s, after Home', async () => {
  const { AREA_PAGES } = await nav();
  const bar = fs.readFileSync(path.join(SRC, 'gate', 'shell', 'nav.ts'), 'utf8');
  const routes = fs.readFileSync(path.join(SRC, 'gate', 'api.ts'), 'utf8');
  const ROUTES = Object.fromEntries([...routes.matchAll(/^\s+(\w+): '(\/gate[^']*)',?$/gm)].map((m) => [m[1], m[2]]));
  const items = [...bar.matchAll(/\{ id: '(\w+)', label: '([^']+)', to: GATE_ROUTES\.(\w+)/g)].map((m) => ({ id: m[1], label: m[2], to: ROUTES[m[3]] }));
  assert.ok(items.length >= 8, 'the GATE bar was read');
  assert.deepEqual(
    AREA_PAGES.gate.map((p) => ({ id: p.id, label: p.label, to: p.to })),
    items.filter((i) => i.id !== 'home'),
  );
});

test('the areas a person may hide are the same on the server', async () => {
  const { HIDEABLE_AREAS } = await nav();
  const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'ui-shell.js'), 'utf8');
  const server = JSON.parse(/const HIDEABLE_AREAS = (\[[^\]]+\])/.exec(src)[1]);
  assert.deepEqual([...HIDEABLE_AREAS], server);
  assert.ok(!HIDEABLE_AREAS.includes('home'), 'Home always stays');
});

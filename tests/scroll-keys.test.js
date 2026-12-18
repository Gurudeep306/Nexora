/*
  Nexora Ink 3.1 (docs/redesign/02-shell.md §21.4): the data router, scroll
  restoration and focus after navigation.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const SRC = path.join(__dirname, '..', 'client', 'src');
const load = (rel) => import(pathToFileURL(path.join(SRC, rel)).href);
const read = (rel) => fs.readFileSync(path.join(SRC, rel), 'utf8');

function memoryStore() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), m };
}

test('scroll keys: a new page gets its own key, Back finds it again', async () => {
  const { createScrollKeyer } = await load('lib/scrollKeys.ts');
  const key = createScrollKeyer(memoryStore());
  assert.equal(key({ key: 'a', pathname: '/problems' }), 'a');
  // Navigation to another page: the router saves /problems under 'a', then asks for 'b'.
  assert.equal(key({ key: 'a', pathname: '/problems' }), 'a');
  assert.equal(key({ key: 'b', pathname: '/solve/1' }), 'b');
  // Back: the same entry, the same key, so the saved scroll comes back.
  assert.equal(key({ key: 'b', pathname: '/solve/1' }), 'b');
  assert.equal(key({ key: 'a', pathname: '/problems' }), 'a');
});

test('scroll keys: a ?query change on the same page shares its key (no jump to the top)', async () => {
  const { createScrollKeyer } = await load('lib/scrollKeys.ts');
  const key = createScrollKeyer(memoryStore());
  key({ key: 'a', pathname: '/problems' });
  assert.equal(key({ key: 'c', pathname: '/problems' }), 'a');
  // And the next one chains to the same bucket.
  assert.equal(key({ key: 'd', pathname: '/problems' }), 'a');
  // Another page is new.
  assert.equal(key({ key: 'e', pathname: '/gate' }), 'e');
});

test('scroll keys: an entry with a #hash gets its own key so the anchor is scrolled to', async () => {
  const { createScrollKeyer } = await load('lib/scrollKeys.ts');
  const key = createScrollKeyer(memoryStore());
  key({ key: 'a', pathname: '/courses/os/intro' });
  assert.equal(key({ key: 'h', pathname: '/courses/os/intro', hash: '#paging' }), 'h');
});

test('scroll keys: the map survives a reload and stays bounded', async () => {
  const { createScrollKeyer, SCROLL_KEYS_STORAGE } = await load('lib/scrollKeys.ts');
  const store = memoryStore();
  const k1 = createScrollKeyer(store);
  k1({ key: 'a', pathname: '/problems' });
  k1({ key: 'c', pathname: '/problems' });
  const k2 = createScrollKeyer(store);
  assert.equal(k2({ key: 'c', pathname: '/problems' }), 'a');
  for (let i = 0; i < 400; i++) k2({ key: `x${i}`, pathname: `/p/${i}` });
  assert.ok(Object.keys(JSON.parse(store.getItem(SCROLL_KEYS_STORAGE))).length <= 300);
  // Broken storage is ignored.
  const bad = { getItem: () => '{nope', setItem: () => { throw new Error('full'); } };
  assert.equal(createScrollKeyer(bad)({ key: 'z', pathname: '/' }), 'z');
});

test('focus: PUSH focuses the h1, REPLACE only continues a wait, POP never moves focus', async () => {
  const { wantsFocus, focusTakenByPage } = await load('lib/routeFocus.ts');
  assert.equal(wantsFocus('PUSH', false), true);
  assert.equal(wantsFocus('REPLACE', true), true);
  assert.equal(wantsFocus('REPLACE', false), false);
  assert.equal(wantsFocus('POP', true), false);
  assert.equal(focusTakenByPage({ tagName: 'input' }), true);
  assert.equal(focusTakenByPage({ tagName: 'DIV', isContentEditable: true }), true);
  assert.equal(focusTakenByPage({ tagName: 'BUTTON', hasAttribute: (n) => n === 'autofocus' }), true);
  assert.equal(focusTakenByPage({ tagName: 'A', hasAttribute: () => false }), false);
  assert.equal(focusTakenByPage(null), false);
});

test('App uses the data router with ScrollRestoration, and every old route is still there', () => {
  const app = read('App.tsx');
  assert.match(app, /createBrowserRouter\(\s*createRoutesFromElements\(/);
  assert.match(app, /<RouterProvider router=\{router\} \/>/);
  assert.match(app, /<ScrollRestoration getKey=\{getScrollKey\} \/>/);
  assert.doesNotMatch(app, /<BrowserRouter>|<Routes>/);
  // The redirects and guards that must keep working.
  for (const name of ['Moved', 'NexusMoved', 'LearnMoved', 'RequireAuth', 'UnknownAddress', 'GateSubjectAlias']) {
    assert.ok(app.includes(`<${name}`), name);
  }
  for (const p of ['/hub', '/problems', '/solve/:id', '/courses/:subject/:lesson', '/gate/cbt/:paperId', '/social', '/bookmarks', '/admin', '/kit', '*']) {
    assert.ok(app.includes(`path="${p}"`), p);
  }
  // Router hooks are used by the global hosts, so they sit inside Root (under the router).
  const root = app.slice(app.indexOf('function Root()'), app.indexOf('const router ='));
  for (const host of ['<SiteGate>', '<CallRinger />', '<CallGate />', '<MessageAlerts />', '<QuickChatGate />', '<Outlet />']) {
    assert.ok(root.includes(host), host);
  }
});

test('the old scroll-to-top effect is off under Ink only', () => {
  // Since 3.4 Ink draws its own frame: AppLayout hands over to InkShell, whose page changes
  // restore scroll (the router's ScrollRestoration); only the old body jumps to the top.
  // The admin console has its own Ink frame (06 F0), which doesn't jump either.
  const layout = read('components/layout/AppLayout.tsx');
  assert.match(layout, /const ink = useInk\(\)/);
  assert.match(layout, /if \(ink\)\s*return \(\s*<AppErrorBoundary>\s*<Suspense fallback=\{null\}>\{[^}]*\? <AdminFrame \/> : <InkShell \/>\}/);
  assert.doesNotMatch(read('components/admin/console/ink/AdminFrame.tsx'), /window\.scrollTo\(\{ top: 0/);
  // The frame loads on demand, so members (old look until the flip) don't download it.
  assert.match(layout, /const InkShell = lazy\(\(\) => import\('@\/components\/shell\/InkShell'\)/);
  assert.match(layout, /window\.scrollTo\(\{ top: 0/);
  const shell = read('components/shell/InkShell.tsx');
  assert.doesNotMatch(shell, /window\.scrollTo\(\{ top: 0/);
});

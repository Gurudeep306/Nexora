// What the loading screen and the top line know (client/src/lib/pageWait.ts, docs/ui/loading.md):
// a wait shows for exactly as long as it lasts, and nothing can leave it stuck on.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const src = (p) => path.join(__dirname, '..', 'client', 'src', p);
const load = () => import(src('lib/pageWait.ts'));

test('opening a page waits until that page is on screen', async () => {
  const w = await load();
  w.pageShown('a');
  assert.equal(w.readWaits().opening, null);
  w.openingPage('b', '/jobs');
  assert.equal(w.readWaits().opening, '/jobs');
  w.openingPage('c', '/gate'); // changed their mind on the way
  assert.equal(w.readWaits().opening, '/gate');
  w.pageShown('b'); // the first page drew in between
  assert.equal(w.readWaits().opening, '/gate');
  w.pageShown('c');
  assert.equal(w.readWaits().opening, null);
});

test('going back before the page came ends the wait', async () => {
  const w = await load();
  w.pageShown('here');
  w.openingPage('there', '/courses');
  w.openingPage('here', '/hub');
  assert.equal(w.readWaits().opening, null);
});

test('data waits count up and down, and ending one twice is harmless', async () => {
  const w = await load();
  let told = 0;
  const stop = w.subscribeWaits(() => told++);
  const a = w.startWait('part');
  const b = w.startWait('page', 'Loading the job');
  assert.deepEqual({ parts: w.readWaits().parts, page: w.readWaits().page }, { parts: 2, page: 'Loading the job' });
  b();
  b();
  assert.deepEqual({ parts: w.readWaits().parts, page: w.readWaits().page }, { parts: 1, page: null });
  a();
  assert.equal(w.readWaits().parts, 0);
  assert.equal(told, 4);
  stop();
});

test('the top line always moves on and never looks finished before it is', async () => {
  const { trickle } = await load();
  let at = 0.08;
  for (let i = 0; i < 400; i++) {
    const next = trickle(at);
    assert.ok(next >= at && next < 1);
    at = next;
  }
  assert.ok(at > 0.9);
});

test('no page answers a wait with a blank screen or a bare line of text', () => {
  const bad = [];
  const walk = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name.endsWith('Page.tsx') && /return \(\s*<Suspense fallback=\{null\}>/.test(fs.readFileSync(p, 'utf8'))) bad.push(path.relative(src(''), p));
    }
  };
  walk(src('pages'));
  assert.deepEqual(bad.filter((p) => !p.includes('kit/')), []);
});

test('the app carries on the same opening screen index.html shows', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'client', 'index.html'), 'utf8');
  const boot = fs.readFileSync(src('components/page/BootScreen.tsx'), 'utf8');
  for (const cls of ['bn', 'bg', 'bl', 'bw', 'b1', 'b2', 'b3']) {
    assert.ok(html.includes(`class="${cls}"`), `index.html: ${cls}`);
    assert.ok(boot.includes(`className="${cls}"`), `BootScreen: ${cls}`);
  }
  // The styles must outlive #root, which React empties.
  assert.ok(html.indexOf('.boot {') < html.indexOf('</head>'));
});

'use strict';
// Computer Networks, application layer: every picture of DNS and HTTP fits a phone, gives a reason for each step and ends
// on the engine's answer; the DNS engine agrees with content/gate-notes/_checks/cn/_libapp.py.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const load = (f) => import(pathToFileURL(path.join(root, 'client/src/motion', f)).href);

const dir = path.join(root, 'content/gate-notes/cn/machines');
const files = () => fs.readdirSync(dir).filter((f) => f.startsWith('cn-11-')).map((f) => [f, JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))]);

test('every figure of the chapter fits a phone, explains each step and moves cleanly, for all it offers', async () => {
  const [{ views: apps }, { views: stories }] = await Promise.all([load('network/views/apps.ts'), load('network/views/story.ts')]);
  const views = { ...apps, 'story/tell': stories.tell };
  const [S, V, L, C, R] = await Promise.all(['compiler/spec.ts', 'compiler/view.ts', 'layout.ts', 'choreo.ts', 'route.ts'].map(load));
  const { rest, midframes } = await import('./helpers/motion-check.js');
  const bad = [];
  for (const [name, spec] of files()) {
    const view = views[spec.view.replace(/^apps\//, '')];
    assert.ok(view && spec.kind === 'network' && spec.title.length <= 80 && (spec.hint ?? '').length <= 160, name);
    for (const input of V.offered(view.controls?.(spec.data) ?? [])) {
      const l = view.make(spec.data, input);
      if (l.panels) continue; // network-figures.test.js checks these
      const say = (x) => bad.push(`${name} ${JSON.stringify(input)}: ${JSON.stringify(x)}`);
      S.lessonProblems(l).forEach(say);
      if (l.frames.length > 14) say(`${l.frames.length} steps`);
      for (const w of [S.PHONE, 640]) [...rest({ L, C, R }, l.frames, w, name, { foresight: true }), ...midframes({ L, C, R }, l.frames, w, name, { foresight: true, ink: true })].slice(0, 2).forEach(say);
    }
  }
  assert.deepEqual(bad.slice(0, 20), []);
});

test('the time picture ends on the engine\'s time, for every setting a reader can make', async () => {
  const { views } = await load('network/app/pictures.ts');
  const { fetchPage } = await load('network/rules/http.ts');
  const { lessonProblems } = await load('compiler/spec.ts');
  for (const mode of ['close', 'open', 'pipe']) for (let objects = 0; objects <= 6; objects++) for (let k = 1; k <= 4; k++) for (const dns of [0, 3]) {
    const l = views.time.make({}, { mode, objects: String(objects), connections: String(k), dns: String(dns) });
    const run = fetchPage({ objects, dns, persistent: mode !== 'close', pipelining: mode === 'pipe', connections: mode === 'pipe' ? 1 : k });
    assert.match(l.frames.at(-1).note.result, new RegExp(`^${run.time} RTT, ${run.requests} requests?, ${run.opened} connections?$`));
    assert.deepEqual(lessonProblems(l, false), [], JSON.stringify([mode, objects, k, dns]));
    // Every RTT that a connection is busy is drawn once.
    const bars = l.panels.at(-1)[0].rows.flatMap((r) => r.cells).filter((c) => c.v).length;
    assert.equal(bars, new Set(run.messages.filter((x) => x.up).map((x) => `${x.lane} ${x.leaves}`)).size, JSON.stringify([mode, objects, k, dns]));
  }
});

test('DNS: pairs and time as the check scripts have them, and recursion saves no message', async () => {
  const D = await load('network/rules/dns.ts');
  const cases = [];
  for (let d = 1; d <= 6; d++) for (let c = 0; c <= d; c++) cases.push([d, c]);
  const r = spawnSync('python3', ['-B', '-c', `import json, sys\nsys.path.insert(0, "content/gate-notes/_checks/cn")\nfrom _libapp import resolve\nprint(json.dumps([resolve([str(i) for i in range(d)], c)[1] for d, c in json.loads(sys.argv[1])]))`, JSON.stringify(cases)], { cwd: root, encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  JSON.parse(r.stdout).forEach((n, i) => {
    const [d, c] = cases[i];
    const zones = Array.from({ length: d }, (_, k) => `z${k}`);
    const [it, re] = [D.lookup(zones, 'iterative', c), D.lookup(zones, 'recursive', c)];
    assert.deepEqual([D.pairs(it), D.pairs(re)], [n, n]);
    assert.equal(it.length, re.length);
    assert.equal(it.filter((a) => a.from === 'resolver' && a.kind === 'query').length, n);
    assert.equal(re.filter((a) => a.from === 'resolver' && a.kind === 'query').length, Math.min(1, n));
  });
  assert.deepEqual(D.zonesOf('www.gate.org.in'), ['.', 'in', 'org.in', 'gate.org.in']);
  assert.equal(D.reverseName('145.128.16.8'), '8.16.128.145.in-addr.arpa');
});

test('the caches never serve what has run out, and never ask while something fresh is there', async () => {
  const D = await load('network/rules/dns.ts');
  const { serve } = await load('network/rules/webcache.ts');
  let seed = 5;
  const rnd = (n) => (seed = (seed * 48271) % 2147483647) % n;
  for (let round = 0; round < 300; round++) {
    let at = 0;
    const names = ['a.x.com', 'b.x.com', 'a.y.com', 'c.org'];
    const list = Array.from({ length: 8 }, () => ({ at: (at += rnd(40)), name: names[rnd(4)] }));
    const ttl = { ns: 1 + rnd(100), a: 1 + rnd(60) };
    const run = D.visits(list, ttl);
    run.forEach((v, i) => {
      // An address is served from the cache exactly when it was looked up less than its TTL ago.
      const known = run.slice(0, i).some((p) => p.name === v.name && p.asked.length && v.at - p.at < ttl.a);
      assert.equal(v.asked.length === 0, known);
      assert.ok(v.cache.every((e) => e.until > v.at));
      if (v.asked.length) assert.equal(v.asked.at(-1), D.zonesOf(v.name).at(-1));
    });
    at = 0;
    const wants = Array.from({ length: 8 }, () => ({ at: (at += rnd(20)), file: 'fg'[rnd(2)] }));
    const edits = Array.from({ length: 3 }, () => ({ at: rnd(at + 1), file: 'fg'[rnd(2)] }));
    const fresh = 1 + rnd(30);
    const served = serve(wants, fresh, edits);
    served.forEach((s, i) => {
      const asked = served.slice(0, i).findLast((p) => p.file === s.file && p.asked);
      assert.equal(s.outcome === 'hit', !!asked && s.at - asked.at < fresh);
      const body = served.slice(0, i).findLast((p) => p.file === s.file && p.body);
      if (s.asked && body) assert.equal(s.outcome === 'changed', edits.some((e) => e.file === s.file && e.at > body.at && e.at <= s.at));
    });
  }
});

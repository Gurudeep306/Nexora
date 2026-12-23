'use strict';
// Computer Networks, application layer: every picture of DNS and HTTP fits a phone, gives a reason for each step and ends
// on the engine's answer; the DNS engine agrees with content/gate-notes/_checks/cn/_libapp.py.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const load = (f) => import(pathToFileURL(path.join(root, 'client/src/motion', f)).href);

const DATA = {
  walk: { names: ['www.example.com', 'www.gate.org.in', 'mail.cs.example.edu'], zones: { 'mail.cs.example.edu': ['.', 'edu', 'example.edu'] }, modes: ['iterative', 'recursive'], known: [0, 1, 2, 3] },
  remember: { visits: [{ at: 0, name: 'www.example.com' }, { at: 20, name: 'mail.example.com' }, { at: 40, name: 'www.example.com' }, { at: 90, name: 'www.example.com' }, { at: 95, name: 'www.example.org' }], ttl: { ns: 1000, a: 60 }, ttls: [60, 300] },
  records: { zone: [{ name: 'example.com', type: 'NS', value: 'ns1.example.com' }, { name: 'example.com', type: 'MX', value: 'mail.example.com' }, { name: 'mail.example.com', type: 'A', value: '198.51.100.25' }, { name: 'www.example.com', type: 'CNAME', value: 'web.example.com' }, { name: 'web.example.com', type: 'A', value: '198.51.100.80' }], asks: [['www.example.com', 'A'], ['example.com', 'MX'], ['web.example.com', 'AAAA']] },
  reverse: { tries: ['198.51.100.80', '145.128.16.8'] },
  time: {},
  count: { page: 'S1', pages: [{ name: 'One server', objects: [{ name: 'a.png', server: 'S1' }, { name: 'b.png', server: 'S1' }] }, { name: 'Two servers', objects: [{ name: 'a.png', server: 'S1' }, { name: 'ad.js', server: 'S2' }, { name: 'b.png', server: 'S1' }] }] },
  read: { talks: [{ name: 'A request', from: 'The browser', lines: [['GET /index.html HTTP/1.1', 'The request line', 'What to do, with which file, in which version.'], ['Host: www.example.com', 'Which site', 'One server may hold many sites.'], ['', 'An empty line', 'Here the header ends.']] }] },
  cache: { wants: [{ at: 0, file: 'logo' }, { at: 5, file: 'logo' }, { at: 30, file: 'logo' }, { at: 32, file: 'news' }, { at: 70, file: 'news' }], edits: [{ at: 50, file: 'news' }], fresh: 10 },
};

test('every picture fits a phone, explains each step and moves cleanly, for all it offers', async () => {
  const { views } = await load('network/app/pictures.ts');
  const [S, V, L, C, R] = await Promise.all(['compiler/spec.ts', 'compiler/view.ts', 'layout.ts', 'choreo.ts', 'route.ts'].map(load));
  const { rest, midframes } = await import('./helpers/motion-check.js');
  assert.deepEqual(Object.keys(views).sort(), Object.keys(DATA).sort());
  for (const [name, data] of Object.entries(DATA)) {
    for (const input of V.offered(views[name].controls(data))) {
      const l = views[name].make(data, input);
      assert.deepEqual(S.lessonProblems(l), [], `${name} ${JSON.stringify(input)}`);
      for (const w of [S.PHONE, 640]) {
        const bad = [...rest({ L, C, R }, l.frames, w, name, { foresight: true }), ...midframes({ L, C, R }, l.frames, w, name, { foresight: true, ink: true })];
        assert.deepEqual(bad.slice(0, 3), [], `${name} ${JSON.stringify(input)}`);
      }
    }
  }
});

test('the time picture ends on the engine\'s time, for every setting a reader can make', async () => {
  const { views } = await load('network/app/pictures.ts');
  const { fetchPage } = await load('network/app/web.ts');
  const { lessonProblems } = await load('compiler/spec.ts');
  for (const mode of ['close', 'open', 'pipe']) for (let objects = 0; objects <= 8; objects++) for (let k = 1; k <= 4; k++) for (const dns of [0, 3]) {
    const l = views.time.make({}, { mode, objects: String(objects), connections: String(k), dns: String(dns) });
    const run = fetchPage({ objects, dns, persistent: mode !== 'close', pipelining: mode === 'pipe', connections: mode === 'pipe' ? 1 : k });
    assert.equal(l.frames.at(-1).note.result, `${run.time} RTT`);
    assert.deepEqual(lessonProblems(l), [], JSON.stringify([mode, objects, k, dns]));
    // Every RTT that a connection is busy is drawn once.
    const bars = Object.values(l.frames.at(-1).blocks).filter((b) => b.shape === 'bar').length;
    assert.equal(bars, new Set(run.messages.filter((x) => x.up).map((x) => `${x.lane} ${x.leaves}`)).size, JSON.stringify([mode, objects, k, dns]));
  }
});

test('DNS: pairs and time as the check scripts have them, and recursion saves no message', async () => {
  const D = await load('network/app/dns.ts');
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
  const D = await load('network/app/dns.ts');
  const { serve } = await load('network/app/cache.ts');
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

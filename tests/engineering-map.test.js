'use strict';
/*
  The Project map (phase P11, docs/engineering/ENGINES.md §8).

  - The static map of four fixture projects (JavaScript modules, TypeScript
    with TSX, CommonJS, Python) equals the hand-checked answers in each
    project's expected.json: every file's layer, every import and where it
    leads, every export, every function and every cross-file call.
  - Impact (who depends on a file, directly and through others) on the same.
  - The live flow: the shop runs in the Sandbox, and its real events placed
    on the map give exactly the hand-checked hops, with arguments and results.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ROOT = path.join(__dirname, '..');
const PROJECTS = path.join(ROOT, 'tests', 'fixtures', 'engineering', 'projects');
const ENGINES = path.join(ROOT, 'client', 'src', 'engineering', 'engines');
const load = (f) => import(pathToFileURL(path.join(ENGINES, 'map', 'core', f)).href);
const grammars = () => import(pathToFileURL(path.join(__dirname, 'helpers', 'map-grammars.mjs')).href).then((m) => m.nodeGrammars());

/** a project's source files (its expected.json and requests.json are answers, not source) */
function projectFiles(name) {
  const out = {};
  (function walk(dir, prefix) {
    for (const f of fs.readdirSync(dir).sort()) {
      const full = path.join(dir, f);
      if (fs.statSync(full).isDirectory()) walk(full, `${prefix}${f}/`);
      else if (!f.endsWith('.json')) out[prefix + f] = fs.readFileSync(full, 'utf8');
    }
  })(path.join(PROJECTS, name), '');
  return out;
}
const expected = (name) => JSON.parse(fs.readFileSync(path.join(PROJECTS, name, 'expected.json'), 'utf8'));

/** the map in the answer file's shape */
function project(map) {
  const files = {};
  for (const f of map.files)
    files[f.path] = {
      layer: f.layer,
      imports: f.imports.map((i) => [i.from, i.file, ...i.names.map((n) => n.imported)]),
      exports: f.exports.map((e) => e.name),
      functions: f.functions.map((fn) => fn.name),
      calls: f.calls.filter((c) => c.to).map((c) => [c.from, c.callee, `${c.to.file}:${c.to.fn}`]),
    };
  return files;
}

const NAMES = ['shop', 'notes-ts', 'cjs-api', 'flask-py'];

test('every fixture project reads exactly as its hand-checked answers', async () => {
  const { ProjectMap } = await load('map.ts');
  const g = await grammars();
  for (const name of NAMES) {
    const map = await ProjectMap.read({ files: projectFiles(name) }, g);
    const want = expected(name).files;
    const got = project(map);
    assert.deepEqual(Object.keys(got).sort(), Object.keys(want).sort(), `${name}: the files`);
    for (const file of Object.keys(want)) {
      const w = want[file];
      const g2 = got[file];
      assert.equal(g2.layer, w.layer, `${name} ${file}: layer`);
      // an import with no names (a dynamic import) is written [from, file]
      assert.deepEqual(g2.imports, w.imports, `${name} ${file}: imports`);
      assert.deepEqual(g2.exports, w.exports, `${name} ${file}: exports`);
      assert.deepEqual(g2.functions, w.functions, `${name} ${file}: functions`);
      assert.deepEqual(g2.calls, w.calls, `${name} ${file}: calls`);
    }
    for (const f of map.files) assert.ok(!f.partial, `${name} ${f.path}: read in full`);
    // every edge is an import of a project file, and every such import has its edge
    const edges = new Set(map.edges.map((e) => `${e.from} ${e.to}`));
    const fromImports = new Set(map.files.flatMap((f) => f.imports.filter((i) => i.file && i.file !== f.path).map((i) => `${f.path} ${i.file}`)));
    assert.deepEqual([...edges].sort(), [...fromImports].sort(), `${name}: edges`);
  }
});

test('the map does not depend on how the files are given: order, ./ and \\ in paths', async () => {
  const { ProjectMap } = await load('map.ts');
  const g = await grammars();
  const files = projectFiles('shop');
  const a = await ProjectMap.read({ files }, g);
  const shuffled = Object.fromEntries(Object.entries(files).reverse().map(([p, s], i) => [i % 2 ? `./${p}` : p.replace(/\//g, '\\'), s]));
  const b = await ProjectMap.read({ files: shuffled }, g);
  assert.deepEqual(JSON.parse(JSON.stringify(b.files)), JSON.parse(JSON.stringify(a.files)));
  assert.deepEqual(b.edges, a.edges);
});

test('impact: direct importers, then the files that reach it through them, nearest first', async () => {
  const { ProjectMap } = await load('map.ts');
  const g = await grammars();
  for (const name of NAMES) {
    const map = await ProjectMap.read({ files: projectFiles(name) }, g);
    for (const [file, want] of Object.entries(expected(name).impact)) {
      const got = map.impact(file);
      assert.deepEqual(got.direct, want.direct, `${name} ${file}: direct`);
      assert.deepEqual(got.indirect.map((i) => [i.file, i.via, i.depth]), want.indirect, `${name} ${file}: indirect`);
    }
  }
  const map = await ProjectMap.read({ files: projectFiles('shop') }, g);
  const card = map.card('views/pages.js');
  assert.deepEqual(card.offers, ['cartPage', 'orderPage']);
  assert.deepEqual(card.usedBy, ['routes/cart.js', 'routes/orders.js']);
  assert.equal(map.card('nowhere.js'), null);
});

test('a file the grammar cannot read in full is still on the map, marked partial, with what was read', async () => {
  const { ProjectMap } = await load('map.ts');
  const map = await ProjectMap.read({ files: { 'a.js': "import { b } from './b.js'\nexport function a() { b( }\n", 'b.js': 'export function b() {}\n', 'notes.md': '# notes' } }, grammars());
  const a = map.file('a.js');
  assert.equal(a.partial, true);
  assert.deepEqual(a.imports.map((i) => i.file), ['b.js']);
  const md = map.file('notes.md');
  assert.equal(md.language, null);
  assert.deepEqual([md.imports, md.functions], [[], []]);
});

test('paths resolve as Node, TypeScript and Python resolve them; layers come from folders, then names', async () => {
  const { resolveJs, resolvePy, layerOf, normalise } = await load('resolve.ts');
  const files = new Set(['src/a.ts', 'src/b/index.tsx', 'src/c.js', 'pkg/__init__.py', 'pkg/m.py', 'pkg/sub/n.py', 'top.py']);
  assert.equal(resolveJs('src/x.ts', './a.js', files), 'src/a.ts', 'a .js import names the .ts file');
  assert.equal(resolveJs('src/x.ts', './b', files), 'src/b/index.tsx');
  assert.equal(resolveJs('src/x.ts', './c', files), 'src/c.js');
  assert.equal(resolveJs('src/x.ts', 'react', files), null);
  assert.equal(resolveJs('src/x.ts', '../../outside', files), null);
  assert.equal(resolvePy('pkg/sub/n.py', 2, 'm', files), 'pkg/m.py');
  assert.equal(resolvePy('pkg/sub/n.py', 2, '', files), 'pkg/__init__.py');
  assert.equal(resolvePy('pkg/m.py', 0, 'pkg.sub.n', files), 'pkg/sub/n.py');
  assert.equal(resolvePy('pkg/m.py', 0, 'top', files), 'top.py');
  assert.equal(resolvePy('pkg/m.py', 0, 'os', files), null);
  assert.equal(resolvePy('top.py', 3, 'x', files), null, 'above the root');
  assert.equal(normalise('./a/../b/./c.js'), 'b/c.js');
  assert.equal(normalise('../x'), null);
  const layers = {
    'src/pages/Home.tsx': 'pages',
    'public/index.html': 'pages',
    'src/components/Button.jsx': 'pages',
    'server.js': 'routes',
    'src/routes/index.js': 'routes',
    'api/users.controller.ts': 'routes',
    'blog/views.py': 'routes',
    'app/views/orders.py': 'routes',
    'app/__init__.py': 'routes',
    'src/services/index.ts': 'services',
    'src/billing.service.ts': 'services',
    'db/migrations/001.sql': 'data',
    'src/models/user.js': 'data',
    'app/models/__init__.py': 'data',
    'src/utils/date.js': 'shared',
    'config.js': 'shared',
    'src/checkout.js': 'services',
  };
  for (const [p, l] of Object.entries(layers)) assert.equal(layerOf(p), l, p);
});

test('the live flow: the shop run in the Sandbox, placed on the map, gives the hand-checked hops', async () => {
  const { ProjectMap } = await load('map.ts');
  const { Sandbox } = await import(pathToFileURL(path.join(ENGINES, 'sandbox', 'engine.ts')).href);
  const { KINDS } = await import(pathToFileURL(path.join(ENGINES, 'kinds.ts')).href);
  const files = Object.fromEntries(Object.entries(projectFiles('shop')).filter(([p]) => p.endsWith('.js')));
  const sb = await Sandbox.app({ files, entry: 'server.js' }, { serverSource: fs.readFileSync(path.join(ENGINES, 'sandbox', 'server.js'), 'utf8') });
  try {
    for (const r of JSON.parse(fs.readFileSync(path.join(PROJECTS, 'shop', 'requests.json'), 'utf8'))) {
      const res = await sb.handler({ method: r.method, url: r.url, headers: r.headers, body: new TextEncoder().encode(r.body) });
      assert.ok(res.status < 400, `${r.method} ${r.url}`);
    }
    const source = sb.events();
    const map = await ProjectMap.read({ files }, grammars());
    const flow = map.flow(source);
    const want = expected('shop').flow;

    const name = (t) => (t ? `${t.file}:${t.fn}` : null);
    assert.deepEqual(
      flow.hops.map((h) => [h.n, name(h.from), name(h.to), h.found]),
      want.hops.map((h) => h.slice(0, 4)),
    );
    for (const h of want.hops) if (h.length > 4) assert.deepEqual(flow.hops[h[0] - 1].result, h[4], `hop ${h[0]}: result`);
    for (const [n, args] of Object.entries(want.args)) assert.deepEqual(flow.hops[n - 1].args.map((a) => [a.name, a.value]), args, `hop ${n}: arguments`);

    // still one valid log (C2): seq in order, causes backwards, time forward, kinds registered
    flow.events.forEach((e, i) => {
      assert.equal(e.seq, i);
      assert.ok(KINDS[e.kind], `${e.kind} is registered`);
      if (e.cause?.event !== undefined) assert.ok(e.cause.event < e.seq);
      if (i) assert.ok(e.t >= flow.events[i - 1].t);
    });
    // every source event is there once, with its data, and seqOf finds it
    assert.equal(flow.events.filter((e) => !e.kind.startsWith('map.')).length, source.length);
    for (const e of source) assert.deepEqual(flow.events[flow.seqOf.get(e.seq)].data, e.data);
    // each map event follows the jsrun event that caused it
    for (const e of flow.events.filter((x) => x.kind.startsWith('map.'))) {
      const c = flow.events[e.cause.event];
      assert.equal(c.kind, e.kind === 'map.file.enter' ? 'call.enter' : 'call.exit');
    }
    // the hop's map.call carries the same as the hop
    for (const h of flow.hops) {
      const e = flow.events[h.seq];
      assert.equal(e.kind, 'map.call');
      assert.deepEqual([e.data.file, e.data.fn, e.data.found], [h.to.file, h.to.fn, h.found]);
    }
    // entering and leaving files pair up
    const enters = flow.events.filter((e) => e.kind === 'map.file.enter').map((e) => e.data.file);
    const exits = flow.events.filter((e) => e.kind === 'map.file.exit').map((e) => e.data.file);
    assert.deepEqual(enters.slice().sort(), exits.slice().sort());
    // the same run gives the same flow
    assert.deepEqual(JSON.parse(JSON.stringify(map.flow(source).events)), JSON.parse(JSON.stringify(flow.events)));
  } finally {
    sb.stop();
  }
});

test('jsrun records a function\'s parameters as it is called (the flow\'s arguments)', async () => {
  const { jsrun } = await import(pathToFileURL(path.join(ENGINES, 'jsrun', 'host.ts')).href);
  const engine = jsrun();
  const events = await engine.replay({
    engine: 'jsrun',
    engineVersion: '1.1.0',
    seed: 1,
    inputs: { files: { 'main.js': 'function add(a, { b }, ...rest) { return a + b + rest.length }\nadd(1, { b: 2 }, 3, 4)\n' }, entry: 'main.js' },
    knobs: {},
    actions: [],
  });
  engine.stop();
  const enter = events.findIndex((e) => e.kind === 'call.enter');
  const bound = events.slice(enter + 1).filter((e) => e.kind === 'var.set').slice(0, 3);
  assert.deepEqual(bound.map((e) => [e.data.name, e.data.value]), [['a', 1], ['b', 2], ['rest', { t: 'array', length: 2, items: [3, 4] }]]);
  assert.deepEqual(events.find((e) => e.kind === 'var.set' && e.data.name === 'return').data.value, 5);
});
